-- Ydhya Database Schema
-- Social-impact platform mapping

CREATE DATABASE IF NOT EXISTS ydhya;
USE ydhya;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Tables for content management
CREATE TABLE IF NOT EXISTS diseases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    symptoms TEXT,
    prevention TEXT,
    category ENUM('Infection', 'General', 'Emergency', 'Pregnancy') DEFAULT 'General',
    icon VARCHAR(10)
);

CREATE TABLE IF NOT EXISTS subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    level VARCHAR(20),
    icon VARCHAR(10)
);

-- Table for chat history
CREATE TABLE IF NOT EXISTS chat_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample Data for Users
-- INSERT INTO users (name, email, password) VALUES ('Rural Hero', 'hero@ydhya.com', 'password123');
