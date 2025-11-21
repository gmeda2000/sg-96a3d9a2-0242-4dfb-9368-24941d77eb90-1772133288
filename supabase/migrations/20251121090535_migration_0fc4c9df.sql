ALTER TABLE public.production_logs ADD COLUMN IF NOT EXISTS temperature_c numeric;
ALTER TABLE public.production_logs ADD COLUMN IF NOT EXISTS efficiency numeric;
ALTER TABLE public.alert_configurations ADD COLUMN IF NOT EXISTS notification_email text;
ALTER TABLE public.alerts ADD COLUMN IF NOT EXISTS notes text;