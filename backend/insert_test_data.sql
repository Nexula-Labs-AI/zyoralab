-- Add test user (ID=2 to match your GPU data)
INSERT INTO users (id, email, name, tier, model_name, active) VALUES 
(2, 'info@zyoralabs.com', 'Zyora Cloud', 'free', 'Zyora-DEV-32B', true)
ON CONFLICT (id) DO NOTHING;

-- Add your API keys
INSERT INTO api_keys (user_id, api_key, key_name, rate_limit, active, requests_today, last_reset) VALUES 
(2, 'zyora_XgYHygoOn7YRDDalVTRZl-mA8mo74wTfnX53_J7TtUI', 'Default Key', 50, true, 0, '2026-02-07')
ON CONFLICT (api_key) DO NOTHING;

INSERT INTO api_keys (user_id, api_key, key_name, rate_limit, active, requests_today, last_reset) VALUES 
(2, 'zyora_RbpJ4IDoNzyye9_0O7hr_R-23LSc8RYvzzuH1SIjzG0', 'zyora cloud', 50, true, 0, '2026-02-07')
ON CONFLICT (api_key) DO NOTHING;

-- Verify
SELECT u.email, k.api_key, k.active, k.requests_today FROM users u 
JOIN api_keys k ON u.id = k.user_id WHERE u.id = 2;
