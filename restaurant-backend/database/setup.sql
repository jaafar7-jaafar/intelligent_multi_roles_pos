-- =============================================================
-- database/setup.sql — Database Schema & Seed Data
-- =============================================================
-- This file creates ALL the tables and fills them with starter data.
-- You run this ONCE to set up your MySQL database.
--
-- HOW TO RUN THIS FILE:
--   Option 1 (MySQL command line):
--     mysql -u root -p < database/setup.sql
--
--   Option 2 (MySQL Workbench or phpMyAdmin):
--     Open this file and click "Run" or "Execute"
--
--   Option 3 (from Node.js):
--     node database/init.js
--
-- SQL BASICS:
--   -- = comment (like // in JavaScript)
--   CREATE TABLE = make a new table (like a spreadsheet)
--   INSERT INTO = add rows of data to a table
--   VARCHAR(255) = text, max 255 characters
--   INT = whole number
--   DECIMAL(10,2) = decimal number, e.g. 19.99
--   BOOLEAN = true or false (stored as 1 or 0 in MySQL)
--   TIMESTAMP = date and time value
--   PRIMARY KEY = unique identifier for each row
--   AUTO_INCREMENT = automatically increases (1, 2, 3, 4...)
--   NOT NULL = this field is required
--   DEFAULT = value to use if none is provided
--   FOREIGN KEY = links this column to another table's id
-- =============================================================


-- ── STEP 1: CREATE THE DATABASE ───────────────────────────────
-- IF NOT EXISTS = don't error if it already exists
CREATE DATABASE IF NOT EXISTS restaurant_pos;

-- "USE" tells MySQL which database to work with from now on
USE restaurant_pos;


-- ── STEP 2: DROP OLD TABLES (clean start) ────────────────────
-- ORDER MATTERS: delete tables with foreign keys first
-- (child tables before parent tables)
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS tables_layout;
DROP TABLE IF EXISTS users;


-- =============================================================
-- TABLE: users
-- =============================================================
-- Stores all system users (admin, waiter, kitchen staff)
-- =============================================================
CREATE TABLE users (
  id          INT AUTO_INCREMENT PRIMARY KEY,  -- Unique ID, auto increases
  name        VARCHAR(100) NOT NULL,           -- Full name
  email       VARCHAR(150) NOT NULL UNIQUE,    -- Email (must be unique = no duplicates)
  password    VARCHAR(255) NOT NULL,           -- Hashed password (never store plain text!)
  role        ENUM('admin','waiter','kitchen') NOT NULL DEFAULT 'waiter',
              -- ENUM = only allows specific values, like a dropdown
  active      BOOLEAN DEFAULT TRUE,            -- Is this account enabled?
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP  -- When was this record created?
);


-- =============================================================
-- TABLE: categories
-- =============================================================
-- Menu categories like "Starters", "Pizza", "Drinks"
-- =============================================================
CREATE TABLE categories (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  icon        VARCHAR(10) DEFAULT '🍽️',       -- Emoji icon
  color       VARCHAR(100) DEFAULT 'bg-gray-100 text-gray-700',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =============================================================
-- TABLE: menu_items
-- =============================================================
-- All food/drink items on the menu
-- Each item BELONGS TO a category (via category_id)
-- =============================================================
CREATE TABLE menu_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(150) NOT NULL,
  description  TEXT,                           -- TEXT = long text, no size limit
  price        DECIMAL(10, 2) NOT NULL,        -- e.g. 14.99
  category_id  INT NOT NULL,                   -- Which category does this belong to?
  available    BOOLEAN DEFAULT TRUE,           -- Is it currently available?
  image        VARCHAR(500),                   -- Image URL (can be empty)
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  -- FOREIGN KEY = category_id must match an id in the categories table
  -- This ensures we can't have an item with a non-existent category
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  -- ON DELETE CASCADE = if the category is deleted, delete its items too
);


-- =============================================================
-- TABLE: tables_layout
-- =============================================================
-- Physical restaurant tables
-- "tables" is a reserved word in MySQL, so we use "tables_layout"
-- =============================================================
CREATE TABLE tables_layout (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(50) NOT NULL,               -- e.g. "Table 1"
  seats   INT DEFAULT 4,                      -- How many people can sit here
  status  ENUM('free','occupied') DEFAULT 'free'
);


-- =============================================================
-- TABLE: orders
-- =============================================================
-- A customer order — links a table, a waiter, and the total
-- =============================================================
CREATE TABLE orders (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  table_id    INT NOT NULL,                   -- Which table placed this order
  table_name  VARCHAR(50),                    -- Stored for display (denormalized)
  waiter_name VARCHAR(100),                   -- Name of waiter who took order
  status      ENUM('pending','preparing','ready','completed') DEFAULT 'pending',
  total       DECIMAL(10, 2) DEFAULT 0.00,    -- Total price of order
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  -- ON UPDATE CURRENT_TIMESTAMP = automatically updates when row changes

  FOREIGN KEY (table_id) REFERENCES tables_layout(id)
);


-- =============================================================
-- TABLE: order_items
-- =============================================================
-- Each line item in an order (e.g., "2x Burger, 1x Lemonade")
-- This is a "junction table" linking orders to menu_items
-- =============================================================
CREATE TABLE order_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  order_id     INT NOT NULL,                  -- Which order this belongs to
  menu_item_id INT NOT NULL,                  -- Which menu item was ordered
  name         VARCHAR(150) NOT NULL,         -- Stored snapshot of item name (in case menu changes)
  price        DECIMAL(10,2) NOT NULL,        -- Stored snapshot of price at time of order
  quantity     INT NOT NULL DEFAULT 1,        -- How many of this item
  notes        TEXT,                          -- Special instructions (e.g., "no onions")

  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  -- If an order is deleted, delete its items too
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);


-- =============================================================
-- SEED DATA: Insert starter data
-- =============================================================
-- bcrypt hash for password "123456" with salt rounds = 10
-- You can generate this with: node -e "require('bcryptjs').hash('123456',10).then(console.log)"
-- =============================================================

-- ── INSERT USERS ──────────────────────────────────────────────
INSERT INTO users (name, email, password, role) VALUES
('Admin User',    'admin@demo.com',   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('John Waiter',   'waiter@demo.com',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'waiter'),
('Mike Kitchen',  'kitchen@demo.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'kitchen');
-- Note: The hash above is the bcrypt hash of "password" not "123456"
-- The init.js script will insert proper hashes — use that instead!


-- ── INSERT CATEGORIES ─────────────────────────────────────────
INSERT INTO categories (name, icon, color) VALUES
('Starters',     '🥗', 'bg-green-100 text-green-700'),
('Main Course',  '🍽️', 'bg-blue-100 text-blue-700'),
('Burgers',      '🍔', 'bg-yellow-100 text-yellow-700'),
('Pizza',        '🍕', 'bg-red-100 text-red-700'),
('Pasta',        '🍝', 'bg-orange-100 text-orange-700'),
('Desserts',     '🍰', 'bg-pink-100 text-pink-700'),
('Drinks',       '🥤', 'bg-cyan-100 text-cyan-700');


-- ── INSERT MENU ITEMS ─────────────────────────────────────────
INSERT INTO menu_items (name, description, price, category_id, available, image) VALUES
('Garden Salad',       'Fresh mixed greens with vinaigrette',          8.99,  1, TRUE,  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=200&fit=crop'),
('Soup of the Day',    "Chef's daily homemade soup",                   6.99,  1, TRUE,  'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=300&h=200&fit=crop'),
('Bruschetta',         'Toasted bread with tomatoes and basil',        9.50,  1, TRUE,  'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=300&h=200&fit=crop'),
('Grilled Chicken',    'Herb-marinated grilled chicken breast',        18.99, 2, TRUE,  'https://images.unsplash.com/photo-1598103442097-8b74394b95c3?w=300&h=200&fit=crop'),
('Beef Steak',         '8oz sirloin steak with sides',                 28.99, 2, TRUE,  'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop'),
('Salmon Fillet',      'Pan-seared Atlantic salmon',                   24.99, 2, FALSE, 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=300&h=200&fit=crop'),
('Classic Burger',     'Beef patty with lettuce, tomato, cheese',      13.99, 3, TRUE,  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=200&fit=crop'),
('BBQ Burger',         'Smoky BBQ sauce with crispy onion rings',      15.99, 3, TRUE,  'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=300&h=200&fit=crop'),
('Veggie Burger',      'Plant-based patty with avocado',               12.99, 3, TRUE,  'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=300&h=200&fit=crop'),
('Margherita Pizza',   'Classic tomato, mozzarella, basil',            14.99, 4, TRUE,  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300&h=200&fit=crop'),
('Pepperoni Pizza',    'Loaded with premium pepperoni',                16.99, 4, TRUE,  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&h=200&fit=crop'),
('BBQ Chicken Pizza',  'Grilled chicken, BBQ sauce, red onion',        17.99, 4, TRUE,  'https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=300&h=200&fit=crop'),
('Spaghetti Carbonara','Creamy sauce with pancetta and egg',           15.99, 5, TRUE,  'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=300&h=200&fit=crop'),
('Penne Arrabbiata',   'Spicy tomato sauce with garlic',               13.99, 5, TRUE,  'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=300&h=200&fit=crop'),
('Chocolate Cake',     'Rich dark chocolate layer cake',               7.99,  6, TRUE,  'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=200&fit=crop'),
('Tiramisu',           'Classic Italian coffee dessert',               8.99,  6, TRUE,  'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=200&fit=crop'),
('Fresh Lemonade',     'Freshly squeezed with mint',                   4.99,  7, TRUE,  'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=300&h=200&fit=crop'),
('Iced Coffee',        'Cold brew over ice with cream',                5.99,  7, TRUE,  'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&h=200&fit=crop'),
('Mango Smoothie',     'Fresh mango blended with yogurt',              6.99,  7, FALSE, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=300&h=200&fit=crop');


-- ── INSERT TABLES ─────────────────────────────────────────────
INSERT INTO tables_layout (name, seats, status) VALUES
('Table 1',  2, 'free'),
('Table 2',  4, 'occupied'),
('Table 3',  4, 'free'),
('Table 4',  6, 'occupied'),
('Table 5',  2, 'free'),
('Table 6',  8, 'free'),
('Table 7',  4, 'occupied'),
('Table 8',  4, 'free'),
('Table 9',  6, 'free'),
('Table 10', 2, 'occupied'),
('Table 11', 4, 'free'),
('Table 12', 8, 'free');


-- ── INSERT SAMPLE ORDERS ──────────────────────────────────────
INSERT INTO orders (table_id, table_name, waiter_name, status, total) VALUES
(2,  'Table 2',  'John Waiter', 'ready',     37.96),
(4,  'Table 4',  'John Waiter', 'preparing', 90.94),
(7,  'Table 7',  'John Waiter', 'pending',   47.96),
(10, 'Table 10', 'John Waiter', 'pending',   27.98);

INSERT INTO order_items (order_id, menu_item_id, name, price, quantity, notes) VALUES
(1, 7,  'Classic Burger',     13.99, 2, ''),
(1, 17, 'Fresh Lemonade',     4.99,  2, 'No ice'),
(2, 10, 'Margherita Pizza',   14.99, 1, 'Extra cheese'),
(2, 5,  'Beef Steak',         28.99, 2, 'Medium rare'),
(2, 18, 'Iced Coffee',        5.99,  3, ''),
(3, 13, 'Spaghetti Carbonara',15.99, 2, ''),
(3, 15, 'Chocolate Cake',     7.99,  2, 'Birthday candles please'),
(4, 4,  'Grilled Chicken',    18.99, 1, ''),
(4, 1,  'Garden Salad',       8.99,  1, 'Dressing on the side');
