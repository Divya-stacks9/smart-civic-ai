/*
# Create complaints table for Smart Civic AI

1. New Tables
- `complaints`
  - `id` (uuid, primary key)
  - `citizen_id` (uuid, not null, references auth.users on delete cascade) — the citizen who filed the complaint
  - `title` (text, not null) — short title of the complaint
  - `category` (text, not null) — one of: Road Damage, Garbage, Street Light, Water Leakage, Drainage, Electricity, Other
  - `description` (text, not null) — detailed description of the issue
  - `address` (text, not null) — human-readable address of the issue
  - `latitude` (double precision, nullable) — geographic latitude
  - `longitude` (double precision, nullable) — geographic longitude
  - `priority` (text, not null, default 'Medium') — one of: Low, Medium, High
  - `status` (text, not null, default 'Pending') — one of: Pending, In Progress, Resolved
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())
2. Indexes
- Index on `citizen_id` for fast per-user queries.
- Index on `status` for filtering.
- Index on `category` for filtering.
3. Security
- Enable RLS on `complaints`.
- Owner-scoped CRUD: each authenticated citizen can only access their own complaints.
- Authority users (role = 'authority' in profiles) can read all complaints.
4. Notes
- A trigger keeps `updated_at` fresh on row update.
- `citizen_id` defaults to `auth.uid()` so client inserts omitting it still satisfy the INSERT policy.
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  citizen_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Road Damage','Garbage','Street Light','Water Leakage','Drainage','Electricity','Other')),
  description text NOT NULL,
  address text NOT NULL,
  latitude double precision,
  longitude double precision,
  priority text NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low','Medium','High')),
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','In Progress','Resolved')),
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- Citizens can read their own complaints; authorities can read all.
DROP POLICY IF EXISTS "select_complaints" ON complaints;
CREATE POLICY "select_complaints" ON complaints FOR SELECT
  TO authenticated USING (
    citizen_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'authority'
    )
  );

-- Citizens can insert their own complaints.
DROP POLICY IF EXISTS "insert_own_complaints" ON complaints;
CREATE POLICY "insert_own_complaints" ON complaints FOR INSERT
  TO authenticated WITH CHECK (
    citizen_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'authority'
    )
  );

-- Citizens can update their own complaints; authorities can update any complaint's status.
DROP POLICY IF EXISTS "update_complaints" ON complaints;
CREATE POLICY "update_complaints" ON complaints FOR UPDATE
  TO authenticated
  USING (
    citizen_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'authority'
    )
  )
  WITH CHECK (
    citizen_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'authority'
    )
  );

-- Citizens can delete their own complaints; authorities can delete any complaint.
DROP POLICY IF EXISTS "delete_complaints" ON complaints;
CREATE POLICY "delete_complaints" ON complaints FOR DELETE
  TO authenticated USING (
    citizen_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'authority'
    )
  );

-- Indexes for common query patterns.
CREATE INDEX IF NOT EXISTS idx_complaints_citizen_id ON complaints(citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_category ON complaints(category);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON complaints(created_at DESC);

-- Keep updated_at fresh on row update.
CREATE OR REPLACE FUNCTION public.set_complaint_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS complaints_set_updated_at ON complaints;
CREATE TRIGGER complaints_set_updated_at
  BEFORE UPDATE ON complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.set_complaint_updated_at();

-- Only authority users can change complaint status.
CREATE OR REPLACE FUNCTION public.prevent_citizen_status_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
    AND NOT EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'authority'
    )
  THEN
    RAISE EXCEPTION 'Only authority users can change complaint status';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS complaints_prevent_citizen_status_change ON complaints;
CREATE TRIGGER complaints_prevent_citizen_status_change
  BEFORE UPDATE ON complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_citizen_status_change();
