-- PostgreSQL-compatible schema for Verda AI Gardening App
-- (Also mirrored automatically in local SQLite for zero-config development)

CREATE TABLE IF NOT EXISTS garden_state (
  section TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS plant_diagnoses (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  plant_name TEXT NOT NULL,
  image_label TEXT NOT NULL,
  symptoms_json TEXT NOT NULL,
  notes TEXT NOT NULL,
  likely_condition TEXT NOT NULL,
  confidence_pct INTEGER NOT NULL,
  confidence_band TEXT NOT NULL,
  differentials_json TEXT NOT NULL,
  immediate_steps_json TEXT NOT NULL,
  prevention_tips_json TEXT NOT NULL,
  image_color_signal TEXT,
  analysis_mode TEXT NOT NULL DEFAULT 'simulated-python'
);

CREATE TABLE IF NOT EXISTS smart_device_events (
  id SERIAL PRIMARY KEY,
  zone_id TEXT NOT NULL,
  action TEXT NOT NULL,
  moisture_pct INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
