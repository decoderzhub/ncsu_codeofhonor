/*
  # Add password reset columns to user_profiles table

  1. New Columns
    - `reset_token` (text, nullable) - Stores the unique password reset token
    - `reset_token_expires_at` (timestamp with time zone, nullable) - Stores when the token expires

  2. Security
    - Tokens are time-limited and single-use
    - Tokens are invalidated after use
*/

-- Add password reset token columns to user_profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'reset_token'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN reset_token text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'reset_token_expires_at'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN reset_token_expires_at timestamptz;
  END IF;
END $$;

-- Add index for reset token lookups
CREATE INDEX IF NOT EXISTS user_profiles_reset_token_idx ON user_profiles (reset_token) WHERE reset_token IS NOT NULL;