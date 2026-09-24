"""
Instagram Analytics Service.

Responsibilities:
  1. Fetch Instagram media + insights from the Graph API (server-side only).
  2. Upsert results into Supabase (instagram_media, instagram_media_insights).
  3. Categorize post captions using Groq (cached in instagram_content_analysis).
  4. Aggregate metrics from the DB for the analytics dashboard.
  5. Generate AI insights + recommendations from real aggregated numbers.

Access tokens NEVER leave this service layer.
"""
from __future__ import annotations

import json
import logging
import os
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

import httpx
from supabase import create_client, Client

from app.repositories.instagram_accounts import InstagramAccount, get_by_user_id
from app.services.groq_service import _call_groq  # takes List[Dict] messages

logger = logging.getLogger(__name__)


def _groq(prompt: str, temperature: float = 0.4, max_tokens: int = 1500) -> str:
    """Wrapper: call Groq with a single user-message prompt string."""
    return _call_groq(
        [{"role": "user", "content": prompt}],
        json_mode=True,
        temperature=temperature,
        max_tokens=max_tokens,
    )


# ---------------------------------------------------------------------------

# Supabase client (uses service role key to bypass RLS for backend writes)
# ---------------------------------------------------------------------------

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_ROLE_KEY: str = (
    os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    or os.getenv("SUPABASE_SECRET_KEY", "")
)

_sb_client: Optional[Client] = None


def _get_sb() -> Client:
    global _sb_client
    if _sb_client is None:
        if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
            raise RuntimeError(
                "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required "
                "for analytics data storage."
            )
        _sb_client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    return _sb_client


# ---------------------------------------------------------------------------
# Instagram Graph API helpers
# ---------------------------------------------------------------------------

GRAPH_API_BASE = "https://graph.instagram.com/v21.0"
GRAPH_TIMEOUT = 30.0

# Insight metrics valid per media type.
# likes/comments are NOT insight metrics — they come from media fields (like_count, comments_count).
# Note: 'impressions' is NOT supported by Instagram Media Insights for regular feed posts/reels (causes error 100).
# Valid metrics for post insights are reach, saved, shares, and plays (reels).
FEED_METRICS = "reach,saved,shares"
REEL_METRICS = "reach,saved,shares,plays"
CAROUSEL_METRICS = "reach,saved,shares"

# Mapping from Instagram insight metric name → our DB column
METRIC_MAP = {
    "reach": "reach",
    "shares": "shares",
    "saved": "saves",
    "plays": "plays",
}


def _parse_insights_items(data_items: list, result: dict) -> None:
    """Parse metric items from Instagram Graph API insights response into result dict."""
    for item in data_items:
        name = item.get("name", "")
        col = METRIC_MAP.get(name)
        if not col:
            continue
        # Value can be direct or inside values array
        raw_val = item.get("value")
        if raw_val is None:
            vals = item.get("values", [])
            raw_val = vals[0].get("value") if vals else None
        if raw_val is not None and isinstance(raw_val, (int, float)):
            if result.get(col) is None:
                result[col] = int(raw_val)


def _graph_get(path: str, params: dict, timeout: float = GRAPH_TIMEOUT) -> dict:
    """Make a GET request to the Instagram Graph API."""
    url = f"{GRAPH_API_BASE}/{path}"
    try:
        with httpx.Client(timeout=timeout) as client:
            resp = client.get(url, params=params)
    except httpx.TimeoutException:
        raise RuntimeError("Instagram API request timed out.")
    except httpx.RequestError as exc:
        raise RuntimeError(f"Network error reaching Instagram API: {exc}")

    try:
        body = resp.json()
    except Exception:
        raise RuntimeError(f"Instagram API returned unreadable response (HTTP {resp.status_code}).")

    if not resp.is_success:
        err = body.get("error", {})
        code = err.get("code", 0)
        msg = err.get("message", "Unknown error")
        if resp.status_code == 401 or code in (190, 102):
            raise RuntimeError(
                "Instagram connection needs to be renewed. "
                "Your access token has expired."
            )
        raise RuntimeError(f"Instagram API error (code {code}): {msg}")

    return body


# ---------------------------------------------------------------------------
# Step 1 — Fetch media list
# ---------------------------------------------------------------------------

def fetch_media_list(account: InstagramAccount, limit: int = 25) -> List[Dict]:
    """
    Fetch the most recent `limit` media items from the account's feed.
    Returns list of raw media dicts from the Graph API.
    like_count, comments_count, and saved_count are media-level fields.
    """
    body = _graph_get(
        f"{account.instagram_business_id}/media",
        {
            "fields": "id,media_type,caption,permalink,media_url,thumbnail_url,timestamp,like_count,comments_count",
            "limit": limit,
            "access_token": account.access_token,
        },
    )
    return body.get("data", [])


# ---------------------------------------------------------------------------
# Step 2 — Fetch insights for a single media item
# ---------------------------------------------------------------------------

def fetch_media_insights(
    media_id: str,
    media_type: str,
    account: InstagramAccount,
    media_item: Optional[Dict] = None,
) -> Dict[str, Optional[int]]:
    """
    Fetch available insights for one media item.

    likes / comments_count come from media fields (like_count, comments_count).
    Reach, saves, shares, plays come from the insights endpoint.

    Returns a dict with our canonical metric keys.
    Missing/unavailable metrics are None (not zero).
    """
    if media_type == "VIDEO":
        metric_str = REEL_METRICS
    elif media_type == "CAROUSEL_ALBUM":
        metric_str = CAROUSEL_METRICS
    else:
        metric_str = FEED_METRICS

    result: Dict[str, Optional[int]] = {
        "reach": None, "impressions": None, "likes": None, "comments": None,
        "shares": None, "saves": None, "plays": None, "engagement": None,
    }

    # ── 1. likes + comments + saved_count from media fields ──────────────────
    if media_item:
        lc = media_item.get("like_count")
        cc = media_item.get("comments_count")
        sc = media_item.get("saved_count")
        if lc is not None:
            result["likes"] = int(lc)
        if cc is not None:
            result["comments"] = int(cc)
        if sc is not None:
            result["saves"] = int(sc)

    # ── 2. Performance metrics from /insights endpoint ───────────────────────
    try:
        body = _graph_get(
            f"{media_id}/insights",
            {
                "metric": metric_str,
                "period": "lifetime",
                "access_token": account.access_token,
            },
        )
        _parse_insights_items(body.get("data", []), result)
    except RuntimeError as exc:
        logger.warning(
            "Batch insights failed for %s (%s): %s. Falling back to individual metrics.",
            media_id, metric_str, exc
        )
        # Fallback: Query each metric individually so one failing metric doesn't lose the others
        individual_metrics = ["reach", "saved", "shares"]
        if media_type == "VIDEO":
            individual_metrics.append("plays")
        for m in individual_metrics:
            try:
                single_body = _graph_get(
                    f"{media_id}/insights",
                    {
                        "metric": m,
                        "period": "lifetime",
                        "access_token": account.access_token,
                    },
                )
                _parse_insights_items(single_body.get("data", []), result)
            except Exception as single_exc:
                logger.debug("Individual metric '%s' unavailable for %s: %s", m, media_id, single_exc)

    # ── 3. Derive engagement = likes + comments + shares + saves ─────────────
    parts = [
        result.get("likes") or 0,
        result.get("comments") or 0,
        result.get("shares") or 0,
        result.get("saves") or 0,
    ]
    total = sum(parts)
    result["engagement"] = total if total > 0 else None

    return result




# ---------------------------------------------------------------------------
# Step 3 — Upsert media + insights to Supabase
# ---------------------------------------------------------------------------

def _upsert_media(user_id: str, media_item: Dict) -> Optional[str]:
    """
    Upsert one media item to instagram_media.
    Returns the Supabase row `id` (UUID) or None on failure.
    """
    sb = _get_sb()
    row = {
        "user_id": user_id,
        "instagram_media_id": media_item["id"],
        "media_type": media_item.get("media_type"),
        "caption": media_item.get("caption", ""),
        "permalink": media_item.get("permalink"),
        "media_url": media_item.get("media_url"),
        "thumbnail_url": media_item.get("thumbnail_url"),
        "timestamp": media_item.get("timestamp"),
    }
    try:
        resp = (
            sb.table("instagram_media")
            .upsert(row, on_conflict="user_id,instagram_media_id")
            .execute()
        )
        if resp.data:
            return resp.data[0]["id"]
    except Exception as exc:
        logger.error("Failed to upsert media %s: %s", media_item["id"], exc)
    return None


def _upsert_insights(media_uuid: str, insights: Dict) -> None:
    """Upsert insight metrics for one media item."""
    sb = _get_sb()
    row = {"media_id": media_uuid, **insights, "fetched_at": datetime.now(timezone.utc).isoformat()}
    try:
        sb.table("instagram_media_insights").upsert(row, on_conflict="media_id").execute()
    except Exception as exc:
        logger.error("Failed to upsert insights for %s: %s", media_uuid, exc)


# ---------------------------------------------------------------------------
# Step 4 — AI categorization (cached per post)
# ---------------------------------------------------------------------------

CONTENT_CATEGORIES = [
    "Product", "Educational", "Promotional", "Entertainment",
    "Behind the Scenes", "Customer Story", "Tutorial",
    "Announcement", "Lifestyle", "Other",
]

def _is_already_analyzed(media_uuid: str) -> bool:
    """Return True if this media already has an entry in instagram_content_analysis."""
    try:
        resp = (
            _get_sb()
            .table("instagram_content_analysis")
            .select("id")
            .eq("media_id", media_uuid)
            .limit(1)
            .execute()
        )
        return bool(resp.data)
    except Exception:
        return False


def categorize_post(media_uuid: str, caption: str) -> Optional[str]:
    """
    Use Groq to classify the post caption into a content category.
    Caches result in instagram_content_analysis.
    Returns the category string or None on failure.
    """
    if _is_already_analyzed(media_uuid):
        # Return cached category
        try:
            resp = (
                _get_sb()
                .table("instagram_content_analysis")
                .select("category")
                .eq("media_id", media_uuid)
                .single()
                .execute()
            )
            return resp.data.get("category") if resp.data else None
        except Exception:
            return None

    if not caption or not caption.strip():
        category = "Other"
        keywords: List[str] = []
        topics: List[str] = []
    else:
        prompt = (
            f"Classify the following Instagram post caption into exactly ONE of these categories:\n"
            f"{', '.join(CONTENT_CATEGORIES)}\n\n"
            f"Also extract up to 5 keywords and up to 3 topic tags.\n\n"
            f"Caption: {caption[:500]}\n\n"
            f"Respond with valid JSON only:\n"
            f'{{ "category": "...", "keywords": [...], "topics": [...] }}'
        )
        try:
            raw = _groq(prompt, temperature=0, max_tokens=200)
            # _call_groq returns the text content
            data = json.loads(raw) if isinstance(raw, str) else raw
            category = data.get("category", "Other")
            keywords = data.get("keywords", [])[:5]
            topics = data.get("topics", [])[:3]
            # Validate category
            if category not in CONTENT_CATEGORIES:
                category = "Other"
        except Exception as exc:
            logger.warning("AI categorization failed for %s: %s", media_uuid, exc)
            category = "Other"
            keywords = []
            topics = []

    # Cache result
    try:
        _get_sb().table("instagram_content_analysis").upsert(
            {
                "media_id": media_uuid,
                "category": category,
                "keywords": keywords,
                "topics": topics,
                "analyzed_at": datetime.now(timezone.utc).isoformat(),
            },
            on_conflict="media_id",
        ).execute()
    except Exception as exc:
        logger.warning("Failed to cache category for %s: %s", media_uuid, exc)

    return category


# ---------------------------------------------------------------------------
# Main sync entry point
# ---------------------------------------------------------------------------

def sync_instagram_data(user_id: str) -> Tuple[int, int]:
    """
    Full sync: fetch → store → categorize.
    Returns (posts_synced, posts_analyzed).
    """
    account = get_by_user_id(user_id)
    if not account:
        raise RuntimeError("No Instagram account is connected to this user.")

    media_list = fetch_media_list(account, limit=25)
    posts_synced = 0
    posts_analyzed = 0

    for item in media_list:
        media_uuid = _upsert_media(user_id, item)
        if not media_uuid:
            continue

        insights = fetch_media_insights(
            item["id"], item.get("media_type", "IMAGE"), account, media_item=item
        )
        _upsert_insights(media_uuid, insights)
        posts_synced += 1

        category = categorize_post(media_uuid, item.get("caption", ""))
        if category:
            posts_analyzed += 1

    return posts_synced, posts_analyzed


# ---------------------------------------------------------------------------
# Aggregation helpers — read from Supabase DB
# ---------------------------------------------------------------------------

def _safe_avg(values: List[Optional[int]]) -> float:
    valid = [v for v in values if v is not None]
    return round(sum(valid) / len(valid), 1) if valid else 0.0


def get_overview(user_id: str) -> Dict[str, Any]:
    """Aggregate overall metrics from stored data."""
    sb = _get_sb()

    # Get all media UUIDs for this user
    media_resp = (
        sb.table("instagram_media")
        .select("id,timestamp")
        .eq("user_id", user_id)
        .order("timestamp", desc=True)
        .execute()
    )
    media_rows = media_resp.data or []
    if not media_rows:
        return {
            "total_reach": 0, "total_impressions": 0, "total_likes": 0,
            "total_comments": 0, "total_shares": 0, "total_saves": 0,
            "total_plays": 0, "total_engagement": 0,
            "avg_engagement_rate": 0.0, "post_count": 0, "last_synced": None,
        }

    media_ids = [r["id"] for r in media_rows]

    # Fetch all insights
    ins_resp = (
        sb.table("instagram_media_insights")
        .select("*")
        .in_("media_id", media_ids)
        .execute()
    )
    ins_rows = ins_resp.data or []

    def _sum(col: str) -> int:
        return sum(r.get(col) or 0 for r in ins_rows)

    total_reach = _sum("reach")
    total_engagement = _sum("engagement")
    post_count = len(media_rows)
    avg_er = round((total_engagement / total_reach * 100), 2) if total_reach > 0 else 0.0

    # Real sync timestamp: find the latest fetched_at from insights
    fetched_dates = [r.get("fetched_at") for r in ins_rows if r.get("fetched_at")]
    last_synced = max(fetched_dates) if fetched_dates else (
        media_rows[0].get("created_at") if media_rows else None
    )

    return {
        "total_reach": total_reach,
        "total_impressions": _sum("impressions"),
        "total_likes": _sum("likes"),
        "total_comments": _sum("comments"),
        "total_shares": _sum("shares"),
        "total_saves": _sum("saves"),
        "total_plays": _sum("plays"),
        "total_engagement": total_engagement,
        "avg_engagement_rate": avg_er,
        "post_count": post_count,
        "last_synced": last_synced,
    }



def get_posts_with_metrics(user_id: str, limit: int = 50) -> List[Dict]:
    """Return posts joined with their insights and categories."""
    sb = _get_sb()

    media_resp = (
        sb.table("instagram_media")
        .select("*")
        .eq("user_id", user_id)
        .order("timestamp", desc=True)
        .limit(limit)
        .execute()
    )
    media_rows = media_resp.data or []
    if not media_rows:
        return []

    media_ids = [r["id"] for r in media_rows]

    # Insights
    ins_resp = (
        sb.table("instagram_media_insights")
        .select("*")
        .in_("media_id", media_ids)
        .execute()
    )
    ins_by_media = {r["media_id"]: r for r in (ins_resp.data or [])}

    # Categories
    cat_resp = (
        sb.table("instagram_content_analysis")
        .select("media_id,category")
        .in_("media_id", media_ids)
        .execute()
    )
    cat_by_media = {r["media_id"]: r["category"] for r in (cat_resp.data or [])}

    posts = []
    for m in media_rows:
        ins = ins_by_media.get(m["id"], {})
        reach = ins.get("reach") or 0
        engagement = ins.get("engagement") or 0
        er = round(engagement / reach * 100, 2) if reach > 0 else 0.0
        posts.append({
            "id": m["id"],
            "instagram_media_id": m["instagram_media_id"],
            "media_type": m.get("media_type"),
            "caption": m.get("caption"),
            "permalink": m.get("permalink"),
            "media_url": m.get("media_url"),
            "thumbnail_url": m.get("thumbnail_url"),
            "timestamp": m.get("timestamp"),
            "category": cat_by_media.get(m["id"]),
            "insights": {
                "reach": ins.get("reach"),
                "impressions": ins.get("impressions"),
                "likes": ins.get("likes"),
                "comments": ins.get("comments"),
                "shares": ins.get("shares"),
                "saves": ins.get("saves"),
                "plays": ins.get("plays"),
                "engagement": ins.get("engagement"),
                "engagement_rate": er,
            },
        })
    return posts


def get_content_type_performance(user_id: str) -> List[Dict]:
    """Aggregate average metrics grouped by media_type."""
    posts = get_posts_with_metrics(user_id)
    if not posts:
        return []

    by_type: Dict[str, List] = {}
    for p in posts:
        mt = p.get("media_type") or "IMAGE"
        by_type.setdefault(mt, []).append(p["insights"])

    result = []
    for media_type, insights_list in by_type.items():
        def avg(col: str) -> float:
            vals = [i.get(col) for i in insights_list if i.get(col) is not None]
            return round(sum(vals) / len(vals), 1) if vals else 0.0

        result.append({
            "media_type": media_type,
            "post_count": len(insights_list),
            "avg_reach": avg("reach"),
            "avg_impressions": avg("impressions"),
            "avg_likes": avg("likes"),
            "avg_comments": avg("comments"),
            "avg_saves": avg("saves"),
            "avg_plays": avg("plays"),
            "avg_engagement": avg("engagement"),
            "avg_engagement_rate": avg("engagement_rate"),
        })

    # Sort by avg_reach descending
    result.sort(key=lambda x: x["avg_reach"], reverse=True)
    return result


def get_category_performance(user_id: str) -> List[Dict]:
    """Aggregate average metrics grouped by AI content category."""
    posts = get_posts_with_metrics(user_id)
    if not posts:
        return []

    by_cat: Dict[str, List] = {}
    for p in posts:
        cat = p.get("category") or "Other"
        by_cat.setdefault(cat, []).append(p["insights"])

    result = []
    for category, insights_list in by_cat.items():
        def avg(col: str) -> float:
            vals = [i.get(col) for i in insights_list if i.get(col) is not None]
            return round(sum(vals) / len(vals), 1) if vals else 0.0

        result.append({
            "category": category,
            "post_count": len(insights_list),
            "avg_reach": avg("reach"),
            "avg_engagement": avg("engagement"),
            "avg_engagement_rate": avg("engagement_rate"),
            "avg_saves": avg("saves"),
        })

    result.sort(key=lambda x: x["avg_engagement_rate"], reverse=True)
    return result


# ---------------------------------------------------------------------------
# AI Insights & Recommendations
# ---------------------------------------------------------------------------

def generate_ai_insights(user_id: str) -> Dict[str, Any]:
    """
    Generate AI insights and recommendations from real aggregated data.
    Passes actual computed numbers to Groq — never fabricates statistics.
    """
    posts = get_posts_with_metrics(user_id)
    if not posts:
        return {
            "insights": [],
            "recommendations": [],
            "account_trend": "No data yet. Sync your Instagram account to generate insights.",
            "data_summary": {},
        }

    content_types = get_content_type_performance(user_id)
    categories = get_category_performance(user_id)
    overview = get_overview(user_id)

    data_summary = {
        "post_count": overview["post_count"],
        "avg_engagement_rate": overview["avg_engagement_rate"],
        "content_type_performance": content_types,
        "category_performance": categories,
    }

    prompt = f"""You are a social media analytics expert. Analyze this Instagram account's real performance data and generate:

1. 3-5 specific AI insights (each must reference the exact metric from the data)
2. 2-3 content recommendations (each must cite real performance numbers)
3. One sentence describing the account's main trend

DATA (use ONLY these numbers — do not invent statistics):
{json.dumps(data_summary, indent=2)}

Respond with valid JSON matching this exact structure:
{{
  "insights": [
    {{
      "title": "Short title",
      "description": "Specific observation referencing real numbers from the data",
      "metric": "e.g. '2.1× higher reach'",
      "category": "optional supporting category"
    }}
  ],
  "recommendations": [
    {{
      "content_type": "e.g. Product Demonstration Reels",
      "emoji": "relevant emoji",
      "reason": "Specific reason with numbers from the data",
      "metric_highlight": "e.g. '42% higher avg reach'",
      "suggested_format": "e.g. 15-30 second Reel",
      "suggested_frequency": "e.g. 2-3 times/week",
      "example_idea": "One concrete post idea"
    }}
  ],
  "account_trend": "One sentence account-level trend based on the data"
}}"""

    try:
        raw = _groq(prompt, temperature=0.3, max_tokens=1500)
        if isinstance(raw, str):
            data = json.loads(raw)
        else:
            data = raw
        data["data_summary"] = data_summary
        return data
    except Exception as exc:
        logger.error("AI insights generation failed: %s", exc)
        # Fallback: compute basic insights without AI
        return _fallback_insights(content_types, categories, data_summary)


def _fallback_insights(content_types, categories, data_summary) -> Dict:
    """Generate rule-based insights when AI call fails."""
    insights = []
    recommendations = []

    if content_types:
        best = content_types[0]
        insights.append({
            "title": f"{best['media_type'].replace('_', ' ').title()} content performs best",
            "description": (
                f"Your {best['media_type'].replace('_', ' ').title()} posts average "
                f"{best['avg_reach']:,.0f} reach and "
                f"{best['avg_engagement_rate']:.1f}% engagement rate."
            ),
            "metric": f"{best['avg_reach']:,.0f} avg reach",
            "category": None,
        })
        recommendations.append({
            "content_type": best['media_type'].replace('_', ' ').title(),
            "emoji": "📈",
            "reason": f"Averages {best['avg_reach']:,.0f} reach per post — your top-performing format.",
            "metric_highlight": f"{best['avg_engagement_rate']:.1f}% engagement rate",
            "suggested_format": "Short-form video or image post",
            "suggested_frequency": "3-4 times/week",
            "example_idea": "Show your product in action with engaging visuals.",
        })

    if categories:
        top_cat = categories[0]
        insights.append({
            "title": f"{top_cat['category']} content drives the highest engagement",
            "description": (
                f"Posts in the '{top_cat['category']}' category achieve "
                f"{top_cat['avg_engagement_rate']:.1f}% average engagement rate, "
                f"the highest across all your content categories."
            ),
            "metric": f"{top_cat['avg_engagement_rate']:.1f}% avg engagement rate",
            "category": top_cat['category'],
        })

    return {
        "insights": insights,
        "recommendations": recommendations,
        "account_trend": f"Your account has {data_summary.get('post_count', 0)} posts with a {data_summary.get('avg_engagement_rate', 0):.1f}% average engagement rate.",
        "data_summary": data_summary,
    }


def generate_content_ideas(user_id: str) -> List[Dict]:
    """Generate content ideas based on the account's best-performing patterns."""
    posts = get_posts_with_metrics(user_id)
    content_types = get_content_type_performance(user_id)
    categories = get_category_performance(user_id)

    # Fetch brand context from user_data
    brand_context = ""
    try:
        sb = _get_sb()
        resp = sb.table("user_data").select("name,location,target_audience").eq("user_id", user_id).maybe_single().execute()
        if resp.data:
            brand_context = (
                f"Business: {resp.data.get('name', '')}, "
                f"Location: {resp.data.get('location', '')}, "
                f"Audience: {resp.data.get('target_audience', '')}"
            )
    except Exception:
        pass

    top_types = [ct["media_type"] for ct in content_types[:2]]
    top_cats = [cat["category"] for cat in categories[:3]]

    prompt = f"""Generate 5 specific Instagram content ideas for this brand.

Brand context: {brand_context or 'Not available'}
Best-performing content types: {', '.join(top_types) if top_types else 'IMAGE, VIDEO'}
Top content categories by engagement: {', '.join(top_cats) if top_cats else 'Product, Educational'}

For each idea, provide:
- A specific, engaging title
- Format (Reel, Image Post, Carousel)
- A strong hook (opening line)
- Brief concept
- Suggested caption (2-3 sentences)
- Call to action
- 5-8 relevant hashtags

Respond with valid JSON:
{{
  "ideas": [
    {{
      "title": "...",
      "format": "...",
      "hook": "...",
      "concept": "...",
      "suggested_caption": "...",
      "cta": "...",
      "hashtags": ["...", "..."]
    }}
  ]
}}"""

    try:
        raw = _groq(prompt, temperature=0.7, max_tokens=2000)
        data = json.loads(raw) if isinstance(raw, str) else raw
        return data.get("ideas", [])
    except Exception as exc:
        logger.error("Content ideas generation failed: %s", exc)
        return []
