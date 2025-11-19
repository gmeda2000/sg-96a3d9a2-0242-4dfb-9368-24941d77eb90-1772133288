
-- Supabase Database Setup for Ygreen.tech
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Power Plants Table
CREATE TABLE IF NOT EXISTS power_plants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  capacity_mw DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('online', 'offline', 'maintenance')),
  current_production_mw DECIMAL(10, 2) NOT NULL DEFAULT 0,
  efficiency_percent DECIMAL(5, 2) NOT NULL DEFAULT 0,
  uptime_percent DECIMAL(5, 2) NOT NULL DEFAULT 0,
  total_energy_gwh DECIMAL(15, 3) NOT NULL DEFAULT 0,
  last_maintenance TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Production Logs Table
CREATE TABLE IF NOT EXISTS production_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plant_id UUID REFERENCES power_plants(id) ON DELETE CASCADE,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  production_mw DECIMAL(10, 2) NOT NULL,
  efficiency_percent DECIMAL(5, 2) NOT NULL,
  water_flow_m3s DECIMAL(10, 2) NOT NULL,
  temperature_celsius DECIMAL(5, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plant_id UUID REFERENCES power_plants(id) ON DELETE CASCADE,
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  message TEXT NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_production_logs_plant_id ON production_logs(plant_id);
CREATE INDEX IF NOT EXISTS idx_production_logs_timestamp ON production_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_plant_id ON alerts(plant_id);
CREATE INDEX IF NOT EXISTS idx_alerts_resolved ON alerts(resolved);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for power_plants
DROP TRIGGER IF EXISTS update_power_plants_updated_at ON power_plants;
CREATE TRIGGER update_power_plants_updated_at
  BEFORE UPDATE ON power_plants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for Ygreen.tech centrales
INSERT INTO power_plants (name, location, capacity_mw, status, current_production_mw, efficiency_percent, uptime_percent, total_energy_gwh, last_maintenance) VALUES
  ('Centrale Idroelettrica Robassomero 1', 'Robassomero, Torino', 1.5, 'online', 1.35, 98.5, 99.9, 120.5, '2025-10-15 10:00:00+00'),
  ('Centrale Idroelettrica Robassomero 2', 'Robassomero, Torino', 1.8, 'online', 1.62, 98.9, 99.8, 125.2, '2025-09-20 14:00:00+00')
ON CONFLICT DO NOTHING;

-- Enable Row Level Security (RLS)
ALTER TABLE power_plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users (admins)
CREATE POLICY "Allow authenticated users to read power_plants"
  ON power_plants FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to update power_plants"
  ON power_plants FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to read production_logs"
  ON production_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert production_logs"
  ON production_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to read alerts"
  ON alerts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to update alerts"
  ON alerts FOR UPDATE
  TO authenticated
  USING (true);

-- Create policies for anonymous users (public website)
CREATE POLICY "Allow public to read power_plants basic info"
  ON power_plants FOR SELECT
  TO anon
  USING (true);

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
