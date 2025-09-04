/*
  # Create Statement of Work tables

  1. New Tables
    - `statements_of_work`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `document_type` (text, 'sow' or 'change_order')
      - `title` (text)
      - `content` (text, the generated SOW content)
      - `status` (text, draft/sent/approved/rejected)
      - `version` (integer)
      - `parent_sow_id` (uuid, for change orders)
      - `meeting_notes` (text, optional)
      - `additional_context` (text, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `statements_of_work` table
    - Add policies for admin access only
*/

-- Create statements_of_work table
CREATE TABLE IF NOT EXISTS statements_of_work (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('sow', 'change_order')),
  title text NOT NULL,
  content text NOT NULL,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'approved', 'rejected')),
  version integer DEFAULT 1,
  parent_sow_id uuid REFERENCES statements_of_work(id) ON DELETE SET NULL,
  meeting_notes text,
  additional_context text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE statements_of_work ENABLE ROW LEVEL SECURITY;

-- Create policies - Admin only access
CREATE POLICY "Admins can read all SOWs"
  ON statements_of_work
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert SOWs"
  ON statements_of_work
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update SOWs"
  ON statements_of_work
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete SOWs"
  ON statements_of_work
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS statements_of_work_project_id_idx ON statements_of_work(project_id);
CREATE INDEX IF NOT EXISTS statements_of_work_document_type_idx ON statements_of_work(document_type);
CREATE INDEX IF NOT EXISTS statements_of_work_status_idx ON statements_of_work(status);
CREATE INDEX IF NOT EXISTS statements_of_work_parent_sow_id_idx ON statements_of_work(parent_sow_id);