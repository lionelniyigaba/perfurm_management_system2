-- Smart Perfume Inventory & Sales Management System
-- Database Schema for MySQL

CREATE DATABASE IF NOT EXISTS aroma_essence;
USE aroma_essence;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  role VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100),
  brand VARCHAR(100),
  category VARCHAR(50),
  quantity INT,
  price DECIMAL(10,2),
  supplier VARCHAR(100),
  expiryDate VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS customers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  phone VARCHAR(50),
  loyaltyPoints INT,
  tier VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS employees (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  role VARCHAR(50),
  hireDate VARCHAR(20),
  status VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS attendance (
  id VARCHAR(50) PRIMARY KEY,
  employeeId VARCHAR(50),
  employeeName VARCHAR(100),
  date VARCHAR(20),
  clockIn VARCHAR(20),
  clockOut VARCHAR(20),
  status VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS inventory_logs (
  id VARCHAR(50) PRIMARY KEY,
  productId VARCHAR(50),
  productName VARCHAR(100),
  type VARCHAR(20),
  quantity INT,
  reason TEXT,
  date VARCHAR(50),
  user VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS sales (
  id VARCHAR(50) PRIMARY KEY,
  invoiceNumber VARCHAR(50) UNIQUE,
  date VARCHAR(50),
  cashierId VARCHAR(50),
  cashierName VARCHAR(100),
  customerId VARCHAR(50),
  customerName VARCHAR(100),
  subtotal DECIMAL(10,2),
  discount DECIMAL(10,2),
  tax DECIMAL(10,2),
  totalAmount DECIMAL(10,2),
  paymentMethod VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS sale_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  saleId VARCHAR(50),
  productId VARCHAR(50),
  productName VARCHAR(100),
  quantity INT,
  price DECIMAL(10,2),
  total DECIMAL(10,2),
  FOREIGN KEY (saleId) REFERENCES sales(id) ON DELETE CASCADE
);
