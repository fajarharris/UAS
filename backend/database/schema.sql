
CREATE DATABASE IF NOT EXISTS rental_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE rental_db;

DROP TABLE IF EXISTS rentals;
DROP TABLE IF EXISTS vehicles;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,      -- hash bcrypt, jangan pernah plaintext
  phone       VARCHAR(20)  DEFAULT '',
  role        ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE vehicles (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  type          ENUM('Mobil', 'Motor') NOT NULL,
  category      VARCHAR(50) NOT NULL,
  price_per_day DECIMAL(12, 2) NOT NULL,
  plate_number  VARCHAR(20) NOT NULL UNIQUE,
  transmission  ENUM('Matic', 'Manual') NOT NULL DEFAULT 'Matic',
  seats         INT NOT NULL DEFAULT 2,
  status        ENUM('Tersedia', 'Disewa', 'Perbaikan') NOT NULL DEFAULT 'Tersedia',
  image_url     VARCHAR(255) DEFAULT '',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE rentals (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  customer_name  VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(20)  NOT NULL,
  vehicle_id     INT NOT NULL,
  start_date     DATE NOT NULL,
  end_date       DATE NOT NULL,
  with_driver    BOOLEAN NOT NULL DEFAULT FALSE,
  total_price    DECIMAL(12, 2) NOT NULL DEFAULT 0,
  status         ENUM('Menunggu', 'Lunas', 'Selesai', 'Dibatalkan') NOT NULL DEFAULT 'Menunggu',
  created_by     INT DEFAULT NULL,         
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_rentals_vehicle
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,

  CONSTRAINT fk_rentals_created_by
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_rentals_status   ON rentals(status);
CREATE INDEX idx_rentals_vehicle  ON rentals(vehicle_id);
CREATE INDEX idx_rentals_dates    ON rentals(start_date, end_date);
CREATE INDEX idx_vehicles_type    ON vehicles(type, status);