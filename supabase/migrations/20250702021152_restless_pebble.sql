/*
  # Add status column to user_profiles table

  1. Changes
    - Add `status` column to `user_profiles` table
    - Set default value to 'active'
    - Add check constraint for allowed values
    - Create index for better performance

  2. Security
    - No changes to existing RLS policies needed
*/

-- Add status column to user_profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'status'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN status text DEFAULT 'active' NOT NULL;
  END IF;
END $$;

-- Add constraint for status values
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'user_profiles_status_check'
  ) THEN
    ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_status_check 
      CHECK (status IN ('active', 'inactive', 'suspended'));
  END IF;
END $$;

-- Create index for better performance on status queries
CREATE INDEX IF NOT EXISTS user_profiles_status_idx ON user_profiles(status);