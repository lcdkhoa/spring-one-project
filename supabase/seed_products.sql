-- Seed data for project_spring_one
-- This script assumes categories are already seeded via seed_categories.sql

-- Products for DIY
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active)
VALUES
    ('DIY-001', 'diy-solar-oven', 'DIY Solar Oven Kit', 'EcoBuild', 250000, 50, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-002', 'diy-hydra-claw', 'DIY Hydraulic Claw', 'MakerSpace', 180000, 40, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-003', 'diy-wind-turbine', 'DIY Wind Turbine Kit', 'GreenEnergy', 320000, 30, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-004', 'diy-kaleidoscope', 'DIY Kaleidoscope Set', 'ArtScience', 120000, 100, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-005', 'diy-terrarium', 'DIY Desktop Terrarium', 'BioKit', 210000, 25, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-006', 'diy-slime-lab', 'Ultimate Slime Laboratory', 'ChemFun', 150000, 60, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-007', 'diy-bird-house', 'Wooden Bird House DIY', 'NatureCraft', 95000, 80, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-008', 'diy-mag-lev', 'Magnetic Levitation DIY Kit', 'PhysiToy', 280000, 15, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-009', 'diy-lemon-battery', 'Lemon Battery Science Kit', 'EnerG', 75000, 120, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true),
    ('DIY-010', 'diy-periscope', 'Cardboard Periscope Kit', 'SpyGear', 85000, 45, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true)
ON CONFLICT (sku) DO NOTHING;

-- Products for Học cụ
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active)
VALUES
    ('HC-001', 'period-table', 'Periodic Table Poster (Large)', 'EduPrint', 45000, 200, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-002', 'skeleton-model', 'Anatomy Skeleton Model 45cm', 'MedLearn', 450000, 10, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-003', 'microscope-set', 'Student Biological Microscope', 'OptiView', 1200000, 5, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-004', 'solar-mobile', 'Solar System Rotating Mobile', 'AstroToy', 350000, 15, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-005', 'abacus-sbn', 'Soroban Abacus (Wooden)', 'MathMaster', 110000, 50, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-006', 'geom-set', 'Advanced Geometry Drawing Set', 'Deli', 85000, 150, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-007', 'mag-glass', 'Handheld Magnifying Glass 10x', 'OptiView', 35000, 100, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-008', 'phys-flash', 'Physics Formula Flashcards', 'EduSmart', 65000, 80, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-009', 'sci-journal', 'Student Science Lab Journal', 'EduSmart', 40000, 200, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true),
    ('HC-010', 'compass-set', 'Precision Compass & Protractor', 'Deli', 55000, 120, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true)
ON CONFLICT (sku) DO NOTHING;

-- Products for In 3D
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active)
VALUES
    ('3D-001', '3d-pen-v2', '3D Printing Pen V2', 'Myriwell', 550000, 30, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-002', 'pla-fil-org', 'PLA Filament 1.75mm Orange 1kg', 'Esun', 320000, 20, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-003', 'resin-grey', 'UV Resin for SLA Printer (Grey)', 'Anycubic', 450000, 15, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-004', 'dragon-model', '3D Printed Articulated Dragon', 'CustomPrint', 150000, 10, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-005', 'nozzle-kit', '3D Printer Nozzle Cleaning Kit', 'Creality', 75000, 50, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-006', 'spool-holder', 'Universal Filament Spool Holder', 'Creality', 120000, 25, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-007', 'lev-tool', 'Auto Leveling Sensor Kit', 'BLTouch', 650000, 12, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-008', 'bed-tape', 'Blue Painter Tape for Heat Bed', '3M', 85000, 100, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-009', 'digi-cal', 'Digital Vernier Caliper 150mm', 'Insize', 420000, 20, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true),
    ('3D-010', 'enc-box', 'Portable 3D Printer Enclosure', 'Creality', 1850000, 4, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true)
ON CONFLICT (sku) DO NOTHING;

-- Products for Mô hình STEM
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active)
VALUES
    ('STEM-M-001', 'catapult-dav', 'Leonardo da Vinci Catapult Model', 'DaVinciWorks', 350000, 15, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-002', 'dna-helix', 'DNA Double Helix Model Kit', 'BioExplore', 180000, 40, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-003', 'stirling-eng', 'Low Temp Stirling Engine Model', 'EngiCore', 850000, 8, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-004', 'volcano-erupt', 'Volcanic Eruption Simulation Model', 'EarthSci', 220000, 25, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-005', 'mars-rover', 'Scale Model Mars Rover', 'SpaceXplore', 450000, 12, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-006', 'trex-skel', 'T-Rex Fossil Skeleton Puzzle', 'DinoDig', 290000, 30, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-007', 'bridge-kit', 'Spaghetti Bridge Building Kit', 'Structural', 135000, 50, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-008', 'solar-car', 'DIY Solar Powered Racing Car', 'SunDrive', 195000, 40, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-009', 'windmill-mod', 'Working Windmill Desktop Model', 'CleanGen', 310000, 20, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true),
    ('STEM-M-010', 'pulley-kit', 'Pulleys and Levers Physics Set', 'Physix', 260000, 35, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true)
ON CONFLICT (sku) DO NOTHING;

-- Products for ROBOT
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active)
VALUES
    ('ROB-001', 'crawler-bot', 'Programmable Crawler Robot Kit', 'BotCore', 1250000, 10, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-002', 'robot-arm', '4-DOF Robotic Arm with Joysticks', 'ServoTech', 890000, 15, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-003', 'line-follow', 'Smart Line Follower Robot Car', 'BotCore', 650000, 20, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-004', 'ai-cam', 'AI Vision Camera for Robotics', 'VisionX', 1100000, 8, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-005', 'ultrasonic', 'HC-SR04 Ultrasonic Sensor Pack', 'Generic', 45000, 100, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-006', 'servo-pack', 'SG90 Micro Servo (Set of 4)', 'TowerPro', 180000, 50, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-007', 'arduino-start', 'Arduino Uno R3 Ultimate Starter Kit', 'Arduino', 750000, 25, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-008', 'pi-4-8gb', 'Raspberry Pi 4 Model B (8GB)', 'RaspberryPi', 2450000, 5, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-009', 'balance-bot', 'Self-Balancing Robot Two-Wheeled', 'GyroBot', 1350000, 7, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true),
    ('ROB-010', 'voice-bot', 'Voice Controlled Smart Assistant Bot', 'SpeakTech', 1550000, 6, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true)
ON CONFLICT (sku) DO NOTHING;

-- Products for STEM Kits
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active)
VALUES
    ('SK-001', 'chem-set', 'Classic Chemistry Experiment Set', 'ChemMaster', 680000, 15, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-002', 'elec-discv', 'Electronics Discovery: 50 Projects', 'SnapProjects', 850000, 10, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-003', 'crystal-grow', 'Crystal Growing Science Lab', 'NatureFun', 280000, 40, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-004', 'rocket-launch', 'Water Compressed Rocket Launcher', 'AeroKid', 420000, 12, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-005', 'coding-kids', 'Python Coding for Kids Starter Kit', 'CodeLearn', 550000, 30, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-006', 'solar-hydro', 'Renewable Energy: Solar & Hydro Kit', 'GreenWorks', 720000, 18, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-007', 'weather-stat', 'Digital Weather Station Kit', 'MeteoPlus', 480000, 25, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-008', 'grav-maze', 'Gravity Maze Logic Game', 'ThinkFun', 350000, 20, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-009', 'snap-circ', 'Snap Circuits Jr. SC-100', 'Elenco', 590000, 15, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true),
    ('SK-010', 'phys-work', 'Physics Workshop Exploration Kit', 'ThamesKosmos', 1150000, 5, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true)
ON CONFLICT (sku) DO NOTHING;
