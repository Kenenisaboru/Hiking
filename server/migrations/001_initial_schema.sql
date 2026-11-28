-- ====================================================================
-- Hiking & Campfire Night: PostgreSQL Initial Schema
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Helper trigger for automatic updated_at timestamp updates
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Admins Table
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(150) NOT NULL DEFAULT 'Lead Organizer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_admins
BEFORE UPDATE ON admins
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 2. Settings Table (Payment accounts stored as JSONB)
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  amount_per_student NUMERIC(10, 2) NOT NULL DEFAULT 1500.00,
  currency VARCHAR(10) NOT NULL DEFAULT 'ETB',
  deadline_date VARCHAR(255) NOT NULL DEFAULT '01/04/2019 E.C. (Tahsas 1, 2019) — 10 Dec 2026',
  destination VARCHAR(100) NOT NULL DEFAULT 'Harar',
  event_date VARCHAR(255) NOT NULL DEFAULT '03/04/2019 E.C. (Tahsas 3, 2019) — 12 Dec 2026',
  accounts JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_settings
BEFORE UPDATE ON settings
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 3. Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  method VARCHAR(80) NOT NULL DEFAULT 'Telebirr',
  reference_number VARCHAR(100) NOT NULL UNIQUE,
  device_id VARCHAR(100) NOT NULL,
  screenshot_url TEXT DEFAULT NULL,
  screenshot_public_id VARCHAR(255) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  organizer_note TEXT DEFAULT '',
  reviewed_by UUID REFERENCES admins(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_phone ON payments(phone);
CREATE INDEX IF NOT EXISTS idx_payments_device_id ON payments(device_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at DESC);

CREATE TRIGGER set_timestamp_payments
BEFORE UPDATE ON payments
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 4. RSVPs Table
CREATE TABLE IF NOT EXISTS rsvps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(150) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('going', 'maybe', 'cant')),
  guests INT NOT NULL DEFAULT 0 CHECK (guests >= 0 AND guests <= 10),
  note TEXT DEFAULT '',
  device_id VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rsvps_status ON rsvps(status);

CREATE TRIGGER set_timestamp_rsvps
BEFORE UPDATE ON rsvps
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 5. Polls & Poll Options Tables
CREATE TABLE IF NOT EXISTS polls (
  id VARCHAR(80) PRIMARY KEY,
  question TEXT NOT NULL,
  question_am TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS poll_options (
  id VARCHAR(80) NOT NULL,
  poll_id VARCHAR(80) NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  label_am TEXT DEFAULT '',
  votes INT NOT NULL DEFAULT 0 CHECK (votes >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id, poll_id)
);

CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  poll_id VARCHAR(80) NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  device_id VARCHAR(100) NOT NULL,
  option_id VARCHAR(80) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_vote_poll_device UNIQUE (poll_id, device_id)
);

CREATE INDEX IF NOT EXISTS idx_votes_device ON votes(device_id);

-- 6. Photos Table (Cloudinary storage)
CREATE TABLE IF NOT EXISTS photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  image_url TEXT NOT NULL,
  public_id VARCHAR(255) NOT NULL,
  caption TEXT DEFAULT '',
  device_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos(created_at DESC);
