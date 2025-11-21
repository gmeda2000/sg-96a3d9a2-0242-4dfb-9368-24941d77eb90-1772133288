-- Add api_password column to api_keys table (storing hashed password)
ALTER TABLE api_keys 
ADD COLUMN IF NOT EXISTS api_password TEXT;

-- Add comment explaining the password field
COMMENT ON COLUMN api_keys.api_password IS 'Hashed API password for two-factor authentication (never store plain text)';