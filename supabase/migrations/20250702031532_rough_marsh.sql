/*
  # Email Verification System

  1. Database Changes
    - Add `email_verified` column to `user_profiles` table
    - Add `verification_code` and `verification_expires` for OTP verification
    - Create trigger to sync email verification status from auth.users

  2. Security
    - Update existing policies to handle email verification
*/

-- Add email verification columns to user_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'email_verified'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN email_verified boolean DEFAULT false NOT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'verification_code'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN verification_code text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'verification_expires'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN verification_expires timestamptz;
  END IF;
END $$;

-- Create function to sync email verification status from auth.users
CREATE OR REPLACE FUNCTION sync_email_verification()
RETURNS TRIGGER AS $$
BEGIN
  -- When email_confirmed_at changes from NULL to a timestamp, update user_profiles
  IF OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.user_profiles 
    SET email_verified = true,
        verification_code = NULL,
        verification_expires = NULL,
        updated_at = now()
    WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on auth.users table (if it doesn't exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'sync_email_verification_trigger'
  ) THEN
    CREATE TRIGGER sync_email_verification_trigger
      AFTER UPDATE ON auth.users
      FOR EACH ROW
      EXECUTE FUNCTION sync_email_verification();
  END IF;
END $$;

-- Create index for verification code lookups
CREATE INDEX IF NOT EXISTS user_profiles_verification_code_idx ON user_profiles(verification_code) WHERE verification_code IS NOT NULL;
CREATE INDEX IF NOT EXISTS user_profiles_email_verified_idx ON user_profiles(email_verified);