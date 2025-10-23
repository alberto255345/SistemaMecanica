CREATE TABLE IF NOT EXISTS clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  document VARCHAR(20),
  phone VARCHAR(20),
  email VARCHAR(120),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS client_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  action VARCHAR(40) NOT NULL,
  payload JSON NOT NULL,
  createdAt DATETIME NOT NULL,
  CONSTRAINT FK_client_history_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vehicle_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  action VARCHAR(40) NOT NULL,
  payload JSON NOT NULL,
  createdAt DATETIME NOT NULL,
  CONSTRAINT FK_vehicle_history_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS supplier_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id INT NOT NULL,
  action VARCHAR(40) NOT NULL,
  payload JSON NOT NULL,
  createdAt DATETIME NOT NULL,
  CONSTRAINT FK_supplier_history_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  plate VARCHAR(10) NOT NULL,
  brand_id INT NOT NULL,
  model_id INT NOT NULL,
  year INT NOT NULL,
  engine VARCHAR(40),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_vehicle_client FOREIGN KEY (client_id) REFERENCES clients(id),
  CONSTRAINT FK_vehicle_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
  CONSTRAINT FK_vehicle_model FOREIGN KEY (model_id) REFERENCES models(id)
);

CREATE TABLE IF NOT EXISTS service_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(40) NOT NULL UNIQUE,
  client_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  openedAt DATETIME NOT NULL,
  closedAt DATETIME NULL,
  items JSON NULL,
  totals JSON NULL,
  billing JSON NULL,
  attachments JSON NULL,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  notes TEXT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_order_client FOREIGN KEY (client_id) REFERENCES clients(id),
  CONSTRAINT FK_order_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);

CREATE TABLE IF NOT EXISTS checkins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  service_order_id INT NULL,
  arrivedAt DATETIME NOT NULL,
  checklist JSON NULL,
  notes TEXT NULL,
  damages JSON NULL,
  photos JSON NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_checkin_client FOREIGN KEY (client_id) REFERENCES clients(id),
  CONSTRAINT FK_checkin_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  CONSTRAINT FK_checkin_service_order FOREIGN KEY (service_order_id) REFERENCES service_orders(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS suppliers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  doc VARCHAR(30) NOT NULL UNIQUE,
  email VARCHAR(120),
  phone VARCHAR(30),
  address JSON NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS quotes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(40) NOT NULL UNIQUE,
  client_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  status VARCHAR(40) NOT NULL,
  validityAt DATETIME NULL,
  items JSON NOT NULL,
  totals JSON NULL,
  approvedAt DATETIME NULL,
  notes TEXT NULL,
  service_order_id INT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_quote_client FOREIGN KEY (client_id) REFERENCES clients(id),
  CONSTRAINT FK_quote_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  CONSTRAINT FK_quote_order FOREIGN KEY (service_order_id) REFERENCES service_orders(id)
);

CREATE TABLE IF NOT EXISTS checkin_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  checkin_id INT NOT NULL,
  action VARCHAR(40) NOT NULL,
  payload JSON NOT NULL,
  createdAt DATETIME NOT NULL,
  CONSTRAINT FK_checkin_history_checkin FOREIGN KEY (checkin_id) REFERENCES checkins(id) ON DELETE CASCADE
);

-- Tabela de marcas de veículos
CREATE TABLE IF NOT EXISTS brands (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

-- Tabela de modelos de veículos
CREATE TABLE IF NOT EXISTS models (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  brand_id INT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_model_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
  UNIQUE KEY unique_model_brand (name, brand_id)
);

-- Inserir algumas marcas de exemplo
INSERT INTO brands (name, active, createdAt, updatedAt) VALUES
('Toyota', TRUE, NOW(), NOW()),
('Honda', TRUE, NOW(), NOW()),
('Ford', TRUE, NOW(), NOW()),
('Chevrolet', TRUE, NOW(), NOW()),
('Volkswagen', TRUE, NOW(), NOW()),
('Fiat', TRUE, NOW(), NOW()),
('Hyundai', TRUE, NOW(), NOW()),
('Nissan', TRUE, NOW(), NOW()),
('BMW', TRUE, NOW(), NOW()),
('Mercedes-Benz', TRUE, NOW(), NOW())
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Inserir alguns modelos de exemplo
INSERT INTO models (name, brand_id, active, createdAt, updatedAt) VALUES
-- Toyota
('Corolla', 1, TRUE, NOW(), NOW()),
('Camry', 1, TRUE, NOW(), NOW()),
('RAV4', 1, TRUE, NOW(), NOW()),
('Prius', 1, TRUE, NOW(), NOW()),
-- Honda
('Civic', 2, TRUE, NOW(), NOW()),
('Accord', 2, TRUE, NOW(), NOW()),
('CR-V', 2, TRUE, NOW(), NOW()),
('Fit', 2, TRUE, NOW(), NOW()),
-- Ford
('Focus', 3, TRUE, NOW(), NOW()),
('Fusion', 3, TRUE, NOW(), NOW()),
('Escape', 3, TRUE, NOW(), NOW()),
('F-150', 3, TRUE, NOW(), NOW()),
-- Chevrolet
('Cruze', 4, TRUE, NOW(), NOW()),
('Malibu', 4, TRUE, NOW(), NOW()),
('Equinox', 4, TRUE, NOW(), NOW()),
('Silverado', 4, TRUE, NOW(), NOW()),
-- Volkswagen
('Golf', 5, TRUE, NOW(), NOW()),
('Jetta', 5, TRUE, NOW(), NOW()),
('Tiguan', 5, TRUE, NOW(), NOW()),
('Passat', 5, TRUE, NOW(), NOW()),
-- Fiat
('Palio', 6, TRUE, NOW(), NOW()),
('Siena', 6, TRUE, NOW(), NOW()),
('Strada', 6, TRUE, NOW(), NOW()),
('Toro', 6, TRUE, NOW(), NOW()),
-- Hyundai
('Elantra', 7, TRUE, NOW(), NOW()),
('Sonata', 7, TRUE, NOW(), NOW()),
('Tucson', 7, TRUE, NOW(), NOW()),
('HB20', 7, TRUE, NOW(), NOW()),
-- Nissan
('Sentra', 8, TRUE, NOW(), NOW()),
('Altima', 8, TRUE, NOW(), NOW()),
('Rogue', 8, TRUE, NOW(), NOW()),
('Versa', 8, TRUE, NOW(), NOW()),
-- BMW
('Série 3', 9, TRUE, NOW(), NOW()),
('Série 5', 9, TRUE, NOW(), NOW()),
('X3', 9, TRUE, NOW(), NOW()),
('X5', 9, TRUE, NOW(), NOW()),
-- Mercedes-Benz
('Classe C', 10, TRUE, NOW(), NOW()),
('Classe E', 10, TRUE, NOW(), NOW()),
('GLC', 10, TRUE, NOW(), NOW()),
('GLE', 10, TRUE, NOW(), NOW())
ON DUPLICATE KEY UPDATE name = VALUES(name);
