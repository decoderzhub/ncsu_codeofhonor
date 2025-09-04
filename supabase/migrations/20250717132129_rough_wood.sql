/*
  # Add milestone columns to files table

  1. New Columns
    - `milestone_id` (uuid, foreign key to project_milestones)
    - `display_order` (integer, for ordering photos)
  2. Indexes
    - Add index on milestone_id for faster queries
  3. Foreign Keys
    - Add foreign key constraint to project_milestones
*/

-- Add milestone_id column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'files' AND column_name = 'milestone_id'
  ) THEN
    ALTER TABLE files ADD COLUMN milestone_id uuid REFERENCES project_milestones(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add display_order column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'files' AND column_name = 'display_order'
  ) THEN
    ALTER TABLE files ADD COLUMN display_order integer DEFAULT 0;
  END IF;
END $$;

-- Create index on milestone_id if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE tablename = 'files' AND indexname = 'files_milestone_id_idx'
  ) THEN
    CREATE INDEX files_milestone_id_idx ON files(milestone_id);
  END IF;
END $$;