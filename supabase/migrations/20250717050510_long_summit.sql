/*
  # Add DELETE policy for project milestones

  1. Security
    - Add DELETE policy for admins to delete project milestones
    - Uses existing is_admin() function to check admin role
    - Applied to authenticated users only

  2. Changes
    - CREATE POLICY for DELETE operations on project_milestones table
    - Allows admins to delete any project milestone
*/

-- Add DELETE policy for admins to manage project milestones
CREATE POLICY "Admins can delete project milestones"
ON project_milestones
FOR DELETE
TO authenticated
USING (is_admin());