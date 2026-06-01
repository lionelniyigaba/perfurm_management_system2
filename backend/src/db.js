import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Pre-seeded Mock Data
const DEFAULT_USERS = [
  { id: "u1", name: "System Admin", email: "admin@aroma.com", password: "admin123", role: "admin" },
  { id: "u2", name: "Jane Doe (Manager)", email: "manager@aroma.com", password: "manager123", role: "manager" },
  { id: "u3", name: "John Smith (Cashier)", email: "cashier@aroma.com", password: "cashier123", role: "cashier" },
  { id: "u4", name: "Bob Jones (Storekeeper)", email: "storekeeper@aroma.com", password: "storekeeper123", role: "storekeeper" }
];

const DEFAULT_PRODUCTS = [
  { id: "p1", name: "Chanel No. 5", brand: "Chanel", category: "Perfume", quantity: 24, price: 150.00, supplier: "Luxury Fragrances Ltd", expiryDate: "2027-12-31" },
  { id: "p2", name: "Bleu de Chanel", brand: "Chanel", category: "Perfume", quantity: 5, price: 135.00, supplier: "Luxury Fragrances Ltd", expiryDate: "2028-06-15" },
  { id: "p3", name: "Dior Sauvage", brand: "Dior", category: "Perfume", quantity: 18, price: 120.00, supplier: "Dior Distributors", expiryDate: "2027-08-20" },
  { id: "p4", name: "Sandalwood Essence", brand: "Aroma Pure", category: "Fragrance Oil", quantity: 3, price: 45.00, supplier: "Natural Oils Co.", expiryDate: "2026-06-10" },
  { id: "p5", name: "Rose Petals Mist", brand: "Aroma Pure", category: "Body Spray", quantity: 40, price: 25.00, supplier: "Natural Oils Co.", expiryDate: "2025-10-01" },
  { id: "p6", name: "Jasmine Dream", brand: "Fragrance World", category: "Perfume", quantity: 0, price: 85.00, supplier: "Fragrance Dist Co", expiryDate: "2027-03-15" } // out of stock
];

const DEFAULT_CUSTOMERS = [
  { id: "c1", name: "Alice Johnson", email: "alice@gmail.com", phone: "555-0192", loyaltyPoints: 120, tier: "Silver" },
  { id: "c2", name: "Charlie Brown", email: "charlie@gmail.com", phone: "555-0143", loyaltyPoints: 450, tier: "Gold" },
  { id: "c3", name: "David Smith", email: "david@gmail.com", phone: "555-0187", loyaltyPoints: 20, tier: "Bronze" }
];

const DEFAULT_EMPLOYEES = [
  { id: "u2", name: "Jane Doe", email: "manager@aroma.com", role: "manager", hireDate: "2024-01-15", status: "Active" },
  { id: "u3", name: "John Smith", email: "cashier@aroma.com", role: "cashier", hireDate: "2024-06-01", status: "Active" },
  { id: "u4", name: "Bob Jones", email: "storekeeper@aroma.com", role: "storekeeper", hireDate: "2024-08-22", status: "Active" }
];

const DEFAULT_SALES = [
  {
    id: "s1",
    invoiceNumber: "INV-2026-0001",
    date: "2026-05-10T14:30:00.000Z",
    cashierId: "u3",
    cashierName: "John Smith",
    customerId: "c1",
    customerName: "Alice Johnson",
    items: [
      { id: "p1", name: "Chanel No. 5", quantity: 1, price: 150.00, total: 150.00 },
      { id: "p4", name: "Sandalwood Essence", quantity: 2, price: 45.00, total: 90.00 }
    ],
    subtotal: 240.00,
    discount: 10.00,
    tax: 18.40, // 8% of 230
    totalAmount: 248.40,
    paymentMethod: "Cash"
  },
  {
    id: "s2",
    invoiceNumber: "INV-2026-0002",
    date: "2026-05-20T10:15:00.000Z",
    cashierId: "u3",
    cashierName: "John Smith",
    customerId: "c2",
    customerName: "Charlie Brown",
    items: [
      { id: "p3", name: "Dior Sauvage", quantity: 2, price: 120.00, total: 240.00 }
    ],
    subtotal: 240.00,
    discount: 24.00, // 10% loyalty discount
    tax: 17.28,
    totalAmount: 233.28,
    paymentMethod: "Card"
  },
  {
    id: "s3",
    invoiceNumber: "INV-2026-05-28-01",
    date: "2026-05-28T16:45:00.000Z",
    cashierId: "u3",
    cashierName: "John Smith",
    customerId: "c3",
    customerName: "David Smith",
    items: [
      { id: "p2", name: "Bleu de Chanel", quantity: 1, price: 135.00, total: 135.00 }
    ],
    subtotal: 135.00,
    discount: 0,
    tax: 10.80,
    totalAmount: 145.80,
    paymentMethod: "Mobile Money"
  }
];

const DEFAULT_ATTENDANCE = [
  { id: "a1", employeeId: "u2", employeeName: "Jane Doe", date: "2026-05-28", clockIn: "08:52:00", clockOut: "17:05:00", status: "Present" },
  { id: "a2", employeeId: "u3", employeeName: "John Smith", date: "2026-05-28", clockIn: "08:58:00", clockOut: "17:00:00", status: "Present" },
  { id: "a3", employeeId: "u4", employeeName: "Bob Jones", date: "2026-05-28", clockIn: "07:45:00", clockOut: "16:30:00", status: "Present" },
  { id: "a4", employeeId: "u2", employeeName: "Jane Doe", date: "2026-05-29", clockIn: "08:48:00", clockOut: null, status: "Present" },
  { id: "a5", employeeId: "u3", employeeName: "John Smith", date: "2026-05-29", clockIn: "08:55:00", clockOut: null, status: "Present" },
  { id: "a6", employeeId: "u4", employeeName: "Bob Jones", date: "2026-05-29", clockIn: "07:50:00", clockOut: null, status: "Present" }
];

const DEFAULT_INVENTORY_LOGS = [
  { id: "l1", productId: "p1", productName: "Chanel No. 5", type: "Stock-In", quantity: 10, reason: "New delivery from supplier", date: "2026-05-15T09:00:00.000Z", user: "Bob Jones" },
  { id: "l2", productId: "p1", productName: "Chanel No. 5", type: "Stock-Out", quantity: 1, reason: "Customer Sale INV-2026-0001", date: "2026-05-10T14:30:00.000Z", user: "John Smith" },
  { id: "l3", productId: "p4", productName: "Sandalwood Essence", type: "Stock-Out", quantity: 2, reason: "Customer Sale INV-2026-0001", date: "2026-05-10T14:30:00.000Z", user: "John Smith" },
  { id: "l4", productId: "p3", productName: "Dior Sauvage", type: "Stock-Out", quantity: 2, reason: "Customer Sale INV-2026-0002", date: "2026-05-20T10:15:00.000Z", user: "John Smith" },
  { id: "l5", productId: "p2", productName: "Bleu de Chanel", type: "Stock-Out", quantity: 1, reason: "Customer Sale INV-2026-05-28-01", date: "2026-05-28T16:45:00.000Z", user: "John Smith" }
];

// Helper to check MySQL connection status
let pool;
let isMysqlConnected = false;

// Attempt MySQL Connection
export const initDB = async () => {
  const { DB_HOST, DB_USER, DB_PASSWORD, DB_PORT } = process.env;
  
  if (!DB_HOST || !DB_USER) {
    console.log("No MySQL credentials provided. Using JSON File Database fallback.");
    initializeJsonData();
    return false;
  }
  
  try {
    const connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD || '',
      port: DB_PORT || 3306
    });
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS aroma_essence`);
    await connection.end();

    pool = mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD || '',
      database: 'aroma_essence',
      port: DB_PORT || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    
    await pool.getConnection();
    isMysqlConnected = true;
    console.log("Successfully connected to MySQL Database!");
    
    await createTables();
    await seedMySQLDb();
    
    return true;
  } catch (error) {
    console.error("MySQL Connection Failed:", error.message);
    console.log("Falling back to JSON File Database.");
    initializeJsonData();
    return false;
  }
};

const createTables = async () => {
  const queries = [
    `CREATE TABLE IF NOT EXISTS users (id VARCHAR(50) PRIMARY KEY, name VARCHAR(100), email VARCHAR(100) UNIQUE, password VARCHAR(255), role VARCHAR(50))`,
    `CREATE TABLE IF NOT EXISTS products (id VARCHAR(50) PRIMARY KEY, name VARCHAR(100), brand VARCHAR(100), category VARCHAR(50), quantity INT, price DECIMAL(10,2), supplier VARCHAR(100), expiryDate VARCHAR(20))`,
    `CREATE TABLE IF NOT EXISTS customers (id VARCHAR(50) PRIMARY KEY, name VARCHAR(100), email VARCHAR(100), phone VARCHAR(50), loyaltyPoints INT, tier VARCHAR(50))`,
    `CREATE TABLE IF NOT EXISTS employees (id VARCHAR(50) PRIMARY KEY, name VARCHAR(100), email VARCHAR(100), role VARCHAR(50), hireDate VARCHAR(20), status VARCHAR(50))`,
    `CREATE TABLE IF NOT EXISTS attendance (id VARCHAR(50) PRIMARY KEY, employeeId VARCHAR(50), employeeName VARCHAR(100), date VARCHAR(20), clockIn VARCHAR(20), clockOut VARCHAR(20), status VARCHAR(50))`,
    `CREATE TABLE IF NOT EXISTS inventory_logs (id VARCHAR(50) PRIMARY KEY, productId VARCHAR(50), productName VARCHAR(100), type VARCHAR(20), quantity INT, reason TEXT, date VARCHAR(50), user VARCHAR(100))`,
    `CREATE TABLE IF NOT EXISTS sales (id VARCHAR(50) PRIMARY KEY, invoiceNumber VARCHAR(50) UNIQUE, date VARCHAR(50), cashierId VARCHAR(50), cashierName VARCHAR(100), customerId VARCHAR(50), customerName VARCHAR(100), subtotal DECIMAL(10,2), discount DECIMAL(10,2), tax DECIMAL(10,2), totalAmount DECIMAL(10,2), paymentMethod VARCHAR(50))`,
    `CREATE TABLE IF NOT EXISTS sale_items (id INT AUTO_INCREMENT PRIMARY KEY, saleId VARCHAR(50), productId VARCHAR(50), productName VARCHAR(100), quantity INT, price DECIMAL(10,2), total DECIMAL(10,2), FOREIGN KEY (saleId) REFERENCES sales(id) ON DELETE CASCADE)`
  ];
  for (const q of queries) {
    await pool.query(q);
  }
};

const seedMySQLDb = async () => {
  const [users] = await pool.query('SELECT COUNT(*) as count FROM users');
  if (users[0].count === 0) {
    for (const u of DEFAULT_USERS) await pool.query('INSERT INTO users SET ?', u);
  }
  const [products] = await pool.query('SELECT COUNT(*) as count FROM products');
  if (products[0].count === 0) {
    for (const p of DEFAULT_PRODUCTS) await pool.query('INSERT INTO products SET ?', p);
  }
  const [customers] = await pool.query('SELECT COUNT(*) as count FROM customers');
  if (customers[0].count === 0) {
    for (const c of DEFAULT_CUSTOMERS) await pool.query('INSERT INTO customers SET ?', c);
  }
  const [employees] = await pool.query('SELECT COUNT(*) as count FROM employees');
  if (employees[0].count === 0) {
    for (const e of DEFAULT_EMPLOYEES) await pool.query('INSERT INTO employees SET ?', e);
  }
  const [sales] = await pool.query('SELECT COUNT(*) as count FROM sales');
  if (sales[0].count === 0) {
    for (const s of DEFAULT_SALES) {
      const saleRecord = { ...s };
      delete saleRecord.items;
      await pool.query('INSERT INTO sales SET ?', saleRecord);
      for (const item of s.items) {
        await pool.query('INSERT INTO sale_items SET ?', { saleId: s.id, productId: item.id, productName: item.name, quantity: item.quantity, price: item.price, total: item.total });
      }
    }
  }
  const [attendance] = await pool.query('SELECT COUNT(*) as count FROM attendance');
  if (attendance[0].count === 0) {
    for (const a of DEFAULT_ATTENDANCE) await pool.query('INSERT INTO attendance SET ?', a);
  }
  const [inventory_logs] = await pool.query('SELECT COUNT(*) as count FROM inventory_logs');
  if (inventory_logs[0].count === 0) {
    for (const log of DEFAULT_INVENTORY_LOGS) await pool.query('INSERT INTO inventory_logs SET ?', log);
  }
  console.log("MySQL Database synced and seeded.");
};

// JSON Database Helper functions
const getJsonFilePath = (collection) => path.join(DATA_DIR, `${collection}.json`);

const readJson = (collection, defaultValue) => {
  const file = getJsonFilePath(collection);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultValue, null, 2), 'utf-8');
    return defaultValue;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch (e) {
    console.error(`Error reading ${collection}.json, resetting:`, e);
    fs.writeFileSync(file, JSON.stringify(defaultValue, null, 2), 'utf-8');
    return defaultValue;
  }
};

const writeJson = (collection, data) => {
  const file = getJsonFilePath(collection);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
};

const initializeJsonData = () => {
  readJson('users', DEFAULT_USERS);
  readJson('products', DEFAULT_PRODUCTS);
  readJson('customers', DEFAULT_CUSTOMERS);
  readJson('employees', DEFAULT_EMPLOYEES);
  readJson('sales', DEFAULT_SALES);
  readJson('attendance', DEFAULT_ATTENDANCE);
  readJson('inventory_logs', DEFAULT_INVENTORY_LOGS);
  console.log("JSON Database seeded and ready.");
};

// Generic DB Access Wrapper
export const db = {
  // Authentication
  async verifyUser(email, password) {
    if (isMysqlConnected) {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
      return rows.length > 0 ? rows[0] : null;
    } else {
      const users = readJson('users', DEFAULT_USERS);
      const user = users.find(u => u.email === email && u.password === password);
      return user || null;
    }
  },

  // Products CRUD
  async getProducts() {
    if (isMysqlConnected) {
      const [rows] = await pool.query('SELECT * FROM products');
      return rows;
    } else {
      return readJson('products', DEFAULT_PRODUCTS);
    }
  },

  async addProduct(productData) {
    const id = 'p' + Date.now();
    const newProduct = { id, ...productData };
    if (isMysqlConnected) {
      await pool.query('INSERT INTO products SET ?', newProduct);
      return newProduct;
    } else {
      const products = readJson('products', DEFAULT_PRODUCTS);
      products.push(newProduct);
      writeJson('products', products);
      return newProduct;
    }
  },

  async updateProduct(id, productData) {
    if (isMysqlConnected) {
      await pool.query('UPDATE products SET ? WHERE id = ?', [productData, id]);
      const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
      return rows.length > 0 ? rows[0] : null;
    } else {
      const products = readJson('products', DEFAULT_PRODUCTS);
      const idx = products.findIndex(p => p.id === id);
      if (idx !== -1) {
        products[idx] = { ...products[idx], ...productData };
        writeJson('products', products);
        return products[idx];
      }
      return null;
    }
  },

  async deleteProduct(id) {
    if (isMysqlConnected) {
      const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } else {
      const products = readJson('products', DEFAULT_PRODUCTS);
      const filtered = products.filter(p => p.id !== id);
      if (products.length !== filtered.length) {
        writeJson('products', filtered);
        return true;
      }
      return false;
    }
  },

  // Customers CRUD
  async getCustomers() {
    if (isMysqlConnected) {
      const [rows] = await pool.query('SELECT * FROM customers');
      return rows;
    } else {
      return readJson('customers', DEFAULT_CUSTOMERS);
    }
  },

  async addCustomer(customerData) {
    const id = 'c' + Date.now();
    const newCustomer = { id, loyaltyPoints: 0, tier: "Bronze", ...customerData };
    if (isMysqlConnected) {
      await pool.query('INSERT INTO customers SET ?', newCustomer);
      return newCustomer;
    } else {
      const customers = readJson('customers', DEFAULT_CUSTOMERS);
      customers.push(newCustomer);
      writeJson('customers', customers);
      return newCustomer;
    }
  },

  async updateCustomerPoints(id, pointsToAdd) {
    if (isMysqlConnected) {
      await pool.query('UPDATE customers SET loyaltyPoints = loyaltyPoints + ? WHERE id = ?', [pointsToAdd, id]);
      const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [id]);
      if (rows.length > 0) {
        let customer = rows[0];
        if (customer.loyaltyPoints >= 300) customer.tier = "Gold";
        else if (customer.loyaltyPoints >= 100) customer.tier = "Silver";
        else customer.tier = "Bronze";
        await pool.query('UPDATE customers SET tier = ? WHERE id = ?', [customer.tier, id]);
        return customer;
      }
      return null;
    } else {
      const customers = readJson('customers', DEFAULT_CUSTOMERS);
      const idx = customers.findIndex(c => c.id === id);
      if (idx !== -1) {
        customers[idx].loyaltyPoints += pointsToAdd;
        if (customers[idx].loyaltyPoints >= 300) customers[idx].tier = "Gold";
        else if (customers[idx].loyaltyPoints >= 100) customers[idx].tier = "Silver";
        else customers[idx].tier = "Bronze";
        writeJson('customers', customers);
        return customers[idx];
      }
      return null;
    }
  },

  // Sales Transactions
  async getSales() {
    if (isMysqlConnected) {
      const [sales] = await pool.query('SELECT * FROM sales');
      for (let s of sales) {
        const [items] = await pool.query('SELECT * FROM sale_items WHERE saleId = ?', [s.id]);
        s.items = items;
      }
      return sales;
    } else {
      return readJson('sales', DEFAULT_SALES);
    }
  },

  async addSale(saleData) {
    const id = 's' + Date.now();
    const invoiceNumber = `INV-2026-${String(Date.now()).slice(-4)}`;
    const newSale = { id, invoiceNumber, date: new Date().toISOString(), ...saleData };
    
    if (isMysqlConnected) {
      const saleRecord = { ...newSale };
      delete saleRecord.items;
      
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query('INSERT INTO sales SET ?', saleRecord);
        for (const item of newSale.items) {
          await conn.query('INSERT INTO sale_items SET ?', {
            saleId: id,
            productId: item.id,
            productName: item.name,
            quantity: item.quantity,
            price: item.price,
            total: item.total
          });
          
          // Deduct quantity
          await conn.query('UPDATE products SET quantity = GREATEST(0, quantity - ?) WHERE id = ?', [item.quantity, item.id]);
          
          // Log inventory out
          await conn.query('INSERT INTO inventory_logs SET ?', {
            id: 'l' + Date.now() + Math.random().toString(36).substring(7),
            productId: item.id,
            productName: item.name,
            type: 'Stock-Out',
            quantity: item.quantity,
            reason: `Customer Sale ${invoiceNumber}`,
            date: new Date().toISOString(),
            user: newSale.cashierName
          });
        }
        
        if (newSale.customerId) {
          const pointsEarned = Math.floor(newSale.totalAmount / 10);
          if (pointsEarned > 0) {
            await conn.query('UPDATE customers SET loyaltyPoints = loyaltyPoints + ? WHERE id = ?', [pointsEarned, newSale.customerId]);
            await conn.query(`
              UPDATE customers SET tier = CASE
                WHEN loyaltyPoints >= 300 THEN 'Gold'
                WHEN loyaltyPoints >= 100 THEN 'Silver'
                ELSE 'Bronze'
              END
              WHERE id = ?`, [newSale.customerId]);
          }
        }
        
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    } else {
      const sales = readJson('sales', DEFAULT_SALES);
      sales.push(newSale);
      writeJson('sales', sales);

      for (const item of newSale.items) {
        const products = readJson('products', DEFAULT_PRODUCTS);
        const idx = products.findIndex(p => p.id === item.id);
        if (idx !== -1) {
          products[idx].quantity = Math.max(0, products[idx].quantity - item.quantity);
          writeJson('products', products);
        }

        await this.addInventoryLog({
          productId: item.id,
          productName: item.name,
          type: 'Stock-Out',
          quantity: item.quantity,
          reason: `Customer Sale ${invoiceNumber}`,
          user: newSale.cashierName
        });
      }

      if (newSale.customerId) {
        const pointsEarned = Math.floor(newSale.totalAmount / 10);
        if (pointsEarned > 0) {
          await this.updateCustomerPoints(newSale.customerId, pointsEarned);
        }
      }
    }

    return newSale;
  },

  // Employees CRUD
  async getEmployees() {
    if (isMysqlConnected) {
      const [rows] = await pool.query('SELECT * FROM employees');
      return rows;
    } else {
      return readJson('employees', DEFAULT_EMPLOYEES);
    }
  },

  async addEmployee(employeeData) {
    const id = 'u' + Date.now();
    const newEmp = { id, hireDate: new Date().toISOString().split('T')[0], status: "Active", ...employeeData };
    
    const loginUser = {
      id,
      name: employeeData.name,
      email: employeeData.email,
      password: employeeData.password || `${employeeData.role}123`,
      role: employeeData.role
    };

    if (isMysqlConnected) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query('INSERT INTO employees SET ?', newEmp);
        await conn.query('INSERT INTO users SET ?', loginUser);
        await conn.commit();
        return newEmp;
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    } else {
      const employees = readJson('employees', DEFAULT_EMPLOYEES);
      employees.push(newEmp);
      writeJson('employees', employees);

      const users = readJson('users', DEFAULT_USERS);
      users.push(loginUser);
      writeJson('users', users);

      return newEmp;
    }
  },

  // Attendance CRUD
  async getAttendance() {
    if (isMysqlConnected) {
      const [rows] = await pool.query('SELECT * FROM attendance');
      return rows;
    } else {
      return readJson('attendance', DEFAULT_ATTENDANCE);
    }
  },

  async clockInEmployee(employeeId, employeeName) {
    const id = 'a' + Date.now();
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toTimeString().split(' ')[0];
    const record = { id, employeeId, employeeName, date: today, clockIn: nowTime, clockOut: null, status: "Present" };
    
    if (isMysqlConnected) {
      await pool.query('INSERT INTO attendance SET ?', record);
      return record;
    } else {
      const attendance = readJson('attendance', DEFAULT_ATTENDANCE);
      attendance.push(record);
      writeJson('attendance', attendance);
      return record;
    }
  },

  async clockOutEmployee(employeeId) {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toTimeString().split(' ')[0];

    if (isMysqlConnected) {
      await pool.query('UPDATE attendance SET clockOut = ? WHERE employeeId = ? AND date = ? AND clockOut IS NULL', [nowTime, employeeId, today]);
      const [rows] = await pool.query('SELECT * FROM attendance WHERE employeeId = ? AND date = ?', [employeeId, today]);
      return rows.length > 0 ? rows[0] : null;
    } else {
      const attendance = readJson('attendance', DEFAULT_ATTENDANCE);
      const idx = attendance.findIndex(a => a.employeeId === employeeId && a.date === today && a.clockOut === null);
      if (idx !== -1) {
        attendance[idx].clockOut = nowTime;
        writeJson('attendance', attendance);
        return attendance[idx];
      }
      return null;
    }
  },

  // Inventory Logs CRUD
  async getInventoryLogs() {
    if (isMysqlConnected) {
      const [rows] = await pool.query('SELECT * FROM inventory_logs');
      return rows;
    } else {
      return readJson('inventory_logs', DEFAULT_INVENTORY_LOGS);
    }
  },

  async addInventoryLog(logData) {
    const id = 'l' + Date.now() + Math.random().toString(36).substring(7);
    const newLog = { id, date: new Date().toISOString(), ...logData };
    if (isMysqlConnected) {
      await pool.query('INSERT INTO inventory_logs SET ?', newLog);
      return newLog;
    } else {
      const logs = readJson('inventory_logs', DEFAULT_INVENTORY_LOGS);
      logs.push(newLog);
      writeJson('inventory_logs', logs);
      return newLog;
    }
  }
};
