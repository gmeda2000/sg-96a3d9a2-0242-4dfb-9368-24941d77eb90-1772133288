-- Add role column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user';

-- Add constraint to ensure valid roles
ALTER TABLE profiles
ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('user', 'superadmin'));

-- Create user_plants junction table to link users to power plants
CREATE TABLE IF NOT EXISTS user_plants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plant_id UUID NOT NULL REFERENCES power_plants(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, plant_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_user_plants_user ON user_plants(user_id);
CREATE INDEX IF NOT EXISTS idx_user_plants_plant ON user_plants(plant_id);

-- Enable RLS on user_plants
ALTER TABLE user_plants ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_plants
CREATE POLICY "Users can view their own plant assignments"
  ON user_plants FOR SELECT
  USING (
    auth.uid() = user_id 
    OR EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'superadmin'
    )
  );

CREATE POLICY "Superadmins can manage all plant assignments"
  ON user_plants FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'superadmin'
    )
  );

-- Set giovanni.meda@gmail.com as superadmin
UPDATE profiles
SET role = 'superadmin'
WHERE email = 'giovanni.meda@gmail.com';