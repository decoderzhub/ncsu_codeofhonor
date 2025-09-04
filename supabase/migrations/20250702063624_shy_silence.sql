/*
  # Fix File Upload RLS Policies

  1. Security Updates
    - Fix RLS policies for files table to allow proper user access
    - Ensure users can insert their own files
    - Allow admins to manage all files
    - Add proper DELETE policies

  2. Storage Bucket Setup
    - Ensure file-uploads bucket exists with proper policies
*/

-- Drop existing policies to recreate them properly
DROP POLICY IF EXISTS "Users can read own files" ON files;
DROP POLICY IF EXISTS "Admins can read all files" ON files;
DROP POLICY IF EXISTS "Users can insert own files" ON files;
DROP POLICY IF EXISTS "Admins can insert files" ON files;

-- Recreate files policies with proper permissions
CREATE POLICY "Users can read own files"
  ON files
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can read all files"
  ON files
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can insert own files"
  ON files
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can insert any files"
  ON files
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can delete own files"
  ON files
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can delete any files"
  ON files
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Create storage bucket if it doesn't exist (this will be handled in Supabase dashboard)
-- The bucket 'file-uploads' should be created with the following policies:
-- 1. Allow authenticated users to upload files to their own folder
-- 2. Allow authenticated users to read files they uploaded
-- 3. Allow admins to access all files

-- Note: Storage policies need to be set up in the Supabase dashboard under Storage > Policies
-- For the 'file-uploads' bucket, create these policies:

-- Policy 1: "Users can upload to own folder"
-- Operation: INSERT
-- Target roles: authenticated
-- Policy definition: auth.uid()::text = (storage.foldername(name))[1]

-- Policy 2: "Users can read own files"  
-- Operation: SELECT
-- Target roles: authenticated
-- Policy definition: auth.uid()::text = (storage.foldername(name))[1]

-- Policy 3: "Admins can access all files"
-- Operation: SELECT, INSERT, UPDATE, DELETE
-- Target roles: authenticated  
-- Policy definition: EXISTS (SELECT 1 FROM user_profiles WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'admin')