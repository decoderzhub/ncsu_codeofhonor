/*
  # Fix Project Milestones System

  1. Ensure milestones are created for existing projects
  2. Fix milestone display and update functionality
  3. Add proper milestone management for admins
*/

-- First, let's make sure the create_default_milestones function works correctly
CREATE OR REPLACE FUNCTION create_default_milestones(project_id_param uuid)
RETURNS void AS $$
BEGIN
  -- Delete any existing milestones for this project first
  DELETE FROM project_milestones WHERE project_id = project_id_param;
  
  -- Insert default milestones based on the timeline
  INSERT INTO project_milestones (project_id, milestone_order, title, description, day_label, status) VALUES
    (project_id_param, 1, 'Project Intake', 'Fill out our simple questionnaire about your business, vision, and website needs.', 'Day 1', 'completed'),
    (project_id_param, 2, 'AI Design Generation', 'Our AI system creates the initial design concepts based on your requirements.', 'Day 2', 'pending'),
    (project_id_param, 3, 'Veteran Developer Review', 'Our veteran developers review the AI output and make necessary adjustments.', 'Day 3', 'pending'),
    (project_id_param, 4, 'Feedback & Revisions', 'You review the website and provide feedback for any needed changes.', 'Day 4-5', 'pending'),
    (project_id_param, 5, 'Launch & Training', 'Your website goes live, and we provide training on how to maintain it.', 'Day 7', 'pending'),
    (project_id_param, 6, 'Post-Launch Support', 'Ongoing support to ensure your website continues to meet your needs.', 'Ongoing', 'pending');
    
  -- Update the project's milestone counts
  UPDATE projects 
  SET 
    current_milestone = 1,
    total_milestones = 6,
    updated_at = now()
  WHERE id = project_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create milestones for all existing projects that don't have them
DO $$
DECLARE
    project_record RECORD;
BEGIN
    FOR project_record IN 
        SELECT p.id 
        FROM projects p 
        LEFT JOIN project_milestones pm ON p.id = pm.project_id 
        WHERE pm.project_id IS NULL
    LOOP
        PERFORM create_default_milestones(project_record.id);
    END LOOP;
END $$;

-- Update the progress calculation function to be more robust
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
  WHERE project_id = project_id_param AND status IN ('pending', 'in_progress');
  
  -- If all milestones are completed, set current to total + 1
  IF current_milestone_num IS NULL THEN
    current_milestone_num := total_count + 1;
  END IF;
  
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

-- Trigger the progress update for all existing projects
DO $$
DECLARE
    project_record RECORD;
BEGIN
    FOR project_record IN SELECT id FROM projects
    LOOP
        PERFORM update_project_progress(project_record.id);
    END LOOP;
END $$;