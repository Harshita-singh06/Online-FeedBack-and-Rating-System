-- ============================================
--  CafePulse Database Schema
--  Run this file in MySQL to set up the DB
-- ============================================

CREATE DATABASE IF NOT EXISTS cafepulse;
USE cafepulse;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,  -- bcrypt hashed
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Menu items table
CREATE TABLE IF NOT EXISTS menu_items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  price       DECIMAL(8,2) NOT NULL,
  category    ENUM('coffee','food') NOT NULL,
  image_url   VARCHAR(500),
  available   TINYINT(1) DEFAULT 1,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  order_ref   VARCHAR(20) NOT NULL UNIQUE,
  total       DECIMAL(10,2) NOT NULL,
  status      ENUM('pending','confirmed','completed','cancelled') DEFAULT 'confirmed',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  order_id    INT NOT NULL,
  menu_item_id INT NOT NULL,
  name        VARCHAR(100) NOT NULL,
  price       DECIMAL(8,2) NOT NULL,
  quantity    INT NOT NULL DEFAULT 1,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- Feedback / reviews table
CREATE TABLE IF NOT EXISTS feedback (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  rating_coffee   TINYINT CHECK (rating_coffee BETWEEN 1 AND 5),
  rating_food     TINYINT CHECK (rating_food BETWEEN 1 AND 5),
  rating_service  TINYINT CHECK (rating_service BETWEEN 1 AND 5),
  rating_ambiance TINYINT CHECK (rating_ambiance BETWEEN 1 AND 5),
  rating_value    TINYINT CHECK (rating_value BETWEEN 1 AND 5),
  nps_score       TINYINT CHECK (nps_score BETWEEN 1 AND 10),
  visit_type      VARCHAR(100),
  wait_time       VARCHAR(50),
  cleanliness     VARCHAR(50),
  items_ordered   VARCHAR(300),
  overall_exp     VARCHAR(50),
  will_return     VARCHAR(50),
  comment         TEXT,
  discovered_via  VARCHAR(100),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
--  Seed Menu Items
-- ============================================
INSERT INTO menu_items (name, price, category, image_url) VALUES
('Vanilla Latte',         4.50, 'coffee', 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?auto=format&fit=crop&w=500'),
('Avocado Toast',         9.00, 'food',   'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500'),
('Cold Brew',             5.00, 'coffee', 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=500'),
('Acai Bowl',            12.00, 'food',   'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=500'),
('Cappuccino',            4.00, 'coffee', 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=500'),
('Caramel Macchiato',     5.50, 'coffee', 'https://images.unsplash.com/photo-1485808191679-5f63bb3fd8c7?auto=format&fit=crop&w=500'),
('Espresso Shot',         2.50, 'coffee', 'https://images.unsplash.com/photo-1510707577719-5d6878021d47?auto=format&fit=crop&w=500'),
('Blueberry Muffin',      3.50, 'food',   'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=500'),
('Ham & Cheese Croissant',6.50, 'food',   'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500'),
('Matcha Latte',          5.00, 'coffee', 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=500'),
('Greek Yogurt Parfait',  7.50, 'food',   'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500'),
('Flat White',            4.25, 'coffee', 'https://images.unsplash.com/photo-1577968897866-be502595846f?auto=format&fit=crop&w=500');
