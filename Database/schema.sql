CREATE DATABASE IF NOT EXISTS vacations
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vacations;

CREATE TABLE IF NOT EXISTS users (
  userId INT AUTO_INCREMENT PRIMARY KEY,
  firstName VARCHAR(50) NOT NULL,
  lastName VARCHAR(50) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user'
);

CREATE TABLE IF NOT EXISTS vacations (
  vacationId INT AUTO_INCREMENT PRIMARY KEY,
  destination VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  startDate DATE NOT NULL,
  endDate DATE NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  imageFileName VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS likes (
  userId INT NOT NULL,
  vacationId INT NOT NULL,
  PRIMARY KEY (userId, vacationId),
  CONSTRAINT fk_likes_user FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE,
  CONSTRAINT fk_likes_vacation FOREIGN KEY (vacationId) REFERENCES vacations(vacationId) ON DELETE CASCADE
);
