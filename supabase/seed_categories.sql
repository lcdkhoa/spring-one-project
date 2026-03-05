-- Seed categories
INSERT INTO categories (code, name, created_by, updated_by) VALUES 
('diy', 'DIY', 'ad880837-2cba-44bc-b17b-b849c78dffb4', 'ad880837-2cba-44bc-b17b-b849c78dffb4'),
('hoc-cu', 'Học cụ', 'ad880837-2cba-44bc-b17b-b849c78dffb4', 'ad880837-2cba-44bc-b17b-b849c78dffb4'),
('in-3d', 'In 3D', 'ad880837-2cba-44bc-b17b-b849c78dffb4', 'ad880837-2cba-44bc-b17b-b849c78dffb4'),
('mo-hinh-stem', 'Mô hình STEM', 'ad880837-2cba-44bc-b17b-b849c78dffb4', 'ad880837-2cba-44bc-b17b-b849c78dffb4'),
('robot', 'ROBOT', 'ad880837-2cba-44bc-b17b-b849c78dffb4', 'ad880837-2cba-44bc-b17b-b849c78dffb4'),
('stem-kits', 'STEM Kits', 'ad880837-2cba-44bc-b17b-b849c78dffb4', 'ad880837-2cba-44bc-b17b-b849c78dffb4')
ON CONFLICT (code) DO NOTHING;
