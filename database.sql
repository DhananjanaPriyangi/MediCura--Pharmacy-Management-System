CREATE DATABASE IF NOT EXISTS medicura CHARACTER SET utf8mb4;
USE medicura;
CREATE TABLE users (user_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) NOT NULL, email VARCHAR(120) NOT NULL UNIQUE, password VARCHAR(255) NOT NULL, role ENUM('Admin','Pharmacist','Cashier','Inventory') NOT NULL);
CREATE TABLE categories (category_id INT AUTO_INCREMENT PRIMARY KEY, category_name VARCHAR(60) NOT NULL UNIQUE);
CREATE TABLE medicines (medicine_id INT AUTO_INCREMENT PRIMARY KEY, category_id INT NOT NULL, name VARCHAR(100) NOT NULL, brand VARCHAR(100), strength VARCHAR(30), form VARCHAR(30), price DECIMAL(10,2) NOT NULL, min_stock INT NOT NULL DEFAULT 0, needs_prescription TINYINT(1) NOT NULL DEFAULT 0, active TINYINT(1) NOT NULL DEFAULT 1, FOREIGN KEY (category_id) REFERENCES categories(category_id));
CREATE TABLE suppliers (supplier_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, contact VARCHAR(30), address VARCHAR(200), lead_days INT NOT NULL DEFAULT 7);
CREATE TABLE batches (batch_id INT AUTO_INCREMENT PRIMARY KEY, medicine_id INT NOT NULL, batch_number VARCHAR(40) NOT NULL, expiry_date DATE NOT NULL, quantity INT UNSIGNED NOT NULL, unit_cost DECIMAL(10,2) NOT NULL, FOREIGN KEY (medicine_id) REFERENCES medicines(medicine_id));
CREATE TABLE customers (customer_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) NOT NULL, phone VARCHAR(20));
CREATE TABLE purchases (purchase_id INT AUTO_INCREMENT PRIMARY KEY, supplier_id INT NOT NULL, purchase_date DATE NOT NULL, status ENUM('Pending','Received') NOT NULL DEFAULT 'Pending', total DECIMAL(12,2) NOT NULL DEFAULT 0, FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id));
CREATE TABLE purchase_items (item_id INT AUTO_INCREMENT PRIMARY KEY, purchase_id INT NOT NULL, medicine_id INT NOT NULL, batch_id INT NULL, quantity INT NOT NULL, cost DECIMAL(10,2) NOT NULL, FOREIGN KEY (purchase_id) REFERENCES purchases(purchase_id), FOREIGN KEY (medicine_id) REFERENCES medicines(medicine_id), FOREIGN KEY (batch_id) REFERENCES batches(batch_id));
CREATE TABLE sales (sale_id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT NULL, user_id INT NOT NULL, sale_date DATETIME DEFAULT CURRENT_TIMESTAMP, payment_method ENUM('Cash','Card') NOT NULL, total DECIMAL(12,2) NOT NULL, FOREIGN KEY (customer_id) REFERENCES customers(customer_id), FOREIGN KEY (user_id) REFERENCES users(user_id));
CREATE TABLE sale_items (item_id INT AUTO_INCREMENT PRIMARY KEY, sale_id INT NOT NULL, batch_id INT NOT NULL, quantity INT NOT NULL, unit_price DECIMAL(10,2) NOT NULL, FOREIGN KEY (sale_id) REFERENCES sales(sale_id), FOREIGN KEY (batch_id) REFERENCES batches(batch_id));
INSERT INTO users (name,email,password,role) VALUES
('Owner','admin@medicura.lk','$2y$12$zrJSrAXfnRe6Wky/4BLsteBp48GRbLSSUaJlUc2YMHil/kVvLC5OC','Admin'),
('Pharmacist','pharmacist@medicura.lk','$2y$12$zrJSrAXfnRe6Wky/4BLsteBp48GRbLSSUaJlUc2YMHil/kVvLC5OC','Pharmacist'),
('Cashier','cashier@medicura.lk','$2y$12$zrJSrAXfnRe6Wky/4BLsteBp48GRbLSSUaJlUc2YMHil/kVvLC5OC','Cashier'),
('Stock Manager','stock@medicura.lk','$2y$12$zrJSrAXfnRe6Wky/4BLsteBp48GRbLSSUaJlUc2YMHil/kVvLC5OC','Inventory');
