CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  unit VARCHAR(10) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  stock DECIMAL(12,2) NOT NULL DEFAULT 0,
  minStock DECIMAL(12,2),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS inventory_movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  type VARCHAR(10) NOT NULL,
  reason VARCHAR(20) NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  unitPrice DECIMAL(12,2),
  reference VARCHAR(60),
  movedAt DATETIME NOT NULL,
  CONSTRAINT FK_movement_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  reference VARCHAR(60),
  referenceType VARCHAR(30),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_reservation_product FOREIGN KEY (product_id) REFERENCES products(id)
);
