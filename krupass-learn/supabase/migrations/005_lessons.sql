-- Lessons table for CMS
-- Stores lesson/subtopic content with difficulty levels

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,           -- "g3s1", "g3s2"
  chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  quick TEXT DEFAULT '',
  easy TEXT DEFAULT '',
  medium TEXT DEFAULT '',
  hard TEXT DEFAULT '',
  tip TEXT DEFAULT '',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  version INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  published_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;

-- Allow read for all authenticated users
CREATE POLICY "Lessons are viewable by all authenticated users"
  ON lessons FOR SELECT
  TO authenticated
  USING (true);

-- Allow write only for admin users
CREATE POLICY "Lessons are manageable by admins"
  ON lessons FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin')
  WITH CHECK (auth.jwt() ->> 'role' = 'admin');