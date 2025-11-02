-- Database Setup
CREATE DATABASE IF NOT EXISTS my_auth_db;
USE my_auth_db;

-- 1. Users Table (FIXED: Removed redundant AUTO_INCREMENT)
CREATE TABLE IF NOT EXISTS users (
id INT PRIMARY KEY AUTO_INCREMENT,
username VARCHAR(100) NOT NULL UNIQUE,
password VARCHAR(255) NOT NULL,
role VARCHAR(50) NOT NULL DEFAULT 'user',
refresh_token VARCHAR(255),
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Positions Table (Implements your professor's 'own position' table)
-- NOTE: The 'id' column acts as a Foreign Key to the users table.
CREATE TABLE positions (
position_id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
position_code VARCHAR(100) NOT NULL,
position_name VARCHAR(300) NOT NULL,
id INT NOT NULL,
FOREIGN KEY (id) REFERENCES users (id),
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- --- Sample Data for Testing ---

INSERT INTO users (username, password, role) VALUES
('my_redentor', 'secure_password_hash', 'admin'),
('developer_api', 'test_password_hash', 'user');

INSERT INTO positions (position_code, position_name, id) VALUES
('SYS_DEV', 'System Developer/Owner', 1), -- Position for my_redentor (id=1)
('API_ACC', 'API Access Tester', 2);      -- Position for developer_api (id=2)