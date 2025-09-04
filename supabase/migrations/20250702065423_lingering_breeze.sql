/*
  # Setup File Uploads Storage Bucket and Policies

  1. Storage Bucket
    - Create 'file-uploads' storage bucket if it doesn't exist
    - Configure bucket settings for file uploads

  2. Storage Policies
    - Allow authenticated users to upload files to their own folder
    - Allow users to read their own files
    - Allow admins to read all files
    - Allow users to delete their own files
    - Allow admins to delete any files

  3. Security
    - Files are organized by user ID folders for security
    - Users can only access files in their own folder (unless admin)
    - Proper RLS policies for both upload and access operations
*/

-- Create the file-uploads bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'file-uploads',
  'file-uploads',
  false,
  52428800, -- 50MB limit
  NULL -- Allow all mime types
)
ON CONFLICT (id) DO NOTHING;

-- Policy: Allow authenticated users to upload files to their own folder
CREATE POLICY "Users can upload files to own folder"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'file-uploads' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow users to read their own files
CREATE POLICY "Users can read own files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'file-uploads' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow admins to read all files
CREATE POLICY "Admins can read all files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'file-uploads'
  AND EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.role = 'admin'
  )
);

-- Policy: Allow users to delete their own files
CREATE POLICY "Users can delete own files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'file-uploads' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow admins to delete any files
CREATE POLICY "Admins can delete any files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'file-uploads'
  AND EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.role = 'admin'
  )
);

-- Policy: Allow users to update their own files (for metadata changes)
CREATE POLICY "Users can update own files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'file-uploads' 
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'file-uploads' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow admins to update any files
CREATE POLICY "Admins can update any files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'file-uploads'
  AND EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.role = 'admin'
  )
)
WITH CHECK (
  bucket_id = 'file-uploads'
  AND EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.role = 'admin'
  )
);