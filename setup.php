<?php  // open once in the browser
require 'db.php';
$t = [
 "users(id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(50) UNIQUE, password VARCHAR(255), role VARCHAR(20))",
 "medicines(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) UNIQUE, price DECIMAL(10,2), min_stock INT)",
 "batches(id INT AUTO_INCREMENT PRIMARY KEY, medicine_id INT NOT NULL, batch_no VARCHAR(30), expiry DATE, qty INT, FOREIGN KEY(medicine_id) REFERENCES medicines(id))",
 "sales(id INT AUTO_INCREMENT PRIMARY KEY, user_id INT, sold_at DATETIME DEFAULT CURRENT_TIMESTAMP, total DECIMAL(10,2), FOREIGN KEY(user_id) REFERENCES users(id))",
 "sale_items(id INT AUTO_INCREMENT PRIMARY KEY, sale_id INT, batch_id INT, qty INT, price DECIMAL(10,2), FOREIGN KEY(sale_id) REFERENCES sales(id), FOREIGN KEY(batch_id) REFERENCES batches(id))"];
foreach ($t as $x) $db->query("CREATE TABLE IF NOT EXISTS $x");
if (!q('SELECT id FROM users')->num_rows) {
    q('INSERT INTO users(username,password,role) VALUES(?,?,?)', 'admin', password_hash('admin123', PASSWORD_DEFAULT), 'admin');
    $db->query("INSERT INTO medicines VALUES(1,'Paracetamol 500mg',10,100),(2,'Cetirizine 10mg',15,50)");
    $db->query("INSERT INTO batches(medicine_id,batch_no,expiry,qty) VALUES(1,'B001','2027-03-31',50),(1,'B002','2027-12-31',100),(2,'C001','2027-02-15',30)");
}
echo 'Setup done. <a href="index.html">Open Medicura</a> (admin / admin123)';
