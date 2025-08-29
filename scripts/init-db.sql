-- StitchFlow Database Initialization Script

-- Create database extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create embroidery_projects table
CREATE TABLE IF NOT EXISTS embroidery_projects (
    id SERIAL PRIMARY KEY,
    uuid VARCHAR(255) NOT NULL UNIQUE DEFAULT uuid_generate_v4(),
    user_id VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    settings JSONB,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    current_stage VARCHAR(100),
    analysis_results JSONB,
    results JSONB,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processing_started_at TIMESTAMP,
    processing_completed_at TIMESTAMP
);

-- Create processing_logs table
CREATE TABLE IF NOT EXISTS processing_logs (
    id SERIAL PRIMARY KEY,
    project_uuid VARCHAR(255) NOT NULL,
    stage VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    processing_time INTEGER DEFAULT 0,
    memory_usage INTEGER DEFAULT 0,
    details JSONB,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create fabric_presets table
CREATE TABLE IF NOT EXISTS fabric_presets (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    density INTEGER NOT NULL,
    underlay_density INTEGER NOT NULL,
    pull_compensation INTEGER NOT NULL,
    stabilizer_required TEXT NOT NULL,
    max_stitch_length INTEGER NOT NULL,
    min_stitch_length INTEGER NOT NULL,
    thread_tension INTEGER NOT NULL,
    recommended_threads JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default fabric presets
INSERT INTO fabric_presets (name, type, density, underlay_density, pull_compensation, stabilizer_required, max_stitch_length, min_stitch_length, thread_tension, recommended_threads) VALUES
('Cotton', 'natural', 400, 200, 5, 'false', 120, 10, 35, '["cotton", "rayon", "polyester"]'),
('Denim', 'natural', 350, 250, 8, 'true', 100, 12, 40, '["polyester", "cotton"]'),
('Silk', 'natural', 500, 150, 3, 'true', 80, 8, 25, '["silk", "rayon"]'),
('Knit', 'stretch', 300, 300, 12, 'true', 60, 15, 28, '["polyester", "woolly_nylon"]'),
('Leather', 'heavy', 250, 100, 15, 'false', 150, 20, 50, '["polyester", "upholstery_thread"]'),
('Polyester', 'synthetic', 450, 180, 4, 'false', 110, 9, 32, '["polyester", "rayon"]'),
('Linen', 'natural', 380, 190, 6, 'true', 100, 11, 38, '["cotton", "linen"]'),
('Fleece', 'pile', 280, 280, 10, 'true', 70, 18, 30, '["polyester", "rayon"]')
ON CONFLICT (name) DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_embroidery_projects_uuid ON embroidery_projects(uuid);
CREATE INDEX IF NOT EXISTS idx_embroidery_projects_user_id ON embroidery_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_embroidery_projects_status ON embroidery_projects(status);
CREATE INDEX IF NOT EXISTS idx_processing_logs_project_uuid ON processing_logs(project_uuid);
CREATE INDEX IF NOT EXISTS idx_processing_logs_stage ON processing_logs(stage);
CREATE INDEX IF NOT EXISTS idx_fabric_presets_type ON fabric_presets(type);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for embroidery_projects
DROP TRIGGER IF EXISTS update_embroidery_projects_updated_at ON embroidery_projects;
CREATE TRIGGER update_embroidery_projects_updated_at 
    BEFORE UPDATE ON embroidery_projects 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();