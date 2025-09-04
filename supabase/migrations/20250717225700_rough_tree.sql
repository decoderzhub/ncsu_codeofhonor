/*
  # Auto-create user profiles on signup

  1. New Function
    - `handle_new_user()` - Creates user profile when auth user is created
  
  2. New Trigger
    - Automatically creates user_profiles record when auth.users record is inserted
    
  3. Security
    - Uses security definer to bypass RLS for profile creation
*/

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.user_profiles (
    id,
    email,
    first_name,
    last_name,
    role,
    status,
    email_verified,
    product_type,
    revisions_left,
    payment_status
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', NEW.raw_user_meta_data->>'firstName', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', NEW.raw_user_meta_data->>'lastName', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
    'active',
    CASE WHEN NEW.email_confirmed_at IS NOT NULL THEN true ELSE false END,
    'basic',
    0,
    'unpaid'
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger on auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();