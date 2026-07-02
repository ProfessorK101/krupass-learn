-- Subjects table for CMS
-- Stores subject groups (e.g., ภาค ก, ภาค ข)

CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,           -- "gor", "khor"
  label TEXT NOT NULL,           -- "ภาค ก", "ภาค ข"
  full_title TEXT NOT NULL,      -- "ความรู้ความสามารถทั่วไป"
  color TEXT DEFAULT '#333333',
  light_color TEXT DEFAULT '#666666',
  bg TEXT DEFAULT '#ffffff',
  border TEXT DEFAULT '#cccccc',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

-- Allow read for all authenticated users
CREATE POLICY "Subjects are viewable by all authenticated users"
  ON subjects FOR SELECT
  TO authenticated
  USING (true);

-- Allow write only for admin users
CREATE POLICY "Subjects are manageable by admins"
  ON subjects FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin')
  WITH CHECK (auth.jwt() ->> 'role' = 'admin');