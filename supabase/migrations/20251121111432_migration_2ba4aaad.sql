-- Add plant_id column to api_keys table
ALTER TABLE api_keys 
ADD COLUMN IF NOT EXISTS plant_id UUID REFERENCES power_plants(id) ON DELETE CASCADE;

-- Create unique constraint: one active API key per plant
CREATE UNIQUE INDEX IF NOT EXISTS idx_api_keys_unique_active_plant 
ON api_keys (plant_id) 
WHERE is_active = true;

-- Add comment
COMMENT ON COLUMN api_keys.plant_id IS 'Each plant can have only one active API key at a time';