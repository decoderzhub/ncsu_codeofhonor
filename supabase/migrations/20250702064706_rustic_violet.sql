/*
  # Project Milestones and Timeline System

  1. New Tables
    - `project_milestones` - Individual milestones for each project
    - Updates to `projects` table for milestone tracking

  2. Security
    - Enable RLS on project_milestones table
    - Add policies for users and admins

  3. Features
    - Predefined milestone templates
    - Progress tracking
    - Admin editing capabilities
    - Timeline visualization
*/

-- Create project_milestones table
CREATE TABLE IF NOT EXISTS project_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  milestone_order integer NOT NULL,
  title text NOT NULL,
  description text,
  day_label text, -- e.g., "Day 1", "Day 2-3", "Ongoing"
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
  start_date date,
  target_date date,
  completion_date date,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(project_id, milestone_order)
);

-- Add milestone tracking to projects table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'current_milestone'
  ) THEN
    ALTER TABLE projects ADD COLUMN current_milestone integer DEFAULT 1;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'total_milestones'
  ) THEN
    ALTER TABLE projects ADD COLUMN total_milestones integer DEFAULT 6;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE project_milestones ENABLE ROW LEVEL SECURITY;

-- Create policies for project_milestones
CREATE POLICY "Users can read own project milestones"
  ON project_milestones
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_milestones.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can read all project milestones"
  ON project_milestones
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert project milestones"
  ON project_milestones
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update project milestones"
  ON project_milestones
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS project_milestones_project_id_idx ON project_milestones(project_id);
CREATE INDEX IF NOT EXISTS project_milestones_order_idx ON project_milestones(project_id, milestone_order);

-- Function to create default milestones for a project
CREATE OR REPLACE FUNCTION create_default_milestones(project_id_param uuid)
RETURNS void AS $$
BEGIN
  -- Insert default milestones based on the image
  INSERT INTO project_milestones (project_id, milestone_order, title, description, day_label, status) VALUES
    (project_id_param, 1, 'Project Intake', 'Fill out our simple questionnaire about your business, vision, and website needs.', 'Day 1', 'completed'),
    (project_id_param, 2, 'AI Design Generation', 'Our AI system creates the initial design concepts based on your requirements.', 'Day 2', 'pending'),
    (project_id_param, 3, 'Veteran Developer Review', 'Our veteran developers review the AI output and make necessary adjustments.', 'Day 3', 'pending'),
    (project_id_param, 4, 'Feedback & Revisions', 'You review the website and provide feedback for any needed changes.', 'Day 4-5', 'pending'),
    (project_id_param, 5, 'Launch & Training', 'Your website goes live, and we provide training on how to maintain it.', 'Day 7', 'pending'),
    (project_id_param, 6, 'Post-Launch Support', 'Ongoing support to ensure your website continues to meet your needs.', 'Ongoing', 'pending');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update project progress based on milestones
CREATE OR REPLACE FUNCTION update_project_progress(project_id_param uuid)
RETURNS void AS $$
DECLARE
  completed_count integer;
  total_count integer;
  new_progress integer;
  current_milestone_num integer;
BEGIN
  -- Count completed milestones
  SELECT COUNT(*) INTO completed_count
  FROM project_milestones
  WHERE project_id = project_id_param AND status = 'completed';
  
  -- Count total milestones
  SELECT COUNT(*) INTO total_count
  FROM project_milestones
  WHERE project_id = project_id_param;
  
  -- Calculate progress percentage
  IF total_count > 0 THEN
    new_progress := ROUND((completed_count::decimal / total_count::decimal) * 100);
  ELSE
    new_progress := 0;
  END IF;
  
  -- Find current milestone (first non-completed milestone)
  SELECT COALESCE(MIN(milestone_order), total_count + 1) INTO current_milestone_num
  FROM project_milestones
  WHERE project_id = project_id_param AND status != 'completed';
  
  -- Update project
  UPDATE projects
  SET 
    progress_percentage = new_progress,
    current_milestone = current_milestone_num,
    total_milestones = total_count,
    updated_at = now()
  WHERE id = project_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically update project progress when milestones change
CREATE OR REPLACE FUNCTION trigger_update_project_progress()
RETURNS trigger AS $$
BEGIN
  PERFORM update_project_progress(COALESCE(NEW.project_id, OLD.project_id));
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_project_progress_trigger
  AFTER INSERT OR UPDATE OR DELETE ON project_milestones
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_project_progress();