/*
  # Add free_plan to payment status constraint

  1. Changes
    - Update user_profiles_payment_status_check constraint to include 'free_plan'
    - This allows users to be assigned a free plan payment status

  2. Security
    - No changes to RLS policies needed
    - Maintains existing access controls
*/

-- Drop the existing constraint
ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS user_profiles_payment_status_check;

-- Add the new constraint with 'free_plan' included
ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_payment_status_check 
CHECK (payment_status = ANY (ARRAY['unpaid'::text, 'basic_launch'::text, 'business_builder'::text, 'mission_critical'::text, 'cancelled'::text, 'free_plan'::text]));