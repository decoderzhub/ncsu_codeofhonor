/*
  # Fix Admin Role System - Use Database Roles Instead of Hardcoded Email

  1. Changes
    - Create helper function in public schema to check admin role
    - Update all RLS policies to use role-based access instead of hardcoded email
    - Remove dependency on specific email addresses for admin access

  2. Security
    - Uses SECURITY DEFINER function to safely check roles
    - Maintains proper access control while being database-driven
    - Scales to support multiple admins
*/

-- Create a helper function to check if current user is admin
-- This function uses SECURITY DEFINER to bypass RLS when checking roles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  );
$$;

-- Drop existing policies that use hardcoded email
DROP POLICY IF EXISTS "Admin can read all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admin can update all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admin can insert profiles" ON user_profiles;

-- Recreate user_profiles policies using role-based access
CREATE POLICY "Admin can read all profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id OR 
    public.is_admin()
  );

CREATE POLICY "Admin can update all profiles"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = id OR 
    public.is_admin()
  );

CREATE POLICY "Admin can insert profiles"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id OR 
    public.is_admin()
  );

-- Update intake_forms policies
DROP POLICY IF EXISTS "Admins can read all intake forms" ON intake_forms;
DROP POLICY IF EXISTS "Admins can update intake forms" ON intake_forms;

CREATE POLICY "Admins can read all intake forms"
  ON intake_forms
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can update intake forms"
  ON intake_forms
  FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Update projects policies
DROP POLICY IF EXISTS "Admins can read all projects" ON projects;
DROP POLICY IF EXISTS "Admins can insert projects" ON projects;
DROP POLICY IF EXISTS "Admins can update projects" ON projects;

CREATE POLICY "Admins can read all projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR 
    public.is_admin()
  );

CREATE POLICY "Admins can insert projects"
  ON projects
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update projects"
  ON projects
  FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Update secure_keys policies
DROP POLICY IF EXISTS "Admins can read all secure keys" ON secure_keys;
DROP POLICY IF EXISTS "Admins can insert secure keys" ON secure_keys;
DROP POLICY IF EXISTS "Admins can update all secure keys" ON secure_keys;

CREATE POLICY "Admins can read all secure keys"
  ON secure_keys
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR 
    public.is_admin()
  );

CREATE POLICY "Admins can insert secure keys"
  ON secure_keys
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR 
    public.is_admin()
  );

CREATE POLICY "Admins can update all secure keys"
  ON secure_keys
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid() OR 
    public.is_admin()
  );

-- Update files policies
DROP POLICY IF EXISTS "Admins can read all files" ON files;
DROP POLICY IF EXISTS "Admins can insert any files" ON files;
DROP POLICY IF EXISTS "Admins can delete any files" ON files;

CREATE POLICY "Admins can read all files"
  ON files
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR 
    public.is_admin()
  );

CREATE POLICY "Admins can insert any files"
  ON files
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR 
    public.is_admin()
  );

CREATE POLICY "Admins can delete any files"
  ON files
  FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid() OR 
    public.is_admin()
  );

-- Update bookings policies
DROP POLICY IF EXISTS "Admins can read all bookings" ON bookings;
DROP POLICY IF EXISTS "Admins can insert bookings" ON bookings;
DROP POLICY IF EXISTS "Admins can update bookings" ON bookings;

CREATE POLICY "Admins can read all bookings"
  ON bookings
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR 
    public.is_admin()
  );

CREATE POLICY "Admins can insert bookings"
  ON bookings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR 
    public.is_admin()
  );

CREATE POLICY "Admins can update bookings"
  ON bookings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Update project_milestones policies
DROP POLICY IF EXISTS "Admins can read all project milestones" ON project_milestones;
DROP POLICY IF EXISTS "Admins can insert project milestones" ON project_milestones;
DROP POLICY IF EXISTS "Admins can update project milestones" ON project_milestones;

CREATE POLICY "Admins can read all project milestones"
  ON project_milestones
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_milestones.project_id
      AND projects.user_id = auth.uid()
    ) OR 
    public.is_admin()
  );

CREATE POLICY "Admins can insert project milestones"
  ON project_milestones
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update project milestones"
  ON project_milestones
  FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Update statements_of_work policies
DROP POLICY IF EXISTS "Admins can read all SOWs" ON statements_of_work;
DROP POLICY IF EXISTS "Admins can insert SOWs" ON statements_of_work;
DROP POLICY IF EXISTS "Admins can update SOWs" ON statements_of_work;
DROP POLICY IF EXISTS "Admins can delete SOWs" ON statements_of_work;

CREATE POLICY "Admins can read all SOWs"
  ON statements_of_work
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can insert SOWs"
  ON statements_of_work
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update SOWs"
  ON statements_of_work
  FOR UPDATE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can delete SOWs"
  ON statements_of_work
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Update storage policies to use role-based access
DROP POLICY IF EXISTS "Admins can read all files" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete any files" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update any files" ON storage.objects;

CREATE POLICY "Admins can read all files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'file-uploads'
  AND public.is_admin()
);

CREATE POLICY "Admins can delete any files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'file-uploads'
  AND public.is_admin()
);

CREATE POLICY "Admins can update any files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'file-uploads'
  AND public.is_admin()
)
WITH CHECK (
  bucket_id = 'file-uploads'
  AND public.is_admin()
);