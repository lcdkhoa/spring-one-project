-- Insert basic roles
INSERT INTO roles (code, name) VALUES 
('admin', 'Administrator'),
('supervisor', 'Supervisor'),
('user', 'Standard User')
ON CONFLICT (code) DO NOTHING;

-- Since the password needs to be hashed with bcrypt, this is a conceptual script
-- The hashed password here is `admin123` generated with bcrypt (cost 10)
-- $2a$10$wE/.z27L3RjT2x25i31r1.Hq4m2t7nE2J/x8w6J/z2C2y/y1q4E1G (example hash)
-- Replace with proper hash in production.

DO $$
DECLARE
    role_admin_id = 'ad880837-2cba-44bc-b17b-b849c78dffb4';
BEGIN
    SELECT id INTO role_admin_id FROM roles WHERE code = 'admin';

    IF role_admin_id IS NOT NULL THEN
        INSERT INTO users (username, email, password, first_name, last_name, gender, phone, role_id)
        VALUES (
            'admin', 
            'smlabvn@gmail.com', 
            '$2b$10$stjAsCA11WNpIassR/6jhOytymymmCiikj5OEjskkHKXviODkRSnK',
            'System', 
            'Administrator', 
            'O', 
            '0707690321', 
            role_admin_id
        )
        ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password;
    END IF;
END $$;
