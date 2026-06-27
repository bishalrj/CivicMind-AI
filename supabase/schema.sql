-- CivicMind AI Supabase Schema

-- Create the issues table to persist AI-analyzed reports
CREATE TABLE IF NOT EXISTS issues (
  id text primary key,
  image_url text, -- We are storing base64 strings directly in this MVP for simplicity
  description text,
  category text,
  severity text,
  location text,
  latitude numeric,
  longitude numeric,
  urgency_score numeric,
  ai_summary text,
  recommended_action text,
  automated_insights jsonb,
  status text default 'Reported',
  resolved_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create verifications table for community votes
CREATE TABLE IF NOT EXISTS verifications (
  id uuid default gen_random_uuid() primary key,
  issue_id text references issues(id) on delete cascade not null,
  verification_type text not null, -- 'verify' or 'flag'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Note: For a production app, instead of storing base64 in `image_url`, you should:
-- 1. Create a Supabase Storage Bucket named 'issues'
-- 2. Upload the file to the bucket using the Supabase client
-- 3. Store the public URL returned by Supabase Storage in the `image_url` column

-- GAMIFICATION MVP

CREATE TABLE IF NOT EXISTS community_stats (
  id text primary key,
  total_points integer default 0,
  total_reports integer default 0,
  total_verifications integer default 0
);

-- Insert global stats row if it doesn't exist
INSERT INTO community_stats (id, total_points, total_reports, total_verifications)
VALUES ('global', 0, 0, 0)
ON CONFLICT (id) DO NOTHING;

-- Trigger function to automatically update community stats
CREATE OR REPLACE FUNCTION update_community_stats() RETURNS trigger AS $$
BEGIN
  IF TG_TABLE_NAME = 'issues' THEN
    IF TG_OP = 'INSERT' THEN
      UPDATE community_stats 
      SET total_points = total_points + 10, total_reports = total_reports + 1 
      WHERE id = 'global';
    ELSIF TG_OP = 'UPDATE' AND NEW.status = 'Resolved' AND OLD.status != 'Resolved' THEN
      UPDATE community_stats 
      SET total_points = total_points + 20 
      WHERE id = 'global';
    END IF;
  ELSIF TG_TABLE_NAME = 'verifications' THEN
    IF TG_OP = 'INSERT' AND NEW.verification_type = 'verify' THEN
      UPDATE community_stats 
      SET total_points = total_points + 5, total_verifications = total_verifications + 1 
      WHERE id = 'global';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for Issues
DROP TRIGGER IF EXISTS issues_stats_trigger ON issues;
CREATE TRIGGER issues_stats_trigger
AFTER INSERT OR UPDATE ON issues
FOR EACH ROW EXECUTE FUNCTION update_community_stats();

-- Trigger for Verifications
DROP TRIGGER IF EXISTS verifications_stats_trigger ON verifications;
CREATE TRIGGER verifications_stats_trigger
AFTER INSERT ON verifications
FOR EACH ROW EXECUTE FUNCTION update_community_stats();

-- AI Insights Cache
CREATE TABLE IF NOT EXISTS cached_insights (
  id text primary key,
  insight_text jsonb not null,
  generated_at timestamp with time zone default timezone('utc'::text, now()) not null
);
