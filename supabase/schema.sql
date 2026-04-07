-- henry-cronpulse Supabase Schema
-- Run this in your Supabase SQL Editor to set up the database

-- Enable UUID extension (usually already enabled)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Checks table: stores cron job monitors
CREATE TABLE IF NOT EXISTS checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  expected_interval_seconds int NOT NULL DEFAULT 3600,
  grace_seconds int NOT NULL DEFAULT 300,
  notify_email text,
  status text DEFAULT 'new',
  last_ping_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Pings table: stores individual ping events
CREATE TABLE IF NOT EXISTS pings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  check_id uuid REFERENCES checks(id) ON DELETE CASCADE,
  pinged_at timestamptz DEFAULT now(),
  source_ip text,
  user_agent text
);

-- Index for faster ping lookups by check_id
CREATE INDEX IF NOT EXISTS pings_check_id_idx ON pings(check_id);
CREATE INDEX IF NOT EXISTS pings_pinged_at_idx ON pings(pinged_at DESC);
CREATE INDEX IF NOT EXISTS checks_slug_idx ON checks(slug);

-- Row Level Security (optional, enable if using auth)
-- ALTER TABLE checks ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE pings ENABLE ROW LEVEL SECURITY;

-- Sample data (optional - remove before production)
-- INSERT INTO checks (name, slug, expected_interval_seconds, grace_seconds, notify_email)
-- VALUES
--   ('Daily Backup Job', 'daily-backup', 86400, 3600, 'admin@example.com'),
--   ('Hourly Report', 'hourly-report', 3600, 300, 'admin@example.com'),
--   ('5-minute Health Check', 'health-check', 300, 60, 'admin@example.com');
