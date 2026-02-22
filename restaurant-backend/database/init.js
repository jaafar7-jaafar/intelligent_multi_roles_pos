require('dotenv').config();
const mysql  = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function initDatabase() {
  let connection;

  try {
    console.log('🔌 Connecting to MySQL...');

    const DB_NAME = process.env.DB_NAME || 'restopos_db';

    // Connect directly to the new database (already created in phpMyAdmin)
    connection = await mysql.createConnection({
      host:           process.env.DB_HOST || 'localhost',
      user:           process.env.DB_USER || 'root',
      password:       process.env.DB_PASSWORD || '',
      database:       DB_NAME,
      connectTimeout: 60000,
    });

    console.log('✅ Connected to MySQL!');

    // Create tables
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        name       VARCHAR(100) NOT NULL,
        email      VARCHAR(150) NOT NULL UNIQUE,
        password   VARCHAR(255) NOT NULL,
        role       ENUM('admin','waiter','kitchen') NOT NULL DEFAULT 'waiter',
        active     BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Table: users');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        name       VARCHAR(100) NOT NULL,
        icon       VARCHAR(10) DEFAULT '🍽️',
        color      VARCHAR(100) DEFAULT 'bg-gray-100 text-gray-700',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Table: categories');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        name        VARCHAR(150) NOT NULL,
        description TEXT,
        price       DECIMAL(10,2) NOT NULL,
        category_id INT NOT NULL,
        available   BOOLEAN DEFAULT TRUE,
        image       VARCHAR(500),
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Table: menu_items');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS tables_layout (
        id     INT AUTO_INCREMENT PRIMARY KEY,
        name   VARCHAR(50) NOT NULL,
        seats  INT DEFAULT 4,
        status ENUM('free','occupied') DEFAULT 'free'
      )
    `);
    console.log('✅ Table: tables_layout');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        table_id    INT NOT NULL,
        table_name  VARCHAR(50),
        waiter_name VARCHAR(100),
        status      ENUM('pending','preparing','ready','completed') DEFAULT 'pending',
        total       DECIMAL(10,2) DEFAULT 0.00,
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (table_id) REFERENCES tables_layout(id)
      )
    `);
    console.log('✅ Table: orders');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        order_id     INT NOT NULL,
        menu_item_id INT NOT NULL,
        name         VARCHAR(150) NOT NULL,
        price        DECIMAL(10,2) NOT NULL,
        quantity     INT NOT NULL DEFAULT 1,
        notes        TEXT,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
      )
    `);
    console.log('✅ Table: order_items');

    // Insert users with hashed passwords
    const hash = await bcrypt.hash('123456', 10);

    await connection.execute(
      `INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')`,
      ['Admin User', 'admin@demo.com', hash]
    );
    await connection.execute(
      `INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, 'waiter')`,
      ['John Waiter', 'waiter@demo.com', hash]
    );
    await connection.execute(
      `INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, 'kitchen')`,
      ['Mike Kitchen', 'kitchen@demo.com', hash]
    );
    console.log('✅ Users inserted (password: 123456)');

    // Insert categories
    const categories = [
      ['Starters',    '🥗', 'bg-green-100 text-green-700'],
      ['Main Course', '🍽️', 'bg-blue-100 text-blue-700'],
      ['Burgers',     '🍔', 'bg-yellow-100 text-yellow-700'],
      ['Pizza',       '🍕', 'bg-red-100 text-red-700'],
      ['Pasta',       '🍝', 'bg-orange-100 text-orange-700'],
      ['Desserts',    '🍰', 'bg-pink-100 text-pink-700'],
      ['Drinks',      '🥤', 'bg-cyan-100 text-cyan-700'],
    ];
    for (const [name, icon, color] of categories) {
      await connection.execute(
        'INSERT IGNORE INTO categories (name, icon, color) VALUES (?, ?, ?)',
        [name, icon, color]
      );
    }
    console.log('✅ Categories inserted');

    // Insert menu items
    const menuItems = [
      ['Garden Salad',        'Fresh mixed greens with vinaigrette',     8.99,  1, 1, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=200&fit=crop'],
      ['Soup of the Day',     'Chefs daily homemade soup',               6.99,  1, 1, 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=300&h=200&fit=crop'],
      ['Bruschetta',          'Toasted bread with tomatoes and basil',   9.50,  1, 1, 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=300&h=200&fit=crop'],
      ['Grilled Chicken',     'Herb-marinated grilled chicken breast',   18.99, 2, 1, 'https://images.unsplash.com/photo-1598103442097-8b74394b95c3?w=300&h=200&fit=crop'],
      ['Beef Steak',          '8oz sirloin steak with sides',            28.99, 2, 1, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop'],
      ['Salmon Fillet',       'Pan-seared Atlantic salmon',              24.99, 2, 0, 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=300&h=200&fit=crop'],
      ['Classic Burger',      'Beef patty with lettuce, tomato, cheese', 13.99, 3, 1, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=200&fit=crop'],
      ['BBQ Burger',          'Smoky BBQ sauce with crispy onion rings', 15.99, 3, 1, 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=300&h=200&fit=crop'],
      ['Veggie Burger',       'Plant-based patty with avocado',          12.99, 3, 1, 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=300&h=200&fit=crop'],
      ['Margherita Pizza',    'Classic tomato, mozzarella, basil',       14.99, 4, 1, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300&h=200&fit=crop'],
      ['Pepperoni Pizza',     'Loaded with premium pepperoni',           16.99, 4, 1, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&h=200&fit=crop'],
      ['BBQ Chicken Pizza',   'Grilled chicken, BBQ sauce, red onion',   17.99, 4, 1, 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=300&h=200&fit=crop'],
      ['Spaghetti Carbonara', 'Creamy sauce with pancetta and egg',      15.99, 5, 1, 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=300&h=200&fit=crop'],
      ['Penne Arrabbiata',    'Spicy tomato sauce with garlic',          13.99, 5, 1, 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=300&h=200&fit=crop'],
      ['Chocolate Cake',      'Rich dark chocolate layer cake',          7.99,  6, 1, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=200&fit=crop'],
      ['Tiramisu',            'Classic Italian coffee dessert',          8.99,  6, 1, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=200&fit=crop'],
      ['Fresh Lemonade',      'Freshly squeezed with mint',              4.99,  7, 1, 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=300&h=200&fit=crop'],
      ['Iced Coffee',         'Cold brew over ice with cream',           5.99,  7, 1, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&h=200&fit=crop'],
      ['Mango Smoothie',      'Fresh mango blended with yogurt',         6.99,  7, 0, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=300&h=200&fit=crop'],
    ];
    for (const [name, description, price, category_id, available, image] of menuItems) {
      await connection.execute(
        'INSERT IGNORE INTO menu_items (name, description, price, category_id, available, image) VALUES (?, ?, ?, ?, ?, ?)',
        [name, description, price, category_id, available, image]
      );
    }
    console.log('✅ Menu items inserted');

    // Insert tables
    const tables = [
      ['Table 1', 2, 'free'],     ['Table 2', 4, 'occupied'],
      ['Table 3', 4, 'free'],     ['Table 4', 6, 'occupied'],
      ['Table 5', 2, 'free'],     ['Table 6', 8, 'free'],
      ['Table 7', 4, 'occupied'], ['Table 8', 4, 'free'],
      ['Table 9', 6, 'free'],     ['Table 10', 2, 'occupied'],
      ['Table 11', 4, 'free'],    ['Table 12', 8, 'free'],
    ];
    for (const [name, seats, status] of tables) {
      await connection.execute(
        'INSERT IGNORE INTO tables_layout (name, seats, status) VALUES (?, ?, ?)',
        [name, seats, status]
      );
    }
    console.log('✅ Tables inserted');

    // Insert orders
    const orders = [
      [2,  'Table 2',  'John Waiter', 'ready',     37.96],
      [4,  'Table 4',  'John Waiter', 'preparing', 90.94],
      [7,  'Table 7',  'John Waiter', 'pending',   47.96],
      [10, 'Table 10', 'John Waiter', 'pending',   27.98],
    ];
    for (const [table_id, table_name, waiter_name, status, total] of orders) {
      await connection.execute(
        'INSERT IGNORE INTO orders (table_id, table_name, waiter_name, status, total) VALUES (?, ?, ?, ?, ?)',
        [table_id, table_name, waiter_name, status, total]
      );
    }
    console.log('✅ Orders inserted');

    // Insert order items
    const orderItems = [
      [1, 7,  'Classic Burger',      13.99, 2, ''],
      [1, 17, 'Fresh Lemonade',      4.99,  2, 'No ice'],
      [2, 10, 'Margherita Pizza',    14.99, 1, 'Extra cheese'],
      [2, 5,  'Beef Steak',          28.99, 2, 'Medium rare'],
      [2, 18, 'Iced Coffee',         5.99,  3, ''],
      [3, 13, 'Spaghetti Carbonara', 15.99, 2, ''],
      [3, 15, 'Chocolate Cake',      7.99,  2, 'Birthday candles please'],
      [4, 4,  'Grilled Chicken',     18.99, 1, ''],
      [4, 1,  'Garden Salad',        8.99,  1, 'Dressing on the side'],
    ];
    for (const [order_id, menu_item_id, name, price, quantity, notes] of orderItems) {
      await connection.execute(
        'INSERT IGNORE INTO order_items (order_id, menu_item_id, name, price, quantity, notes) VALUES (?, ?, ?, ?, ?, ?)',
        [order_id, menu_item_id, name, price, quantity, notes]
      );
    }
    console.log('✅ Order items inserted');

    console.log('\n🎉 Database setup complete!');
    console.log('👉 Now run: npm run dev');
    console.log('   admin@demo.com   / 123456');
    console.log('   waiter@demo.com  / 123456');
    console.log('   kitchen@demo.com / 123456');

  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);

  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

initDatabase().catch(console.error);