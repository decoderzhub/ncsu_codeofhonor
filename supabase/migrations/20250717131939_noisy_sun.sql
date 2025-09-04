/*
  # Add milestone_id column to files table

  1. Changes
    - Add `milestone_id` column to `files` table as UUID type
    - Make it nullable since not all files are associated with milestones
    - Add foreign key constraint to reference `project_milestones.id`
    - Add index for better query performance

  2. Security
    - No RLS changes needed as existing policies will handle the new column
*/

-- Add milestone_id column to files table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'files' AND column_name = 'milestone_id'
  ) THEN
    ALTER TABLE files ADD COLUMN milestone_id uuid;
  END IF;
END $$;

-- Add foreign key constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'files_milestone_id_fkey'
  ) THEN
    ALTER TABLE files 
    ADD CONSTRAINT files_milestone_id_fkey 
    FOREIGN KEY (milestone_id) REFERENCES project_milestones(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add index for better query performance
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'files_milestone_id_idx'
  ) THEN
    CREATE INDEX files_milestone_id_idx ON files(milestone_id);
  END IF;
END $$;