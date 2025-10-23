CREATE TABLE IF NOT EXISTS accounts_receivable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clientName VARCHAR(120) NOT NULL,
  serviceOrderNumber VARCHAR(40),
  dueDate DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS accounts_payable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplierName VARCHAR(120) NOT NULL,
  documentNumber VARCHAR(40),
  dueDate DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS cash_flow (
  id INT AUTO_INCREMENT PRIMARY KEY,
  accountName VARCHAR(80) NOT NULL,
  type VARCHAR(10) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  date DATE NOT NULL,
  description VARCHAR(200),
  referenceType VARCHAR(40),
  referenceId VARCHAR(60)
);
