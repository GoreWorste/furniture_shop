-- Скрипт инициализации БД (курсовой проект)
-- Использование: psql -U furniture_admin -d furniture_db -f init.sql

DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO furniture_admin;
GRANT ALL ON SCHEMA public TO public;

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(50) UNIQUE NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    is_locked BOOLEAN DEFAULT FALSE,
    address VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE client_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    address TEXT,
    first_order TIMESTAMP,
    note TEXT
);

CREATE TABLE furniture_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    base_price DECIMAL(10,2) NOT NULL,
    description TEXT
);

CREATE TABLE order_statuses (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    sort_order INTEGER DEFAULT 0
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES users(id),
    master_id INTEGER REFERENCES users(id),
    category_id INTEGER REFERENCES furniture_categories(id),
    furniture_type VARCHAR(150) NOT NULL,
    defect_desc VARCHAR(1000) NOT NULL,
    pickup_address TEXT,
    delivery_address TEXT,
    self_delivery BOOLEAN DEFAULT FALSE,
    repair_price DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    desired_date TIMESTAMP,
    completed_date TIMESTAMP,
    status_id INTEGER NOT NULL REFERENCES order_statuses(id),
    total_cost DECIMAL(10,2) DEFAULT 0,
    is_paid BOOLEAN DEFAULT FALSE
);

CREATE TABLE materials (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    article VARCHAR(100) UNIQUE NOT NULL,
    unit VARCHAR(20) NOT NULL,
    quantity FLOAT DEFAULT 0,
    purchase_price DECIMAL(10,2) NOT NULL,
    min_stock FLOAT DEFAULT 0
);

CREATE TABLE material_writeoffs (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    material_id INTEGER NOT NULL REFERENCES materials(id),
    quantity FLOAT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE status_history (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status_id INTEGER NOT NULL REFERENCES order_statuses(id),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    changed_by INTEGER REFERENCES users(id)
);

CREATE TABLE photos (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    path VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP
);

CREATE TABLE order_reviews (
    id SERIAL PRIMARY KEY,
    order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    amount DECIMAL(10,2) NOT NULL,
    paid_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO roles (code, name, description) VALUES
('ADMIN', 'Администратор', 'Полный доступ'),
('MASTER', 'Мастер', 'Работа с заказами'),
('CLIENT', 'Клиент', 'Доступ к своим заказам');

INSERT INTO order_statuses (code, name, sort_order) VALUES
('NEW', 'Новый', 1),
('PENDING', 'Ожидает', 2),
('IN_PROGRESS', 'В работе', 3),
('COMPLETED', 'Выполнен', 4),
('CANCELLED', 'Отменен', 5);

INSERT INTO furniture_categories (id, name, base_price, description) VALUES
(1, 'Диван', 5000, 'Ремонт диванов'),
(2, 'Кресло', 3000, 'Ремонт кресел'),
(3, 'Шкаф', 4000, 'Ремонт шкафов'),
(4, 'Стол', 2500, 'Ремонт столов'),
(5, 'Кровать', 6000, 'Ремонт кроватей'),
(6, 'Другое', 3500, 'Прочая мебель');
