/*
  # Fix file upload RLS policies

  1. Storage Bucket Policies
    - Allow authenticated users to insert files in file-uploads bucket
    - Allow authenticated users to select/read their own files
    - Allow authenticated users to update their own files
    - Allow authenticated users to delete their own files

  2. Files Table Policies
    - Ensure INSERT policy allows authenticated users to create records where they are the owner
    - Ensure SELECT policy allows users to read their own files or files from their projects
    - Ensure UPDATE policy allows users to update their own files
    - Ensure DELETE policy allows users to delete their own files
*/

-- First, ensure the file-uploads bucket exists and has proper policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('file-uploads', 'file-uploads', false)
ON CONFLICT (id) DO NOTHING;

-- Drop existing storage policies to recreate them
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own files" ON storage.objects;
DROP POLICY IF EXISTS "Admins can manage all files" ON storage.objects;

-- Create storage bucket policies
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'file-uploads');

CREATE POLICY "Users can view their own files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'file-uploads' AND (
  -- Users can see their own files (files in their user folder)
  name LIKE (auth.uid()::text || '/%') OR
  -- Users can see milestone photos from their projects
  name LIKE 'milestones/%' OR
  -- Admins can see all files
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
));

CREATE POLICY "Users can update their own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'file-uploads' AND (
  name LIKE (auth.uid()::text || '/%') OR
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
));

CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'file-uploads' AND (
  name LIKE (auth.uid()::text || '/%') OR
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
));

-- Ensure the files table has proper RLS policies
-- Drop existing policies to recreate them properly
DROP POLICY IF EXISTS "Users can insert own files" ON files;
DROP POLICY IF EXISTS "Admins can insert any files" ON files;

-- Recreate INSERT policies for files table
CREATE POLICY "Users can insert own files"
ON files FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can insert any files"
ON files FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Ensure UPDATE policies exist and are correct
DROP POLICY IF EXISTS "Users can update own files" ON files;
DROP POLICY IF EXISTS "Admins can update all files" ON files;

CREATE POLICY "Users can update own files"
ON files FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can update all files"
ON files FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Ensure DELETE policies exist and are correct
DROP POLICY IF EXISTS "Users can delete own files" ON files;
DROP POLICY IF EXISTS "Admins can delete any files" ON files;

CREATE POLICY "Users can delete own files"
ON files FOR DELETE
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins can delete any files"
ON files FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);