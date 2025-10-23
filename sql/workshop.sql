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
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_checkin_client FOREIGN KEY (client_id) REFERENCES clients(id),
  CONSTRAINT FK_checkin_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  CONSTRAINT FK_checkin_order FOREIGN KEY (service_order_id) REFERENCES service_orders(id)
);
