-- =============================================================================
-- FSM Database Schema — TZW LTD Fire Extinguisher Management System
-- Applied by: npm run db:migrate (reads this file via migrate.js)
-- Tables: users, fire_extinguishers, inspections, maintenance_logs,
--         notifications, activity_logs
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'inspector', 'user')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  otp_code VARCHAR(10),
  otp_expires_at TIMESTAMPTZ,
  reset_token VARCHAR(255),
  reset_token_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE TABLE IF NOT EXISTS fire_extinguishers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  serial_number VARCHAR(100) NOT NULL UNIQUE,
  location VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('Water', 'CO2', 'Foam', 'Dry Chemical')),
  size VARCHAR(20) NOT NULL CHECK (size IN ('1.5 lb', '5 lb', '9 lb', '12 lb')),
  installation_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Pending Inspection', 'Under Maintenance', 'Expired', 'Decommissioned')),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_extinguishers_serial ON fire_extinguishers(serial_number);
CREATE INDEX IF NOT EXISTS idx_extinguishers_status ON fire_extinguishers(status);
CREATE INDEX IF NOT EXISTS idx_extinguishers_expiry ON fire_extinguishers(expiry_date);

CREATE TABLE IF NOT EXISTS inspections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  extinguisher_id UUID NOT NULL REFERENCES fire_extinguishers(id) ON DELETE CASCADE,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Completed', 'Overdue', 'Cancelled')),
  result_notes TEXT,
  completed_at TIMESTAMPTZ,
  scheduled_by UUID REFERENCES users(id) ON DELETE SET NULL,
  inspector_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inspections_extinguisher ON inspections(extinguisher_id);
CREATE INDEX IF NOT EXISTS idx_inspections_status ON inspections(status);
CREATE INDEX IF NOT EXISTS idx_inspections_date ON inspections(scheduled_date);

CREATE TABLE IF NOT EXISTS maintenance_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  extinguisher_id UUID NOT NULL REFERENCES fire_extinguishers(id) ON DELETE CASCADE,
  action_taken VARCHAR(255) NOT NULL,
  maintenance_date DATE NOT NULL,
  issues_identified TEXT,
  notes TEXT,
  inspector_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_maintenance_extinguisher ON maintenance_logs(extinguisher_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_date ON maintenance_logs(maintenance_date);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'info',
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  user_name VARCHAR(200) NOT NULL DEFAULT 'System',
  user_role VARCHAR(20) NOT NULL DEFAULT 'system',
  action VARCHAR(50) NOT NULL,
  category VARCHAR(30) NOT NULL,
  message TEXT NOT NULL,
  target_type VARCHAR(50),
  target_id VARCHAR(100),
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_category ON activity_logs(category);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
