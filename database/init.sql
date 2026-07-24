-- EcoVision AI — PostgreSQL Database Schema
-- Run this to initialize the database

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";  -- For geospatial queries

-- ─── Seed Data ────────────────────────────────────────────────────────────────

-- Seed IoT Bins
INSERT INTO iot_bins (id, bin_code, location, latitude, longitude, zone, city, fill_level, waste_type, battery, is_online)
VALUES
  (uuid_generate_v4(), 'B-001', 'Connaught Place, Block A', 28.6315, 77.2167, 'Zone A', 'Delhi', 45.0, 'plastic',   87.0, true),
  (uuid_generate_v4(), 'B-002', 'Connaught Place, Block B', 28.6320, 77.2170, 'Zone A', 'Delhi', 78.0, 'organic',   92.0, true),
  (uuid_generate_v4(), 'B-003', 'Rohini Sector 14',         28.7041, 77.1025, 'Zone B', 'Delhi', 92.0, 'mixed',     45.0, true),
  (uuid_generate_v4(), 'B-004', 'Dwarka Sector 10',         28.5921, 77.0460, 'Zone C', 'Delhi', 23.0, 'ewaste',    78.0, true),
  (uuid_generate_v4(), 'B-005', 'Lajpat Nagar Market',      28.5677, 77.2433, 'Zone D', 'Delhi', 88.0, 'plastic',   23.0, true),
  (uuid_generate_v4(), 'B-006', 'Saket District Centre',    28.5244, 77.2066, 'Zone D', 'Delhi', 61.0, 'organic',   95.0, true)
ON CONFLICT DO NOTHING;

-- Seed Rewards
INSERT INTO rewards (id, title, description, points_cost, category, is_active, sponsor)
VALUES
  (uuid_generate_v4(), 'Amazon ₹100 Voucher',      'Shop on Amazon with this voucher',           500,  'voucher',     true, 'Amazon India'),
  (uuid_generate_v4(), 'EcoVision Certificate',    'Digital certificate of environmental impact', 200,  'certificate', true, 'EcoVision AI'),
  (uuid_generate_v4(), 'Plant a Tree',             'We plant a tree in your name',               300,  'impact',      true, 'Green Earth NGO'),
  (uuid_generate_v4(), 'Swiggy ₹50 Voucher',       'Food delivery discount',                     250,  'voucher',     true, 'Swiggy'),
  (uuid_generate_v4(), 'EcoVision Premium Badge',  'Exclusive digital badge for your profile',   100,  'badge',       true, 'EcoVision AI'),
  (uuid_generate_v4(), 'Recycling Kit',            'Home recycling starter kit',                 1000, 'product',     true, 'Recycle India')
ON CONFLICT DO NOTHING;

-- Seed NGOs
INSERT INTO ngos (id, name, description, city, state, category, is_verified, rating)
VALUES
  (uuid_generate_v4(), 'Green Earth Foundation',   'Promoting sustainable waste management across India', 'Delhi',     'Delhi',     'cleanup',   true, 4.8),
  (uuid_generate_v4(), 'Recycle India',            'E-waste collection and responsible recycling',       'Bangalore', 'Karnataka', 'recycling', true, 4.6),
  (uuid_generate_v4(), 'Clean Mumbai Initiative',  'Community-driven cleanup drives in Mumbai',          'Mumbai',    'Maharashtra', 'cleanup', true, 4.7),
  (uuid_generate_v4(), 'EcoWarriors Chennai',      'Environmental awareness and waste education',        'Chennai',   'Tamil Nadu', 'awareness', true, 4.5)
ON CONFLICT DO NOTHING;

-- Seed Challenges
INSERT INTO challenges (id, title, description, category, points, is_active)
VALUES
  (uuid_generate_v4(), 'Clean Street Hero',    'Report 5 garbage issues in your area this week',    'cleanup',   200, true),
  (uuid_generate_v4(), 'Plastic Free Zone',    'Report 3 plastic waste incidents',                  'recycling', 150, true),
  (uuid_generate_v4(), 'E-Waste Warrior',      'Identify and report e-waste dumping in your city',  'ewaste',    300, true),
  (uuid_generate_v4(), 'Green Ambassador',     'Share 3 eco-awareness posts on social feed',        'awareness', 100, true),
  (uuid_generate_v4(), 'Hazard Hunter',        'Report hazardous waste in your city',               'hazardous', 400, true),
  (uuid_generate_v4(), 'Before-After Champion','Upload before and after cleanup photos',            'cleanup',   250, true)
ON CONFLICT DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_complaints_user_id    ON complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status     ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_location   ON complaints(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON complaints(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_complaints_waste_type ON complaints(waste_type);
CREATE INDEX IF NOT EXISTS idx_users_eco_points      ON users(eco_points DESC);
CREATE INDEX IF NOT EXISTS idx_iot_bins_zone         ON iot_bins(zone);
CREATE INDEX IF NOT EXISTS idx_iot_bins_fill_level   ON iot_bins(fill_level DESC);
