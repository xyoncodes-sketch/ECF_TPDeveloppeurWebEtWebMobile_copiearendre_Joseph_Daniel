-- Création des tables pour l'application Vite & Gourmand

-- Table des Utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lastname TEXT,
    firstname TEXT,
    gsm TEXT,
    email TEXT UNIQUE,
    address TEXT,
    password_hash TEXT,
    role TEXT DEFAULT 'user', -- 'user', 'employee', 'admin'
    is_active BOOLEAN DEFAULT 1
);

-- Table des Avis Clients
CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT,
    content TEXT,
    rating INTEGER,
    is_validated BOOLEAN DEFAULT 0
);

-- Table des Menus
CREATE TABLE IF NOT EXISTS menus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    theme TEXT,
    min_people INTEGER,
    price REAL,
    conditions TEXT,
    diet TEXT,
    stock INTEGER,
    images TEXT -- Stocké au format JSON
);

-- Table des Plats
CREATE TABLE IF NOT EXISTS dishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    type TEXT, -- 'Entrée', 'Plat', 'Dessert'
    allergens TEXT
);

-- Table de liaison Menus <-> Plats
CREATE TABLE IF NOT EXISTS menu_dishes (
    menu_id INTEGER,
    dish_id INTEGER,
    FOREIGN KEY(menu_id) REFERENCES menus(id),
    FOREIGN KEY(dish_id) REFERENCES dishes(id)
);

-- Table des Commandes
CREATE TABLE IF NOT EXISTS orders (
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
    status TEXT DEFAULT 'created', -- 'created', 'accepted', 'completed', 'cancelled'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(menu_id) REFERENCES menus(id)
);

-- Table des Logs de Commandes (Historique)
CREATE TABLE IF NOT EXISTS order_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    status TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(order_id) REFERENCES orders(id)
);