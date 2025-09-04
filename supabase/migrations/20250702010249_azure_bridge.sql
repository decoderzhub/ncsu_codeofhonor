/*
  # Create intake forms table

  1. New Tables
    - `intake_forms`
      - `id` (uuid, primary key)
      - `business_name` (text, not null)
      - `business_type` (text, not null)
      - `project_goals` (text array, not null)
      - `website_type` (text, not null)
      - `design_preferences` (text array, not null)
      - `color_preferences` (text array, not null)
      - `content_available` (text, not null)
      - `existing_website` (text, not null)
      - `special_features` (text array, not null)
      - `timeline` (text, not null)
      - `budget` (text, not null)
      - `first_name` (text, not null)
      - `last_name` (text, not null)
      - `email` (text, not null)
      - `phone` (text)
      - `vet_status` (text, not null)
      - `additional_info` (text)
      - `status` (text, not null, default 'pending')
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

  2. Security
    - Enable RLS on `intake_forms` table
    - Add policy for admins to read all intake forms
    - Add policy for admins to update intake forms
*/

CREATE TABLE IF NOT EXISTS intake_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  business_type text NOT NULL,
  project_goals text[] NOT NULL DEFAULT ARRAY[]::text[],
  website_type text NOT NULL,
  design_preferences text[] NOT NULL DEFAULT ARRAY[]::text[],
  color_preferences text[] NOT NULL DEFAULT ARRAY[]::text[],
  content_available text NOT NULL,
  existing_website text NOT NULL,
  special_features text[] NOT NULL DEFAULT ARRAY[]::text[],
  timeline text NOT NULL,
  budget text NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  phone text,
  vet_status text NOT NULL,
  additional_info text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add constraint for status values
ALTER TABLE intake_forms ADD CONSTRAINT intake_forms_status_check 
  CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled'));

-- Enable Row Level Security
ALTER TABLE intake_forms ENABLE ROW LEVEL SECURITY;

-- Policy for admins to read all intake forms
CREATE POLICY "Admins can read all intake forms"
  ON intake_forms
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.id = auth.uid() 
      AND user_profiles.role = 'admin'
    )
  );

-- Policy for admins to update intake forms
CREATE POLICY "Admins can update intake forms"
  ON intake_forms
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.id = auth.uid() 
      AND user_profiles.role = 'admin'
    )
  );

-- Create index for better performance
CREATE INDEX IF NOT EXISTS intake_forms_created_at_idx ON intake_forms(created_at DESC);
CREATE INDEX IF NOT EXISTS intake_forms_status_idx ON intake_forms(status);
CREATE INDEX IF NOT EXISTS intake_forms_email_idx ON intake_forms(email);