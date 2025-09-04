/*
  # Fix RLS Policies for user_profiles Table

  1. Problem
    - Current admin policies create infinite recursion by querying user_profiles table within user_profiles RLS policies
    - This causes "infinite recursion detected in policy" errors

  2. Solution
    - Drop existing problematic policies
    - Create new policies that don't create circular references
    - Use auth.jwt() to check user role from JWT claims instead of querying user_profiles table
    - Maintain security while avoiding recursion

  3. New Policies
    - Users can read/update their own profiles using auth.uid()
    - Users can insert their own profile using auth.uid()
    - Admins identified by email in JWT claims can read/update all profiles
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

-- Create new policies that don't cause recursion
-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Admin can read all profiles (using email from JWT instead of querying user_profiles)
CREATE POLICY "Admin can read all profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id OR 
    (auth.jwt() ->> 'email') = 'darin@codeofhonor.ai'
  );

-- Admin can update all profiles (using email from JWT instead of querying user_profiles)
CREATE POLICY "Admin can update all profiles"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = id OR 
    (auth.jwt() ->> 'email') = 'darin@codeofhonor.ai'
  );

-- Admin can insert profiles (using email from JWT instead of querying user_profiles)
CREATE POLICY "Admin can insert profiles"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id OR 
    (auth.jwt() ->> 'email') = 'darin@codeofhonor.ai'
  );