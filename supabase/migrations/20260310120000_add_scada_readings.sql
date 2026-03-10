-- Add last_seen_at to power_plants for "no data" alert tracking
ALTER TABLE power_plants
  ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ;

-- Create scada_readings table
CREATE TABLE IF NOT EXISTS scada_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id UUID REFERENCES power_plants(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  -- Energia
  kw_day FLOAT,
  kw_month FLOAT,
  kw_total FLOAT,
  p_attiva_kw FLOAT,
  p_reattiva_kva FLOAT,
  -- Elettrico trifase
  volt_f1 FLOAT,
  volt_f2 FLOAT,
  volt_f3 FLOAT,
  amp_f1 FLOAT,
  amp_f2 FLOAT,
  amp_f3 FLOAT,
  cosphi FLOAT,
  -- Idraulico
  livello_m FLOAT,
  setpoint_m FLOAT,
  pres_cond_m FLOAT,
  rpm FLOAT,
  -- Stati booleani
  servizio_automatico BOOLEAN,
  arresto_emergenza BOOLEAN,
  arresto_lento BOOLEAN,
  -- Raw OCR per debug
  raw_ocr JSONB,
  agent_version VARCHAR
);

-- Index per query veloci per impianto + tempo
CREATE INDEX IF NOT EXISTS scada_readings_plant_time
  ON scada_readings(plant_id, recorded_at DESC);

-- RLS
ALTER TABLE scada_readings ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS, but we need policies for authenticated users on the frontend
CREATE POLICY "Anyone can view scada readings"
  ON scada_readings FOR SELECT
  USING (true);

CREATE POLICY "Service role can insert scada readings"
  ON scada_readings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can update scada readings"
  ON scada_readings FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can delete scada readings"
  ON scada_readings FOR DELETE
  USING (true);
