const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Middleware for security and parsing
// In a real secure app, we would use 'helmet' here for HTTP headers
app.use(express.json());
app.use(express.static(__dirname));

// --- Activity 2: Mettre en place une base de données relationnelle ---
const db = new sqlite3.Database('./tasks.db', (err) => {
    if (err) console.error(err.message);
    console.log('Connected to the SQLite database.');
});

db.serialize(() => {
    // Create Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lastname TEXT,
        firstname TEXT,
        gsm TEXT,
        email TEXT UNIQUE,
        address TEXT,
        password_hash TEXT,
        role TEXT DEFAULT 'user',
        is_active BOOLEAN DEFAULT 1
    )`);

    // Create Reviews table
    db.run(`CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author TEXT,
        content TEXT,
        rating INTEGER,
        is_validated BOOLEAN DEFAULT 0
    )`);

    // Create Menus table
    db.run(`CREATE TABLE IF NOT EXISTS menus (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        description TEXT,
        theme TEXT,
        min_people INTEGER,
        price REAL,
        conditions TEXT,
        diet TEXT,
        stock INTEGER,
        images TEXT
    )`);

    // Create Dishes table
    db.run(`CREATE TABLE IF NOT EXISTS dishes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        type TEXT,
        allergens TEXT
    )`);

    // Create Menu_Dishes relationship
    db.run(`CREATE TABLE IF NOT EXISTS menu_dishes (menu_id INTEGER, dish_id INTEGER)`);

    // Create Orders table
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        menu_id INTEGER,
        date TEXT,
        time TEXT,
        address TEXT,
        city TEXT,
        distance REAL,
        people INTEGER,
        total_price REAL,
        status TEXT DEFAULT 'created',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(menu_id) REFERENCES menus(id)
    )`);

    // Create Order Logs table
    db.run(`CREATE TABLE IF NOT EXISTS order_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        status TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(order_id) REFERENCES orders(id)
    )`);

    // Seed data if empty (for demonstration)
    db.get("SELECT count(*) as count FROM reviews", (err, row) => {
        if (row && row.count === 0) {
            const stmt = db.prepare("INSERT INTO reviews (author, content, rating, is_validated) VALUES (?, ?, ?, ?)");
            stmt.run("Jean Dupont", "Un repas de Noël inoubliable, merci Julie et José !", 5, 1);
            stmt.run("Marie Curie", "Service impeccable et plats délicieux.", 5, 1);
            stmt.run("Anonyme", "Je n'ai pas aimé.", 2, 0); // Not validated, should not appear
            stmt.finalize();
            console.log("Database seeded with initial reviews.");
        }
    });

    // Seed Menus if empty
    db.get("SELECT count(*) as count FROM menus", (err, row) => {
        if (row && row.count === 0) {
            const m = db.prepare("INSERT INTO menus (title, description, theme, min_people, price, conditions, diet, stock, images) VALUES (?,?,?,?,?,?,?,?,?)");
            m.run("Noël Tradition", "Un repas féerique.", "Noël", 4, 120, "Commander 48h avant", "Classique", 10, JSON.stringify(["https://placehold.co/400x300?text=Noel+1", "https://placehold.co/400x300?text=Noel+2", "https://placehold.co/400x300?text=Noel+3"]));
            m.run("Pâques Végé", "Célébrez le printemps.", "Pâques", 2, 50, "A conserver au frais", "Végétarien", 5, JSON.stringify(["https://placehold.co/400x300?text=Paques"]));
            m.run("Gala Vegan", "Une soirée d'exception.", "Évènement", 10, 350, "Acompte 30% requis", "Vegan", 3, JSON.stringify(["https://placehold.co/400x300?text=Gala"]));
            // Requirement: "vous pouvez alimenter d’avantage cette catégorie"
            m.run("Déjeuner Léger", "Idéal pour le midi.", "Classique", 5, 25, "Pas de condition", "Sans Gluten", 20, JSON.stringify(["https://placehold.co/400x300?text=GlutenFree"]));
            m.finalize();

            const d = db.prepare("INSERT INTO dishes (name, type, allergens) VALUES (?,?,?)");
            d.run("Foie Gras", "Entrée", "Gluten"); // 1
            d.run("Dinde aux marrons", "Plat", "Aucun"); // 2
            d.run("Bûche Glacée", "Dessert", "Lactose"); // 3
            d.run("Salade Printanière", "Entrée", "Aucun"); // 4
            d.run("Steak de Soja", "Plat", "Soja"); // 5
            d.run("Sorbet Citron", "Dessert", "Aucun"); // 6 (Shared Dish)
            d.finalize();

            const md = db.prepare("INSERT INTO menu_dishes (menu_id, dish_id) VALUES (?,?)");
            md.run(1, 1); md.run(1, 2); md.run(1, 3); // Menu 1 dishes
            md.run(2, 4); md.run(2, 5); md.run(2, 6); // Menu 2 dishes
            md.run(3, 4); md.run(3, 5); md.run(3, 6); // Menu 3 shares dishes with Menu 2
            md.run(4, 4); md.run(4, 6); // Menu 4 shares dishes with Menu 2 & 3
            md.finalize();
        }
    });

    // Seed Admin Account (José)
    db.get("SELECT id FROM users WHERE email = ?", ['jose@viteetgourmand.com'], (err, row) => {
        if (!row) {
            const hash = crypto.createHash('sha256').update('admin123').digest('hex');
            db.run(`INSERT INTO users (lastname, firstname, email, password_hash, role, is_active) 
                    VALUES ('Gourmand', 'José', 'jose@viteetgourmand.com', ?, 'admin', 1)`, [hash]);
            console.log("Admin account created.");
        }
    });
});

// --- Activity 2: Développer des composants métier coté serveur ---

// GET: Retrieve validated reviews
app.get('/api/reviews', (req, res) => {
    // --- Activity 2: Développer des composants d'accès aux données SQL ---
    db.all("SELECT * FROM reviews WHERE is_validated = 1", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// GET: Retrieve all menus with details
app.get('/api/menus', (req, res) => {
    const sql = `
        SELECT m.*, d.name as dish_name, d.type as dish_type, d.allergens 
        FROM menus m
        LEFT JOIN menu_dishes md ON m.id = md.menu_id
        LEFT JOIN dishes d ON md.dish_id = d.id
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Group dishes by menu
        const menus = {};
        rows.forEach(row => {
            if (!menus[row.id]) {
                menus[row.id] = { ...row, dishes: [] };
                // Remove flat dish properties from the parent object
                delete menus[row.id].dish_name;
                delete menus[row.id].dish_type;
                delete menus[row.id].allergens;
            }
            if (row.dish_name) {
                menus[row.id].dishes.push({
                    name: row.dish_name,
                    type: row.dish_type,
                    allergens: row.allergens
                });
            }
        });
        res.json({ data: Object.values(menus) });
    });
});

// --- Admin API ---

// GET: Retrieve all dishes (for admin selection)
app.get('/api/dishes', (req, res) => {
    db.all("SELECT * FROM dishes", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// --- Admin: Employee Management ---

// GET: List Employees
app.get('/api/admin/employees', (req, res) => {
    db.all("SELECT id, lastname, firstname, email, is_active FROM users WHERE role = 'employee'", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// POST: Create Employee
app.post('/api/admin/employees', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });

    const hash = hashPassword(password);
    // Default values for other fields
    const sql = `INSERT INTO users (lastname, firstname, email, password_hash, role, is_active) VALUES ('Employé', 'Nouveau', ?, ?, 'employee', 1)`;
    
    db.run(sql, [email, hash], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // Simulate Email Notification (No password included)
        console.log(`[EMAIL] To: ${email} - Subject: Compte Employé Créé. Veuillez contacter l'administrateur pour vos identifiants.`);
        
        res.status(201).json({ message: "Employee created" });
    });
});

// PUT: Toggle Employee Status (Disable/Enable)
app.put('/api/admin/employees/:id/status', (req, res) => {
    const { is_active } = req.body;
    db.run("UPDATE users SET is_active = ? WHERE id = ?", [is_active, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Status updated" });
    });
});

// --- Admin: Statistics (NoSQL Simulation) ---
const STATS_FILE = './stats.json';

// Helper to read NoSQL stats
function readStats() {
    if (!fs.existsSync(STATS_FILE)) return { menu_orders: {} };
    return JSON.parse(fs.readFileSync(STATS_FILE));
}

// Helper to update NoSQL stats
function updateStats(menuId) {
    const stats = readStats();
    if (!stats.menu_orders[menuId]) stats.menu_orders[menuId] = 0;
    stats.menu_orders[menuId]++;
    fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2));
}

// GET: Stats for Chart
app.get('/api/admin/stats', (req, res) => {
    const stats = readStats();
    // Join with menu titles for display
    db.all("SELECT id, title FROM menus", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const chartData = rows.map(m => ({
            title: m.title,
            count: stats.menu_orders[m.id] || 0
        }));
        res.json({ data: chartData });
    });
});

// GET: Turnover (SQL)
app.get('/api/admin/turnover', (req, res) => {
    const { menu_id, start_date, end_date } = req.query;
    let sql = `SELECT m.title, SUM(o.total_price) as turnover, COUNT(o.id) as count 
               FROM orders o JOIN menus m ON o.menu_id = m.id 
               WHERE o.status != 'cancelled'`;
    const params = [];

    if (menu_id) {
        sql += ` AND o.menu_id = ?`;
        params.push(menu_id);
    }
    if (start_date) {
        sql += ` AND o.date >= ?`;
        params.push(start_date);
    }
    if (end_date) {
        sql += ` AND o.date <= ?`;
        params.push(end_date);
    }

    sql += ` GROUP BY m.id`;

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// POST: Create a new menu
app.post('/api/menus', (req, res) => {
    const { title, description, theme, min_people, price, conditions, diet, stock, images, dish_ids } = req.body;
    
    if (!title || !price) return res.status(400).json({ error: "Title and Price are required" });

    const sqlMenu = `INSERT INTO menus (title, description, theme, min_people, price, conditions, diet, stock, images) VALUES (?,?,?,?,?,?,?,?,?)`;
    const params = [title, description, theme, min_people, price, conditions, diet, stock, JSON.stringify(images || [])];

    db.run(sqlMenu, params, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        const menuId = this.lastID;

        // Link dishes
        if (dish_ids && Array.isArray(dish_ids)) {
            const placeholders = dish_ids.map(() => '(?,?)').join(',');
            const values = [];
            dish_ids.forEach(dishId => values.push(menuId, dishId));
            
            if (placeholders.length > 0) {
                db.run(`INSERT INTO menu_dishes (menu_id, dish_id) VALUES ${placeholders}`, values);
            }
        }
        res.status(201).json({ message: "Menu created", id: menuId });
    });
});

// DELETE: Delete a menu
app.delete('/api/menus/:id', (req, res) => {
    const id = req.params.id;
    db.run("DELETE FROM menus WHERE id = ?", id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        db.run("DELETE FROM menu_dishes WHERE menu_id = ?", id);
        res.json({ message: "Menu deleted" });
    });
});

// --- Order Management ---

// POST: Create Order
app.post('/api/orders', (req, res) => {
    const { user_id, menu_id, date, time, address, city, distance, people, total_price } = req.body;
    
    const sql = `INSERT INTO orders (user_id, menu_id, date, time, address, city, distance, people, total_price) VALUES (?,?,?,?,?,?,?,?,?)`;
    db.run(sql, [user_id, menu_id, date, time, address, city, distance, people, total_price], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        const orderId = this.lastID;
        
        // Log creation
        db.run(`INSERT INTO order_logs (order_id, status) VALUES (?, 'created')`, [orderId]);
        
        // Simulate Email
        console.log(`[EMAIL] Order #${orderId} confirmed for User ${user_id}. Total: ${total_price}€`);
        
        // Update NoSQL Stats
        updateStats(menu_id);
        
        res.status(201).json({ message: "Order created", id: orderId });
    });
});

// GET: Get User Orders
app.get('/api/orders', (req, res) => {
    const userId = req.query.user_id;
    if (!userId) return res.status(400).json({ error: "User ID required" });

    const sql = `
        SELECT o.*, m.title as menu_title 
        FROM orders o 
        JOIN menus m ON o.menu_id = m.id 
        WHERE o.user_id = ? 
        ORDER BY o.created_at DESC
    `;
    db.all(sql, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// GET: Get Single Order (for editing)
app.get('/api/orders/:id', (req, res) => {
    const sql = `
        SELECT o.*, m.title as menu_title, m.price as menu_price, m.min_people 
        FROM orders o 
        JOIN menus m ON o.menu_id = m.id 
        WHERE o.id = ?
    `;
    db.get(sql, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "Order not found" });
        res.json({ data: row });
    });
});

// GET: Get Order Logs
app.get('/api/orders/:id/logs', (req, res) => {
    db.all("SELECT * FROM order_logs WHERE order_id = ? ORDER BY timestamp DESC", [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// PUT: Update Order (Modify)
app.put('/api/orders/:id', (req, res) => {
    const { date, time, address, city, distance, people, total_price } = req.body;
    const id = req.params.id;

    // Check status first
    db.get("SELECT status FROM orders WHERE id = ?", [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "Order not found" });
        if (row.status === 'accepted' || row.status === 'completed') {
            return res.status(403).json({ error: "Cannot modify accepted or completed orders" });
        }

        const sql = `UPDATE orders SET date=?, time=?, address=?, city=?, distance=?, people=?, total_price=? WHERE id=?`;
        db.run(sql, [date, time, address, city, distance, people, total_price, id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            
            // Log modification
            db.run(`INSERT INTO order_logs (order_id, status) VALUES (?, 'modified')`, [id]);
            res.json({ message: "Order updated" });
        });
    });
});

// DELETE: Cancel Order
app.delete('/api/orders/:id', (req, res) => {
    const id = req.params.id;
    
    db.get("SELECT status FROM orders WHERE id = ?", [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "Order not found" });
        if (row.status === 'accepted') {
            return res.status(403).json({ error: "Cannot cancel accepted orders" });
        }

        const sql = `UPDATE orders SET status='cancelled' WHERE id=?`;
        db.run(sql, [id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            
            db.run(`INSERT INTO order_logs (order_id, status) VALUES (?, 'cancelled')`, [id]);
            res.json({ message: "Order cancelled" });
        });
    });
});

// --- Authentication & User Management ---

function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// POST: Register
app.post('/api/register', (req, res) => {
    const { lastname, firstname, gsm, email, address, password } = req.body;
    
    // Basic validation is done on client, but good to have here too
    if (!email || !password) return res.status(400).json({ error: "Missing fields" });

    const hash = hashPassword(password);
    const sql = `INSERT INTO users (lastname, firstname, gsm, email, address, password_hash) VALUES (?,?,?,?,?,?)`;
    
    db.run(sql, [lastname, firstname, gsm, email, address, hash], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: "Email already exists" });
            }
            return res.status(500).json({ error: err.message });
        }
        // Simulate sending welcome email
        console.log(`[EMAIL] Welcome email sent to ${email}`);
        res.status(201).json({ message: "Account created successfully" });
    });
});

// POST: Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const hash = hashPassword(password);
    
    db.get("SELECT id, email, role, is_active FROM users WHERE email = ? AND password_hash = ?", [email, hash], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(401).json({ error: "Invalid credentials" });
        if (row.is_active === 0) return res.status(403).json({ error: "Account disabled. Contact administrator." });
        res.json({ message: "Login successful", user: row });
    });
});

// PUT: Update User Info
app.put('/api/users/:id', (req, res) => {
    const { lastname, firstname, gsm, address } = req.body;
    const id = req.params.id;
    
    const sql = `UPDATE users SET lastname=?, firstname=?, gsm=?, address=? WHERE id=?`;
    db.run(sql, [lastname, firstname, gsm, address, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "User info updated" });
    });
});

// POST: Add Review (Feedback)
app.post('/api/reviews', (req, res) => {
    const { author, content, rating } = req.body;
    const sql = "INSERT INTO reviews (author, content, rating, is_validated) VALUES (?, ?, ?, 0)";
    db.run(sql, [author, content, rating], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: "Review added" });
    });
});

// POST: Forgot Password
app.post('/api/forgot-password', (req, res) => {
    const { email } = req.body;
    // Simulate sending reset link
    console.log(`[EMAIL] Password reset link sent to ${email}`);
    res.json({ message: "If the email exists, a reset link has been sent." });
});

// POST: Contact Form
app.post('/api/contact', (req, res) => {
    const { email, title, description } = req.body;
    // Simulate sending email to company
    console.log(`[CONTACT] From: ${email} | Subject: ${title} | Message: ${description}`);
    res.json({ message: "Message sent successfully" });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});