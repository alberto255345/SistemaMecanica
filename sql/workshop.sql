CREATE TABLE IF NOT EXISTS clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  document VARCHAR(20),
  phone VARCHAR(20),
  email VARCHAR(120),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  plate VARCHAR(10) NOT NULL,
  brand VARCHAR(80) NOT NULL,
  model VARCHAR(80) NOT NULL,
  year INT NOT NULL,
  engine VARCHAR(40),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_vehicle_client FOREIGN KEY (client_id) REFERENCES clients(id)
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
