-- ============================================================
-- Instagram Analytics & Content Intelligence
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- 1. Store fetched Instagram media posts
CREATE TABLE IF NOT EXISTS instagram_media (
  id                   uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              uuid        NOT NULL,
  instagram_media_id   text        NOT NULL,
  media_type           text,                    -- IMAGE, VIDEO, CAROUSEL_ALBUM
  caption              text,
  permalink            text,
  media_url            text,
  thumbnail_url        text,
  timestamp            timestamptz,
  created_at           timestamptz DEFAULT now(),
  UNIQUE (user_id, instagram_media_id)
);

-- 2. Store per-post insight metrics (nullable — not all metrics available for all types)
CREATE TABLE IF NOT EXISTS instagram_media_insights (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id        uuid        NOT NULL REFERENCES instagram_media(id) ON DELETE CASCADE,
  reach           integer,
  impressions     integer,
  likes           integer,
  comments        integer,
  shares          integer,
  saves           integer,
  plays           integer,    -- Reels only
  engagement      integer,
  fetched_at      timestamptz DEFAULT now(),
  UNIQUE (media_id)
);

-- 3. AI-generated content category per post (cached so AI runs once per post)
CREATE TABLE IF NOT EXISTS instagram_content_analysis (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id    uuid        NOT NULL REFERENCES instagram_media(id) ON DELETE CASCADE,
  category    text,       -- Product, Educational, Promotional, Entertainment, etc.
  topics      text[],
  keywords    text[],
  analyzed_at timestamptz DEFAULT now(),
  UNIQUE (media_id)
);

-- 4. Enable Row Level Security
ALTER TABLE instagram_media             ENABLE ROW LEVEL SECURITY;
ALTER TABLE instagram_media_insights    ENABLE ROW LEVEL SECURITY;
ALTER TABLE instagram_content_analysis  ENABLE ROW LEVEL SECURITY;

-- 5. RLS policies — users can only see their own data
-- instagram_media
CREATE POLICY "Users can read own media" ON instagram_media
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own media" ON instagram_media
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own media" ON instagram_media
  FOR UPDATE USING (auth.uid() = user_id);

-- instagram_media_insights
CREATE POLICY "Users can read own insights" ON instagram_media_insights
  FOR SELECT USING (
    media_id IN (SELECT id FROM instagram_media WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can insert own insights" ON instagram_media_insights
  FOR INSERT WITH CHECK (
    media_id IN (SELECT id FROM instagram_media WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can update own insights" ON instagram_media_insights
  FOR UPDATE USING (
    media_id IN (SELECT id FROM instagram_media WHERE user_id = auth.uid())
  );

-- instagram_content_analysis
CREATE POLICY "Users can read own content analysis" ON instagram_content_analysis
  FOR SELECT USING (
    media_id IN (SELECT id FROM instagram_media WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can insert own content analysis" ON instagram_content_analysis
  FOR INSERT WITH CHECK (
    media_id IN (SELECT id FROM instagram_media WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can update own content analysis" ON instagram_content_analysis
  FOR UPDATE USING (
    media_id IN (SELECT id FROM instagram_media WHERE user_id = auth.uid())
  );

-- 6. Service role bypass (backend uses service role key, so it bypasses RLS automatically)
-- No additional policy needed for service role.
