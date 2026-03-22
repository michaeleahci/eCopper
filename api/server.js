const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'your-secret-key-change-in-production';

app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const db = new sqlite3.Database('./ecopper.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user',
    email TEXT,
    phone TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    price REAL,
    stock INTEGER,
    category_id INTEGER,
    image TEXT,
    specifications TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total_amount REAL,
    status TEXT DEFAULT 'pending',
    shipping_address TEXT,
    contact_info TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  )`);

  db.get("SELECT COUNT(*) as count FROM users WHERE username = 'admin'", (err, row) => {
    if (row.count === 0) {
      const hashedPassword = bcrypt.hashSync('admin123', 10);
      db.run("INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)", 
        ['admin', hashedPassword, 'admin', 'admin@ecopper.com']);
    }
  });

  db.get("SELECT COUNT(*) as count FROM categories", (err, row) => {
    if (row.count === 0) {
      const categories = [
        ['铜管', '各种规格的铜管产品'],
        ['铜板', '优质铜板材料'],
        ['铜棒', '高精度铜棒'],
        ['铜线', '各类铜线产品'],
        ['铜型材', '定制铜型材']
      ];
      const stmt = db.prepare("INSERT INTO categories (name, description) VALUES (?, ?)");
      categories.forEach(cat => stmt.run(cat));
      stmt.finalize();
    }
  });

  db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (row.count === 0) {
      const products = [
        ['T2紫铜管', '高品质紫铜管，适用于空调、制冷设备', 58.5, 1000, 1, '/uploads/copper-pipe.jpg', '{"diameter":"15mm","thickness":"1mm","length":"6m"}'],
        ['H62黄铜板', '优质黄铜板，耐腐蚀，易加工', 45.0, 500, 2, '/uploads/copper-plate.jpg', '{"thickness":"2mm","width":"1000mm","length":"2000mm"}'],
        ['紫铜棒', '高精度紫铜棒，用于工业制造', 62.0, 800, 3, '/uploads/copper-rod.jpg', '{"diameter":"20mm","length":"3m"}'],
        ['漆包铜线', '优质漆包铜线，电机专用', 75.0, 2000, 4, '/uploads/copper-wire.jpg', '{"diameter":"0.5mm","weight":"5kg"}'],
        ['铜型材', '定制铜型材，可按需求加工', 80.0, 300, 5, '/uploads/copper-profile.jpg', '{"custom":"true"}']
      ];
      const stmt = db.prepare("INSERT INTO products (name, description, price, stock, category_id, image, specifications) VALUES (?, ?, ?, ?, ?, ?, ?)");
      products.forEach(prod => stmt.run(prod));
      stmt.finalize();
    }
  });
});

app.get('/api/categories', (req, res) => {
  db.all("SELECT * FROM categories", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/products', (req, res) => {
  const { category_id, search } = req.query;
  let query = "SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1";
  const params = [];
  
  if (category_id) {
    query += " AND p.category_id = ?";
    params.push(category_id);
  }
  
  if (search) {
    query += " AND (p.name LIKE ? OR p.description LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/products/:id', (req, res) => {
  db.get("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: '产品不存在' });
    res.json(row);
  });
});

app.post('/api/auth/register', (req, res) => {
  const { username, password, email, phone, address } = req.body;
  const hashedPassword = bcrypt.hashSync(password, 10);
  
  db.run("INSERT INTO users (username, password, email, phone, address) VALUES (?, ?, ?, ?, ?)", 
    [username, hashedPassword, email, phone, address], function(err) {
    if (err) return res.status(400).json({ error: '用户名已存在' });
    const token = jwt.sign({ id: this.lastID, username, role: 'user' }, JWT_SECRET);
    res.json({ token, user: { id: this.lastID, username, role: 'user', email } });
  });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: '用户不存在' });
    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: '密码错误' });
    }
    
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role, email: user.email } });
  });
});

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: '未登录' });
  
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: '无效的token' });
  }
};

const adminAuth = (req, res, next) => {
  authenticate(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: '需要管理员权限' });
    }
    next();
  });
};

app.post('/api/orders', authenticate, (req, res) => {
  const { items, total_amount, shipping_address, contact_info } = req.body;
  
  db.run("INSERT INTO orders (user_id, total_amount, shipping_address, contact_info) VALUES (?, ?, ?, ?)",
    [req.user.id, total_amount, shipping_address, contact_info], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    
    const orderId = this.lastID;
    const stmt = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
    items.forEach(item => stmt.run([orderId, item.product_id, item.quantity, item.price]));
    stmt.finalize();
    
    res.json({ id: orderId, message: '订单创建成功' });
  });
});

app.get('/api/orders', authenticate, (req, res) => {
  const query = req.user.role === 'admin' 
    ? "SELECT o.*, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC"
    : "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC";
  const params = req.user.role === 'admin' ? [] : [req.user.id];
  
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/orders/:id', authenticate, (req, res) => {
  db.get("SELECT * FROM orders WHERE id = ?", [req.params.id], (err, order) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!order) return res.status(404).json({ error: '订单不存在' });
    
    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权访问' });
    }
    
    db.all("SELECT oi.*, p.name, p.image FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?", 
      [req.params.id], (err, items) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ...order, items });
    });
  });
});

app.put('/api/admin/orders/:id/status', adminAuth, (req, res) => {
  const { status } = req.body;
  db.run("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '订单状态更新成功' });
  });
});

app.get('/api/admin/products', adminAuth, (req, res) => {
  db.all("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/admin/products', adminAuth, (req, res) => {
  const { name, description, price, stock, category_id, image, specifications } = req.body;
  db.run("INSERT INTO products (name, description, price, stock, category_id, image, specifications) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [name, description, price, stock, category_id, image, JSON.stringify(specifications)], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, message: '产品创建成功' });
  });
});

app.put('/api/admin/products/:id', adminAuth, (req, res) => {
  const { name, description, price, stock, category_id, image, specifications } = req.body;
  db.run("UPDATE products SET name=?, description=?, price=?, stock=?, category_id=?, image=?, specifications=? WHERE id=?",
    [name, description, price, stock, category_id, image, JSON.stringify(specifications), req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '产品更新成功' });
  });
});

app.delete('/api/admin/products/:id', adminAuth, (req, res) => {
  db.run("DELETE FROM products WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '产品删除成功' });
  });
});

app.get('/api/admin/categories', adminAuth, (req, res) => {
  db.all("SELECT * FROM categories", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/admin/categories', adminAuth, (req, res) => {
  const { name, description } = req.body;
  db.run("INSERT INTO categories (name, description) VALUES (?, ?)", [name, description], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, message: '分类创建成功' });
  });
});

app.put('/api/admin/categories/:id', adminAuth, (req, res) => {
  const { name, description } = req.body;
  db.run("UPDATE categories SET name=?, description=? WHERE id=?", [name, description, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '分类更新成功' });
  });
});

app.delete('/api/admin/categories/:id', adminAuth, (req, res) => {
  db.run("DELETE FROM categories WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '分类删除成功' });
  });
});

app.get('/api/admin/stats', adminAuth, (req, res) => {
  const stats = {};
  db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    stats.products = row.count;
    db.get("SELECT COUNT(*) as count FROM orders", (err, row) => {
      stats.orders = row.count;
      db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
        stats.users = row.count;
        db.get("SELECT SUM(total_amount) as total FROM orders WHERE status NOT IN ('cancelled')", (err, row) => {
          stats.revenue = row.total || 0;
          res.json(stats);
        });
      });
    });
  });
});

app.listen(PORT, () => {
  console.log(`API服务器运行在 http://localhost:${PORT}`);
});
