-- Chapters table for CMS
-- Stores chapters/topics within a subject (e.g., gor1, gor2, gor3)

CREATE TABLE IF NOT EXISTS chapters (
  id TEXT PRIMARY KEY,           -- "gor1", "gor3", "khor5"
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  icon TEXT DEFAULT '📖',
  title TEXT NOT NULL,
  score INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;

-- Allow read for all authenticated users
CREATE POLICY "Chapters are viewable by all authenticated users"
  ON chapters FOR SELECT
  TO authenticated
  USING (true);

-- Allow write only for admin users
CREATE POLICY "Chapters are manageable by admins"
  ON chapters FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin')
  WITH CHECK (auth.jwt() ->> 'role' = 'admin');