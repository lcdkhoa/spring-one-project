-- Seed data for project_spring_one
-- This script assumes categories are already seeded via seed_categories.sql

-- Products for DIY
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active, image_urls, rating, rating_count)
VALUES
    
    ('DIY-001', 'diy-solar-oven', 'DIY Solar Oven Kit', 'EcoBuild', 250000, 50, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/263/400/400,https://picsum.photos/id/734/400/400,https://picsum.photos/id/344/400/400,https://picsum.photos/id/519/400/400,https://picsum.photos/id/92/400/400', 4.6, 138),
    ('DIY-002', 'diy-hydra-claw', 'DIY Hydraulic Claw', 'MakerSpace', 180000, 40, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/877/400/400,https://picsum.photos/id/501/400/400', 3.8, 112),
    ('DIY-003', 'diy-wind-turbine', 'DIY Wind Turbine Kit', 'GreenEnergy', 320000, 30, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/784/400/400,https://picsum.photos/id/78/400/400,https://picsum.photos/id/578/400/400,https://picsum.photos/id/357/400/400,https://picsum.photos/id/573/400/400', 4.8, 52),
    ('DIY-004', 'diy-kaleidoscope', 'DIY Kaleidoscope Set', 'ArtScience', 120000, 100, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/282/400/400,https://picsum.photos/id/835/400/400,https://picsum.photos/id/41/400/400,https://picsum.photos/id/640/400/400', 3.9, 95),
    ('DIY-005', 'diy-terrarium', 'DIY Desktop Terrarium', 'BioKit', 210000, 25, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/615/400/400,https://picsum.photos/id/164/400/400,https://picsum.photos/id/136/400/400,https://picsum.photos/id/523/400/400', 3.7, 78),
    ('DIY-006', 'diy-slime-lab', 'Ultimate Slime Laboratory', 'ChemFun', 150000, 60, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/580/400/400,https://picsum.photos/id/671/400/400', 3.6, 93),
    ('DIY-007', 'diy-bird-house', 'Wooden Bird House DIY', 'NatureCraft', 95000, 80, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/95/400/400,https://picsum.photos/id/858/400/400,https://picsum.photos/id/624/400/400,https://picsum.photos/id/412/400/400', 4.1, 131),
    ('DIY-008', 'diy-mag-lev', 'Magnetic Levitation DIY Kit', 'PhysiToy', 280000, 15, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/848/400/400,https://picsum.photos/id/143/400/400,https://picsum.photos/id/551/400/400,https://picsum.photos/id/404/400/400,https://picsum.photos/id/357/400/400', 5.0, 71),
    ('DIY-009', 'diy-lemon-battery', 'Lemon Battery Science Kit', 'EnerG', 75000, 120, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/790/400/400,https://picsum.photos/id/714/400/400,https://picsum.photos/id/50/400/400,https://picsum.photos/id/364/400/400,https://picsum.photos/id/84/400/400', 4.1, 120),
    ('DIY-010', 'diy-periscope', 'Cardboard Periscope Kit', 'SpyGear', 85000, 45, (SELECT id FROM categories WHERE code = 'diy' LIMIT 1), true, 'https://picsum.photos/id/23/400/400,https://picsum.photos/id/694/400/400', 4.7, 132)
ON CONFLICT (sku) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    price = EXCLUDED.price,
    stock = EXCLUDED.stock,
    category_id = EXCLUDED.category_id,
    is_active = EXCLUDED.is_active,
    image_urls = EXCLUDED.image_urls,
    rating = EXCLUDED.rating,
    rating_count = EXCLUDED.rating_count;

-- Products for Học cụ
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active, image_urls, rating, rating_count)
VALUES
    
    ('HC-001', 'period-table', 'Periodic Table Poster (Large)', 'EduPrint', 45000, 200, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/192/400/400,https://picsum.photos/id/304/400/400,https://picsum.photos/id/696/400/400', 3.9, 197),
    ('HC-002', 'skeleton-model', 'Anatomy Skeleton Model 45cm', 'MedLearn', 450000, 10, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/239/400/400', 3.6, 53),
    ('HC-003', 'microscope-set', 'Student Biological Microscope', 'OptiView', 1200000, 5, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/669/400/400,https://picsum.photos/id/393/400/400,https://picsum.photos/id/34/400/400,https://picsum.photos/id/67/400/400', 3.7, 158),
    ('HC-004', 'solar-mobile', 'Solar System Rotating Mobile', 'AstroToy', 350000, 15, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/775/400/400', 3.7, 25),
    ('HC-005', 'abacus-sbn', 'Soroban Abacus (Wooden)', 'MathMaster', 110000, 50, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/918/400/400,https://picsum.photos/id/300/400/400,https://picsum.photos/id/269/400/400', 4.3, 188),
    ('HC-006', 'geom-set', 'Advanced Geometry Drawing Set', 'Deli', 85000, 150, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/935/400/400,https://picsum.photos/id/93/400/400,https://picsum.photos/id/893/400/400,https://picsum.photos/id/765/400/400,https://picsum.photos/id/225/400/400', 3.7, 12),
    ('HC-007', 'mag-glass', 'Handheld Magnifying Glass 10x', 'OptiView', 35000, 100, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/216/400/400,https://picsum.photos/id/409/400/400', 4.7, 105),
    ('HC-008', 'phys-flash', 'Physics Formula Flashcards', 'EduSmart', 65000, 80, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/21/400/400', 4.4, 109),
    ('HC-009', 'sci-journal', 'Student Science Lab Journal', 'EduSmart', 40000, 200, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/220/400/400,https://picsum.photos/id/192/400/400,https://picsum.photos/id/538/400/400', 4.1, 61),
    ('HC-010', 'compass-set', 'Precision Compass & Protractor', 'Deli', 55000, 120, (SELECT id FROM categories WHERE code = 'hoc-cu' LIMIT 1), true, 'https://picsum.photos/id/664/400/400,https://picsum.photos/id/837/400/400,https://picsum.photos/id/284/400/400,https://picsum.photos/id/163/400/400,https://picsum.photos/id/336/400/400', 4.1, 101)
ON CONFLICT (sku) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    price = EXCLUDED.price,
    stock = EXCLUDED.stock,
    category_id = EXCLUDED.category_id,
    is_active = EXCLUDED.is_active,
    image_urls = EXCLUDED.image_urls,
    rating = EXCLUDED.rating,
    rating_count = EXCLUDED.rating_count;

-- Products for In 3D
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active, image_urls, rating, rating_count)
VALUES
    
    ('3D-001', '3d-pen-v2', '3D Printing Pen V2', 'Myriwell', 550000, 30, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/51/400/400,https://picsum.photos/id/342/400/400,https://picsum.photos/id/133/400/400,https://picsum.photos/id/471/400/400,https://picsum.photos/id/777/400/400', 4.0, 52),
    ('3D-002', 'pla-fil-org', 'PLA Filament 1.75mm Orange 1kg', 'Esun', 320000, 20, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/630/400/400,https://picsum.photos/id/924/400/400', 4.9, 185),
    ('3D-003', 'resin-grey', 'UV Resin for SLA Printer (Grey)', 'Anycubic', 450000, 15, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/437/400/400,https://picsum.photos/id/475/400/400,https://picsum.photos/id/340/400/400,https://picsum.photos/id/369/400/400,https://picsum.photos/id/225/400/400', 4.0, 112),
    ('3D-004', 'dragon-model', '3D Printed Articulated Dragon', 'CustomPrint', 150000, 10, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/494/400/400,https://picsum.photos/id/723/400/400,https://picsum.photos/id/769/400/400,https://picsum.photos/id/605/400/400', 3.5, 98),
    ('3D-005', 'nozzle-kit', '3D Printer Nozzle Cleaning Kit', 'Creality', 75000, 50, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/123/400/400,https://picsum.photos/id/139/400/400', 4.1, 96),
    ('3D-006', 'spool-holder', 'Universal Filament Spool Holder', 'Creality', 120000, 25, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/289/400/400,https://picsum.photos/id/396/400/400,https://picsum.photos/id/51/400/400', 4.5, 113),
    ('3D-007', 'lev-tool', 'Auto Leveling Sensor Kit', 'BLTouch', 650000, 12, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/699/400/400,https://picsum.photos/id/862/400/400,https://picsum.photos/id/819/400/400,https://picsum.photos/id/2/400/400,https://picsum.photos/id/566/400/400', 4.6, 54),
    ('3D-008', 'bed-tape', 'Blue Painter Tape for Heat Bed', '3M', 85000, 100, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/942/400/400,https://picsum.photos/id/489/400/400', 4.5, 25),
    ('3D-009', 'digi-cal', 'Digital Vernier Caliper 150mm', 'Insize', 420000, 20, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/885/400/400,https://picsum.photos/id/652/400/400,https://picsum.photos/id/267/400/400', 3.6, 130),
    ('3D-010', 'enc-box', 'Portable 3D Printer Enclosure', 'Creality', 1850000, 4, (SELECT id FROM categories WHERE code = 'in-3d' LIMIT 1), true, 'https://picsum.photos/id/135/400/400,https://picsum.photos/id/709/400/400,https://picsum.photos/id/93/400/400', 3.9, 147)
ON CONFLICT (sku) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    price = EXCLUDED.price,
    stock = EXCLUDED.stock,
    category_id = EXCLUDED.category_id,
    is_active = EXCLUDED.is_active,
    image_urls = EXCLUDED.image_urls,
    rating = EXCLUDED.rating,
    rating_count = EXCLUDED.rating_count;

-- Products for Mô hình STEM
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active, image_urls, rating, rating_count)
VALUES
    
    ('STEM-M-001', 'catapult-dav', 'Leonardo da Vinci Catapult Model', 'DaVinciWorks', 350000, 15, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/598/400/400,https://picsum.photos/id/369/400/400,https://picsum.photos/id/763/400/400,https://picsum.photos/id/204/400/400,https://picsum.photos/id/97/400/400', 4.8, 18),
    ('STEM-M-002', 'dna-helix', 'DNA Double Helix Model Kit', 'BioExplore', 180000, 40, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/266/400/400', 4.1, 20),
    ('STEM-M-003', 'stirling-eng', 'Low Temp Stirling Engine Model', 'EngiCore', 850000, 8, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/357/400/400,https://picsum.photos/id/260/400/400', 4.2, 121),
    ('STEM-M-004', 'volcano-erupt', 'Volcanic Eruption Simulation Model', 'EarthSci', 220000, 25, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/142/400/400,https://picsum.photos/id/24/400/400,https://picsum.photos/id/332/400/400,https://picsum.photos/id/99/400/400', 4.0, 20),
    ('STEM-M-005', 'mars-rover', 'Scale Model Mars Rover', 'SpaceXplore', 450000, 12, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/101/400/400,https://picsum.photos/id/57/400/400', 5.0, 80),
    ('STEM-M-006', 'trex-skel', 'T-Rex Fossil Skeleton Puzzle', 'DinoDig', 290000, 30, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/394/400/400,https://picsum.photos/id/856/400/400,https://picsum.photos/id/439/400/400,https://picsum.photos/id/550/400/400,https://picsum.photos/id/238/400/400', 4.3, 160),
    ('STEM-M-007', 'bridge-kit', 'Spaghetti Bridge Building Kit', 'Structural', 135000, 50, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/508/400/400,https://picsum.photos/id/462/400/400', 4.9, 42),
    ('STEM-M-008', 'solar-car', 'DIY Solar Powered Racing Car', 'SunDrive', 195000, 40, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/278/400/400,https://picsum.photos/id/322/400/400', 3.9, 194),
    ('STEM-M-009', 'windmill-mod', 'Working Windmill Desktop Model', 'CleanGen', 310000, 20, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/407/400/400,https://picsum.photos/id/527/400/400', 4.0, 95),
    ('STEM-M-010', 'pulley-kit', 'Pulleys and Levers Physics Set', 'Physix', 260000, 35, (SELECT id FROM categories WHERE code = 'mo-hinh-stem' LIMIT 1), true, 'https://picsum.photos/id/45/400/400,https://picsum.photos/id/187/400/400,https://picsum.photos/id/4/400/400,https://picsum.photos/id/633/400/400', 4.4, 75)
ON CONFLICT (sku) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    price = EXCLUDED.price,
    stock = EXCLUDED.stock,
    category_id = EXCLUDED.category_id,
    is_active = EXCLUDED.is_active,
    image_urls = EXCLUDED.image_urls,
    rating = EXCLUDED.rating,
    rating_count = EXCLUDED.rating_count;

-- Products for ROBOT
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active, image_urls, rating, rating_count)
VALUES
    
    ('ROB-001', 'crawler-bot', 'Programmable Crawler Robot Kit', 'BotCore', 1250000, 10, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/945/400/400,https://picsum.photos/id/965/400/400,https://picsum.photos/id/346/400/400,https://picsum.photos/id/671/400/400', 4.0, 123),
    ('ROB-002', 'robot-arm', '4-DOF Robotic Arm with Joysticks', 'ServoTech', 890000, 15, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/158/400/400,https://picsum.photos/id/929/400/400,https://picsum.photos/id/312/400/400,https://picsum.photos/id/702/400/400,https://picsum.photos/id/137/400/400', 3.9, 171),
    ('ROB-003', 'line-follow', 'Smart Line Follower Robot Car', 'BotCore', 650000, 20, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/947/400/400,https://picsum.photos/id/623/400/400,https://picsum.photos/id/512/400/400', 5.0, 56),
    ('ROB-004', 'ai-cam', 'AI Vision Camera for Robotics', 'VisionX', 1100000, 8, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/204/400/400,https://picsum.photos/id/43/400/400,https://picsum.photos/id/295/400/400,https://picsum.photos/id/318/400/400,https://picsum.photos/id/503/400/400', 4.2, 17),
    ('ROB-005', 'ultrasonic', 'HC-SR04 Ultrasonic Sensor Pack', 'Generic', 45000, 100, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/34/400/400,https://picsum.photos/id/830/400/400,https://picsum.photos/id/464/400/400', 3.9, 56),
    ('ROB-006', 'servo-pack', 'SG90 Micro Servo (Set of 4)', 'TowerPro', 180000, 50, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/77/400/400', 4.4, 181),
    ('ROB-007', 'arduino-start', 'Arduino Uno R3 Ultimate Starter Kit', 'Arduino', 750000, 25, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/623/400/400,https://picsum.photos/id/577/400/400', 4.2, 119),
    ('ROB-008', 'pi-4-8gb', 'Raspberry Pi 4 Model B (8GB)', 'RaspberryPi', 2450000, 5, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/152/400/400,https://picsum.photos/id/694/400/400,https://picsum.photos/id/720/400/400,https://picsum.photos/id/444/400/400', 4.5, 48),
    ('ROB-009', 'balance-bot', 'Self-Balancing Robot Two-Wheeled', 'GyroBot', 1350000, 7, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/427/400/400,https://picsum.photos/id/706/400/400,https://picsum.photos/id/734/400/400', 4.2, 47),
    ('ROB-010', 'voice-bot', 'Voice Controlled Smart Assistant Bot', 'SpeakTech', 1550000, 6, (SELECT id FROM categories WHERE code = 'robot' LIMIT 1), true, 'https://picsum.photos/id/559/400/400', 4.6, 192)
ON CONFLICT (sku) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    price = EXCLUDED.price,
    stock = EXCLUDED.stock,
    category_id = EXCLUDED.category_id,
    is_active = EXCLUDED.is_active,
    image_urls = EXCLUDED.image_urls,
    rating = EXCLUDED.rating,
    rating_count = EXCLUDED.rating_count;

-- Products for STEM Kits
INSERT INTO products (sku, code, name, brand, price, stock, category_id, is_active, image_urls, rating, rating_count)
VALUES
    
    ('SK-001', 'chem-set', 'Classic Chemistry Experiment Set', 'ChemMaster', 680000, 15, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/799/400/400,https://picsum.photos/id/105/400/400,https://picsum.photos/id/270/400/400,https://picsum.photos/id/84/400/400,https://picsum.photos/id/393/400/400', 4.7, 63),
    ('SK-002', 'elec-discv', 'Electronics Discovery: 50 Projects', 'SnapProjects', 850000, 10, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/149/400/400', 4.5, 111),
    ('SK-003', 'crystal-grow', 'Crystal Growing Science Lab', 'NatureFun', 280000, 40, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/302/400/400,https://picsum.photos/id/903/400/400,https://picsum.photos/id/381/400/400,https://picsum.photos/id/570/400/400,https://picsum.photos/id/114/400/400', 4.2, 39),
    ('SK-004', 'rocket-launch', 'Water Compressed Rocket Launcher', 'AeroKid', 420000, 12, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/263/400/400,https://picsum.photos/id/454/400/400,https://picsum.photos/id/539/400/400,https://picsum.photos/id/438/400/400,https://picsum.photos/id/662/400/400', 3.7, 158),
    ('SK-005', 'coding-kids', 'Python Coding for Kids Starter Kit', 'CodeLearn', 550000, 30, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/598/400/400,https://picsum.photos/id/947/400/400,https://picsum.photos/id/456/400/400,https://picsum.photos/id/14/400/400', 4.2, 160),
    ('SK-006', 'solar-hydro', 'Renewable Energy: Solar & Hydro Kit', 'GreenWorks', 720000, 18, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/943/400/400,https://picsum.photos/id/101/400/400,https://picsum.photos/id/206/400/400,https://picsum.photos/id/1/400/400,https://picsum.photos/id/347/400/400', 3.6, 72),
    ('SK-007', 'weather-stat', 'Digital Weather Station Kit', 'MeteoPlus', 480000, 25, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/184/400/400,https://picsum.photos/id/295/400/400', 4.1, 107),
    ('SK-008', 'grav-maze', 'Gravity Maze Logic Game', 'ThinkFun', 350000, 20, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/457/400/400,https://picsum.photos/id/194/400/400,https://picsum.photos/id/299/400/400', 4.4, 75),
    ('SK-009', 'snap-circ', 'Snap Circuits Jr. SC-100', 'Elenco', 590000, 15, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/79/400/400,https://picsum.photos/id/35/400/400,https://picsum.photos/id/840/400/400,https://picsum.photos/id/288/400/400,https://picsum.photos/id/692/400/400', 4.1, 177),
    ('SK-010', 'phys-work', 'Physics Workshop Exploration Kit', 'ThamesKosmos', 1150000, 5, (SELECT id FROM categories WHERE code = 'stem-kits' LIMIT 1), true, 'https://picsum.photos/id/402/400/400,https://picsum.photos/id/333/400/400,https://picsum.photos/id/927/400/400', 4.1, 98)
ON CONFLICT (sku) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    price = EXCLUDED.price,
    stock = EXCLUDED.stock,
    category_id = EXCLUDED.category_id,
    is_active = EXCLUDED.is_active,
    image_urls = EXCLUDED.image_urls,
    rating = EXCLUDED.rating,
    rating_count = EXCLUDED.rating_count;
