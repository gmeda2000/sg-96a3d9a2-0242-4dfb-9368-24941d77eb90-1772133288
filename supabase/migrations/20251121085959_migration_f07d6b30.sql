-- Create power_plants table
CREATE TABLE IF NOT EXISTS power_plants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  capacity_mw NUMERIC(10, 2) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('hydro', 'solar', 'wind', 'other')),
  status TEXT NOT NULL DEFAULT 'operational' CHECK (status IN ('operational', 'maintenance', 'offline')),
  commissioned_date DATE,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create production_logs table
CREATE TABLE IF NOT EXISTS production_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id UUID NOT NULL REFERENCES power_plants(id) ON DELETE CASCADE,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  power_output_mw NUMERIC(10, 3) NOT NULL,
  energy_production_kwh NUMERIC(12, 2),
  efficiency_percent NUMERIC(5, 2),
  water_flow_m3s NUMERIC(10, 2),
  reservoir_level_percent NUMERIC(5, 2),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create alert_configurations table
CREATE TABLE IF NOT EXISTS alert_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id UUID REFERENCES power_plants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  metric TEXT NOT NULL CHECK (metric IN ('power_output', 'efficiency', 'water_flow', 'reservoir_level', 'custom')),
  threshold_value NUMERIC(10, 2) NOT NULL,
  threshold_operator TEXT NOT NULL CHECK (threshold_operator IN ('greater_than', 'less_than', 'equals')),
  severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id UUID NOT NULL REFERENCES power_plants(id) ON DELETE CASCADE,
  configuration_id UUID REFERENCES alert_configurations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  metric_value NUMERIC(10, 2),
  resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by UUID REFERENCES profiles(id),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE power_plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for power_plants
CREATE POLICY "Anyone can view power plants" ON power_plants FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert power plants" ON power_plants FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update power plants" ON power_plants FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can delete power plants" ON power_plants FOR DELETE USING (auth.uid() IS NOT NULL);

-- Create RLS policies for production_logs
CREATE POLICY "Anyone can view production logs" ON production_logs FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert production logs" ON production_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update production logs" ON production_logs FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can delete production logs" ON production_logs FOR DELETE USING (auth.uid() IS NOT NULL);

-- Create RLS policies for alert_configurations
CREATE POLICY "Anyone can view alert configurations" ON alert_configurations FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert alert configurations" ON alert_configurations FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update alert configurations" ON alert_configurations FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can delete alert configurations" ON alert_configurations FOR DELETE USING (auth.uid() IS NOT NULL);

-- Create RLS policies for alerts
CREATE POLICY "Anyone can view alerts" ON alerts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert alerts" ON alerts FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update alerts" ON alerts FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can delete alerts" ON alerts FOR DELETE USING (auth.uid() IS NOT NULL);

-- Create indexes for better query performance
CREATE INDEX idx_production_logs_plant_timestamp ON production_logs(plant_id, timestamp DESC);
CREATE INDEX idx_alerts_plant_resolved ON alerts(plant_id, resolved, timestamp DESC);
CREATE INDEX idx_alert_configurations_plant ON alert_configurations(plant_id, is_active);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_power_plants_updated_at BEFORE UPDATE ON power_plants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_alert_configurations_updated_at BEFORE UPDATE ON alert_configurations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();