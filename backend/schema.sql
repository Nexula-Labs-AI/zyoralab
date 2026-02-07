-- Create database
CREATE DATABASE zcode;

-- Connect to zcode
\c zcode;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    tier VARCHAR(50) DEFAULT 'free' CHECK (tier IN ('free', 'hobby', 'pro', 'business')),
    model_name VARCHAR(255) DEFAULT 'Zyora-DEV-32B',
    password_hash TEXT,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- API Keys table
CREATE TABLE api_keys (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    api_key VARCHAR(255) UNIQUE NOT NULL,
    key_name VARCHAR(255) DEFAULT 'Default Key',
    rate_limit INTEGER DEFAULT 50,
    requests_today INTEGER DEFAULT 0,
    last_reset DATE,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usage logs table
CREATE TABLE usage_logs (
    id BIGSERIAL PRIMARY KEY,
    api_key VARCHAR(255) REFERENCES api_keys(api_key) ON DELETE CASCADE,
    endpoint VARCHAR(100),
    tokens INTEGER,
    time_seconds FLOAT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_api_keys_api_key ON api_keys(api_key);
CREATE INDEX idx_usage_logs_date ON usage_logs(timestamp);
CREATE INDEX idx_users_email ON users(email);

-- Insert test admin user
INSERT INTO users (email, name, tier, password_hash, active) VALUES 
('info@zyoralabs.com', 'Zyora Admin', 'business', 
 '$2b$12$c6QqHTtx3gnmeix1ksHG.OLAaE8wxJy6WHNFNb/AjECn9lnqpsXHG', true);

-- Create test API key for existing user (if you have user_id=2)
INSERT INTO api_keys (user_id, api_key, key_name, rate_limit, active) VALUES 
(2, 'zyora_XgYHygoOn7YRDDalVTRZl-mA8mo74wTfnX53_J7TtUI', 'Default Key', 50, true),
(2, 'zyora_RbpJ4IDoNzyye9_0O7hr_R-23LSc8RYvzzuH1SIjzG0', 'zyora cloud', 50, true);
