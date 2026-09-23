"""
Email campaign intelligence — campaign-type understanding and
catalogue-aware generation for the Email Automation module.

The generate flow calls:

1. classify_campaign_type() — "understand the type of campaign"
   (AI classification with a keyword-heuristic fallback)
2. get_catalogue_products() — pull REAL products from the
   Product Catalogue module (explicit ids, semantic/keyword
   search on the instruction, or the newest active products)
3. build_generation_prompt() — assemble a prompt that makes the
   LLM write a campaign-type-appropriate email using ONLY the
   real catalogue product data (names, prices, images).
"""

from __future__ import annotations

import json
import re
from html.parser import HTMLParser
from typing import Any, Dict, List, Optional, Tuple

from app.core.config import (
    GROQ_API_KEY,
    GROQ_CLASSIFIER_MODEL,
    INSTAGRAM_HANDLE,
    INSTAGRAM_PROFILE_URL,
)

try:
    from langchain_groq import ChatGroq
except Exception:  # pragma: no cover - environment without langchain-groq
    ChatGroq = None


# ============================================================
# CAMPAIGN TYPE PLAYBOOKS
# ============================================================

CAMPAIGN_TYPE_GUIDES: Dict[str, Dict[str, str]] = {
    "promotional_sale": {
        "label": "Promotional Sale",
        "angle": "Price and value driven. Lead with the saving, then prove the value.",
        "structure": (
            "1. Attention-grabbing headline with the offer.\n"
            "2. One or two lines framing the deal and what is included.\n"
            "3. Product highlights using real catalogue names and prices.\n"
            "4. A gentle urgency reminder.\n"
            "5. A prominent CTA button."
        ),
        "subject_style": "Short, benefit-led, mentions the discount or deal.",
        "tone": "Energetic and confident, salesy without being spammy.",
        "cta_style": "Direct: Shop the Sale / Grab the Deal / Claim Offer",
    },
    "product_launch": {
        "label": "Product Launch",
        "angle": "Moment-of-reveal. Make the new product feel special and worth the wait.",
        "structure": (
            "1. Hero headline announcing the arrival.\n"
            "2. A hook: the problem it solves or the desire it fulfils.\n"
            "3. Key features and benefits of the new product.\n"
            "4. Real product details (name, price, image).\n"
            "5. CTA to be among the first to buy."
        ),
        "subject_style": "Reveal-style: 'Introducing...' or 'It is finally here'.",
        "tone": "Exciting, premium, confident.",
        "cta_style": "Be First / Shop the Launch / Get Yours",
    },
    "limited_offer": {
        "label": "Limited-Time Offer",
        "angle": "Scarcity + urgency. The window is closing - act now.",
        "structure": (
            "1. Headline with the time-bound hook.\n"
            "2. What is on offer and why it matters.\n"
            "3. Real product(s) with real prices.\n"
            "4. A strong scarcity/expiry reminder.\n"
            "5. CTA with urgency."
        ),
        "subject_style": "Urgency-led: 'Ends tonight', 'Last chance', '48 hours only'.",
        "tone": "Urgent but credible. Never fake a deadline the user did not give.",
        "cta_style": "Shop Now / Claim Before It Is Gone",
    },
    "product_announcement": {
        "label": "Product Announcement",
        "angle": "Informative update: restock, upgrade, or availability news.",
        "structure": (
            "1. Clear headline of what is new.\n"
            "2. The announcement itself (restock, update, new variant).\n"
            "3. Real product details from the catalogue.\n"
            "4. Why the customer should care.\n"
            "5. CTA to view or buy."
        ),
        "subject_style": "News-led: 'Back in stock', 'Now available', 'New and improved'.",
        "tone": "Polished, informative, brand-consistent.",
        "cta_style": "See What Is New / Shop Now",
    },
    "festival_campaign": {
        "label": "Festival Campaign",
        "angle": "Celebration-led. Tie the message to the festive occasion and gifting.",
        "structure": (
            "1. Warm festive greeting tied to the occasion.\n"
            "2. Festive offer or gifting angle.\n"
            "3. Gift-worthy products from the catalogue.\n"
            "4. Festive urgency (the season is now).\n"
            "5. CTA to shop the festive edit."
        ),
        "subject_style": "Festive, warm, occasion-aware.",
        "tone": "Warm, celebratory, respectful of the occasion.",
        "cta_style": "Shop the Festive Edit / Send a Gift",
    },
    "welcome_email": {
        "label": "Welcome Email",
        "angle": "First impression. Warm welcome, brand story, small first-step nudge.",
        "structure": (
            "1. Warm welcome headline.\n"
            "2. What the brand stands for.\n"
            "3. What the customer gets (value, not spam).\n"
            "4. Optional first-purchase incentive if provided.\n"
            "5. A gentle CTA to explore."
        ),
        "subject_style": "Warm greeting: 'Welcome to the family', 'You are in'.",
        "tone": "Warm, personal, inviting.",
        "cta_style": "Explore / Start Shopping / Learn More",
    },
    "newsletter": {
        "label": "Newsletter",
        "angle": "Value-led digest. Educate, update, entertain - sell softly.",
        "structure": (
            "1. A themed headline for this edition.\n"
            "2. Two or three value nuggets, tips, or updates.\n"
            "3. A soft product or offer mention when catalogue data exists.\n"
            "4. A single clear CTA."
        ),
        "subject_style": "Curiosity + benefit: 'This month's picks', '3 tips inside'.",
        "tone": "Friendly, knowledgeable, conversational.",
        "cta_style": "Read More / Explore the Collection",
    },
    "re_engagement": {
        "label": "Re-engagement",
        "angle": "Win-back. Acknowledge the absence warmly, then give a reason to return.",
        "structure": (
            "1. A 'we miss you' style opening.\n"
            "2. What is new since they were away.\n"
            "3. A real reason to return (offer or new products).\n"
            "4. A low-pressure CTA."
        ),
        "subject_style": "Personal and curious: 'It has been a while', 'We saved something for you'.",
        "tone": "Warm, appreciative, never guilt-tripping.",
        "cta_style": "Come Back / See What Is New",
    },
    "abandoned_cart": {
        "label": "Abandoned Cart",
        "angle": "Reminder. Bring the shopper back to the items they left behind.",
        "structure": (
            "1. A gentle reminder headline.\n"
            "2. The item(s) they left (use catalogue data when available).\n"
            "3. Why the item is still a great pick.\n"
            "4. Optional nudge/incentive if provided.\n"
            "5. CTA to return to checkout."
        ),
        "subject_style": "Reminder-led: 'Your cart is waiting', 'Still thinking it over?'.",
        "tone": "Helpful and light, never pushy.",
        "cta_style": "Return to Cart / Complete Your Order",
    },
    "custom": {
        "label": "Custom Campaign",
        "angle": "Follow the user's instruction exactly; no forced structure.",
        "structure": "Whatever serves the instruction best.",
        "subject_style": "Matched to the instruction.",
        "tone": "Matched to the instruction and brand tone.",
        "cta_style": "A single clear CTA relevant to the instruction.",
    },
}


# ============================================================
# KEYWORD FALLBACK RULES (used when AI classification fails)
# ============================================================

_KEYWORD_RULES: List[Tuple[Tuple[str, ...], str]] = [
    (("abandoned cart", "your cart", "checkout", "left behind", "still thinking it over"), "abandoned_cart"),
    (("last chance", "only today", "today only", "expires", "expiry", "ending soon", "flash sale", "limited time", "hurry", "24 hour", "24-hour", "48 hour", "48-hour", "last day", "final day"), "limited_offer"),
    (("diwali", "holi", "christmas", "eid", "onam", "pongal", "dussehra", "navratri", "rakhi", "new year", "valentine", "festive", "festival", "holiday", "season"), "festival_campaign"),
    (("launch", "new arrival", "just landed", "introducing", "new product", "reveal", "unveil", "first look", "new drop", "debut", "finally here"), "product_launch"),
    (("announce", "restock", "back in stock", "now available", "new in", "improved"), "product_announcement"),
    (("welcome", "get started", "new here", "join us", "onboard", "signing up", "signed up", "subscribed"), "welcome_email"),
    (("miss you", "we miss", "come back", "win back", "been a while", "long time", "inactive", "welcome back", "returning"), "re_engagement"),
    (("newsletter", "digest", "roundup", "tips", "weekly", "monthly"), "newsletter"),
    (("sale", "discount", "deal", "coupon", "promo", "offer", "price drop", "clearance", "save", "off"), "promotional_sale"),
]


# ============================================================
# HELPERS
# ============================================================

def parse_llm_json(raw: str) -> Dict[str, Any]:
    """Parse JSON out of an LLM response (handles code fences)."""
    text = (raw or "").strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return json.loads(text)


def _classify_by_keywords(text: str) -> Optional[str]:
    lowered = (text or "").lower()
    if not lowered:
        return None
    for keywords, campaign_type in _KEYWORD_RULES:
        for keyword in keywords:
            if re.search(rf"\b{re.escape(keyword)}\b", lowered):
                return campaign_type
    return None


# ============================================================
# HTML -> PLAIN TEXT (for editing without HTML)
# ============================================================

class _PlainTextExtractor(HTMLParser):

    def __init__(self) -> None:
        super().__init__()
        self.parts: List[str] = []
        self.skip_depth = 0

    def handle_starttag(self, tag: str, attrs: Any) -> None:
        if tag in ("script", "style"):
            self.skip_depth += 1
        elif tag in ("p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "tr", "br"):
            self.parts.append("\n")
        elif tag == "td":
            self.parts.append(" ")

    def handle_endtag(self, tag: str) -> None:
        if tag in ("script", "style"):
            self.skip_depth = max(0, self.skip_depth - 1)
        elif tag in ("p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "tr"):
            self.parts.append("\n")
        elif tag == "td":
            self.parts.append(" ")

    def handle_data(self, data: str) -> None:
        if self.skip_depth == 0:
            self.parts.append(data)


def html_to_plain_text(html: str) -> str:
    """Convert generated email HTML to editable plain text."""
    parser = _PlainTextExtractor()
    try:
        parser.feed(html or "")
    except Exception:
        pass
    text = "".join(parser.parts)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = "\n".join(line.strip() for line in text.split("\n"))
    return text.strip()


# ============================================================
# CAMPAIGN TYPE CLASSIFICATION
# ============================================================

async def classify_campaign_type(
    instruction: str,
    offer: Optional[str] = None,
    product_hint: Optional[str] = None,
    _llm: Any = None,
) -> Tuple[str, str, str]:
    """Understand which campaign type the instruction describes.

    Returns (campaign_type, source, reason) where source is
    "ai" (LLM classified) or "keyword" (heuristic fallback).
    """

    choices = "\n".join(
        f"- {key}: {guide['label']}"
        for key, guide in CAMPAIGN_TYPE_GUIDES.items()
        if key != "custom"
    )

    prompt = f"""You are a marketing intelligence classifier for Brand-E, an AI brand-management platform.

Read the campaign instruction below and decide which ONE campaign type it best matches.

Choose ONLY from this list:
{choices}

CAMPAIGN INSTRUCTION:
{instruction}

OFFER (if provided):
{offer or "None"}

PRODUCT HINT (if provided):
{product_hint or "None"}

Return ONLY valid JSON with exactly these fields:
{{"campaign_type": "<one of the keys above>", "confidence": 0.85, "reason": "one short sentence explaining the choice"}}"""

    if not GROQ_API_KEY and _llm is None:
        keyword_type = _classify_by_keywords(instruction)
        return (keyword_type or "custom", "keyword", "GROQ_API_KEY not configured; keyword fallback used")

    try:
        if _llm is not None:
            llm = _llm
        else:
            if ChatGroq is None:
                raise RuntimeError("langchain_groq is not installed")
            llm = ChatGroq(
                api_key=GROQ_API_KEY,
                model=GROQ_CLASSIFIER_MODEL,
                temperature=0,
                max_tokens=200,
                timeout=30,
                max_retries=1,
            )

        response = await llm.ainvoke(prompt)

        raw = response.content
        if isinstance(raw, list):
            raw = "".join(str(item) for item in raw)

        result = parse_llm_json(str(raw or ""))

        detected = str(result.get("campaign_type", "")).strip()
        if detected in CAMPAIGN_TYPE_GUIDES and detected != "custom":
            return (detected, "ai", str(result.get("reason", "")))

    except Exception as exc:
        print("========== CAMPAIGN CLASSIFICATION ERROR ==========")
        print(repr(exc))
        print("===================================================")

    keyword_type = _classify_by_keywords(instruction)
    return (keyword_type or "custom", "keyword", "keyword heuristic fallback")


# ============================================================
# PRODUCT CATALOGUE FETCH
# ============================================================

def get_catalogue_products(
    user_id: str,
    product_ids: Optional[List[str]] = None,
    query: Optional[str] = None,
    limit: int = 4,
) -> List[Dict[str, Any]]:
    """Fetch real products for the email from the Product Catalogue.

    Priority: explicit product_ids -> semantic/keyword search using
    the instruction -> the newest active products.
    """
    from app.services.embeddings import get_supabase_admin_client

    supabase = get_supabase_admin_client()

    def _is_in_stock(row: Dict[str, Any]) -> bool:
        """A product is usable in an email only if it is in stock right now."""
        if row.get("in_stock") is False:
            return False
        quantity = row.get("stock_quantity")
        if quantity is not None:
            try:
                if int(quantity) <= 0:
                    return False
            except (TypeError, ValueError):
                pass
        return True

    def _normalize(row: Dict[str, Any]) -> Dict[str, Any]:
        category = (row.get("product_categories") or {}).get("name", "")
        return {
            "id": str(row["id"]),
            "name": row.get("name", ""),
            "description": row.get("description") or "",
            "price": row.get("price"),
            "currency": row.get("currency", "INR"),
            "image_url": row.get("image_url") or None,
            "category": category,
            "stock_quantity": row.get("stock_quantity") or 0,
            "in_stock": bool(row.get("in_stock", True)),
        }

    # --- 1. Explicit product ids ---
    if product_ids:
        result = (
            supabase.table("products")
            .select("id, name, description, price, currency, image_url, stock_quantity, in_stock, product_categories(name)")
            .eq("user_id", user_id)
            .eq("is_active", True)
            .in_("id", product_ids[:5])
            .execute()
        )
        rows = result.data or []
        order = {pid: idx for idx, pid in enumerate(product_ids)}
        rows.sort(key=lambda row: order.get(str(row["id"]), 99))
        return [_normalize(row) for row in rows if _is_in_stock(row)]

    # --- 2. Semantic/keyword search from the instruction ---
    if query:
        try:
            from app.utils.products import search_products as search_products_util

            matches = search_products_util(
                query=query,
                user_id=user_id,
                match_count=limit,
            )
            in_stock_matches = [
                match for match in matches
                if match.get("in_stock") is not False
                and (match.get("stock_quantity") or 0) > 0
            ]
            if in_stock_matches:
                return [
                    {
                        "id": str(match["id"]),
                        "name": match.get("name", ""),
                        "description": match.get("description", ""),
                        "price": match.get("price"),
                        "currency": match.get("currency", "INR"),
                        "image_url": match.get("image_url") or None,
                        "category": match.get("category", ""),
                        "stock_quantity": match.get("stock_quantity") or 0,
                        "in_stock": bool(match.get("in_stock", True)),
                    }
                    for match in in_stock_matches[:limit]
                ]
        except Exception as exc:
            print(f"[email_campaign] product search failed, falling back: {exc}")

    # --- 3. Newest active products ---
    result = (
        supabase.table("products")
        .select("id, name, description, price, currency, image_url, stock_quantity, in_stock, created_at, product_categories(name)")
        .eq("user_id", user_id)
        .eq("is_active", True)
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )
    return [_normalize(row) for row in (result.data or []) if _is_in_stock(row)]


# ============================================================
# PROMPT BUILDING
# ============================================================

_AUDIENCE_GUIDES: Dict[str, str] = {
    "all_customers": "The full customer base. Write a broadly appealing message in the brand voice.",
    "existing_customers": "People who have bought before. Appreciate their loyalty; write like an insider.",
    "leads": "Prospects who have not bought yet. Persuade them to make a first purchase.",
    "engaged_customers": "Highly engaged followers/customers. Give them early access and a community feel.",
    "inactive_customers": "Customers who have gone quiet. Warmly win them back with a reason to return.",
}


def build_products_context(products: List[Dict[str, Any]]) -> str:
    if not products:
        return (
            "=== PRODUCT CATALOGUE DATA ===\n"
            "The brand has no matching products in its catalogue for this campaign.\n"
            "PRODUCT RULES:\n"
            "- Do NOT invent product names, prices, images or details.\n"
            "- Keep the email non-product-specific unless the user instruction requires otherwise.\n"
            "=== END PRODUCT DATA ==="
        )

    lines = ["=== PRODUCT CATALOGUE DATA ==="]
    lines.append("VERIFIED REAL PRODUCTS from the brand's Product Catalogue module.")
    lines.append("Use ONLY these products in the email:")

    for index, product in enumerate(products, start=1):
        price = product.get("price")
        price_text = (
            f"{price:,.2f} {product.get('currency', 'INR')}"
            if price is not None
            else "Price not listed"
        )
        stock = product.get("stock_quantity", 0)
        stock_text = f"Yes ({stock} in stock)" if product.get("in_stock") else "No"
        lines.append(f"{index}. {product['name']} [{product.get('category') or 'Uncategorised'}]")
        lines.append(f"   Price: {price_text}")
        lines.append(f"   In stock: {stock_text}")
        if product.get("image_url"):
            lines.append(f"   Image URL: {product['image_url']}")
        if product.get("description"):
            lines.append(f"   Description: {product['description']}")

    lines.append("PRODUCT RULES:")
    lines.append("- Feature these real products whenever the campaign needs product content.")
    lines.append("- Use the EXACT product names, prices and currency shown above.")
    lines.append("- Never invent, rename or substitute other products.")
    if any(product.get("image_url") for product in products):
        lines.append("- You MAY include <img> tags ONLY for the Image URLs listed above.")
    else:
        lines.append("- Do NOT include <img> tags (no image URLs are available).")
    lines.append("- Do not invent discounts, guarantees, statistics or claims not provided.")
    lines.append("=== END PRODUCT DATA ===")
    return "\n".join(lines)


def build_generation_prompt(
    instruction: str,
    campaign_type: str,
    audience: str,
    offer: Optional[str],
    products: List[Dict[str, Any]],
    legacy_product_name: Optional[str] = None,
    legacy_product_description: Optional[str] = None,
) -> str:
    guide = CAMPAIGN_TYPE_GUIDES.get(campaign_type) or CAMPAIGN_TYPE_GUIDES["custom"]
    audience_text = _AUDIENCE_GUIDES.get(audience, "General brand audience.")

    catalogue_block = build_products_context(products)

    legacy_block = ""
    if not products and legacy_product_name:
        legacy_block = (
            "\n=== USER-PROVIDED PRODUCT NOTE ===\n"
            f"Product: {legacy_product_name}\n"
            f"Description: {legacy_product_description or 'Not provided'}\n"
            "Treat this as context only. Do not invent a price or image for it.\n"
            "=== END PRODUCT NOTE ==="
        )

    prompt = f"""You are the email marketing AI for Brand-E, an AI brand-management platform.

Before writing, understand the campaign: this email has been identified as a
"{guide['label']}" campaign. Write it accordingly.

=== CAMPAIGN TYPE PLAYBOOK: {guide['label']} ===
Marketing angle: {guide['angle']}
Recommended email structure:
{guide['structure']}
Subject style: {guide['subject_style']}
Tone: {guide['tone']}
Call to action style: {guide['cta_style']}
=== END PLAYBOOK ===

=== AUDIENCE ===
{audience_text}

=== OFFER ===
{offer or "No specific offer provided. Do not invent discounts or offers."}

=== BRAND LINK ===
Instagram handle: {INSTAGRAM_HANDLE}
Instagram profile URL (the ONLY link allowed in the email): {INSTAGRAM_PROFILE_URL}
=== END BRAND LINK ===

{catalogue_block}
{legacy_block}
=== USER INSTRUCTION ===
{instruction}

Return ONLY valid JSON using exactly this structure:

{{"subject": "Email subject", "content": "<html>EMAIL HTML HERE</html>", "image_prompt": "Detailed prompt for generating the main marketing image"}}

EMAIL REQUIREMENTS:
1. Create a compelling email subject that matches the {guide['label']} playbook.
2. Write polished marketing copy following the playbook above.
3. Make the email persuasive but not spammy.
4. Use a premium, modern brand tone.
5. Include a clear call-to-action following the playbook. The CTA must link to the brand's Instagram profile and should say "Follow us on Instagram", "Shop on Instagram", or similar.
6. Do not mention AI.
7. Do not invent products, prices, discounts, guarantees, statistics, or claims not provided in this prompt.
8. The ONLY link allowed anywhere in the email is the Instagram profile URL above. Every CTA button and link must use href="{INSTAGRAM_PROFILE_URL}". Never use "#" as a link and never invent any other URL.
9. Do not use Markdown; use HTML tags such as <strong>, <p>, <h1>, etc.
10. The content must be valid HTML.
11. The CTA must be a visually styled button.
12. Follow the PRODUCT RULES in the catalogue data section exactly.

IMAGE PROMPT REQUIREMENTS:
Create a detailed image-generation prompt based on the campaign.
The image should:
- visually represent the campaign
- look premium and commercial
- be suitable for email marketing
- use professional lighting
- use realistic product photography when appropriate
- contain NO text
- contain NO logos
- contain NO watermarks
- contain NO fake brand names

Return ONLY JSON."""
    return prompt
