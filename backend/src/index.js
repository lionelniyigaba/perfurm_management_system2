import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDB, db } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database connection
const MONGODB_URI = process.env.MONGODB_URI || "";
initDB(MONGODB_URI);

// Custom logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --- API Endpoints ---

// 1. Authentication
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  
  try {
    const user = await db.verifyUser(email, password);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    // Return user object (excluding password)
    const { password: _, ...safeUser } = user;
    return res.json({ user: safeUser });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.post('/api/auth/logout', (req, res) => {
  return res.json({ message: "Successfully logged out" });
});

// 2. Product Management
app.get('/api/products', async (req, res) => {
  try {
    const products = await db.getProducts();
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ error: "Error fetching products" });
  }
});

app.post('/api/products', async (req, res) => {
  const { name, brand, category, quantity, price, supplier, expiryDate } = req.body;
  if (!name || !brand || !category || price === undefined || quantity === undefined) {
    return res.status(400).json({ error: "Missing required product fields" });
  }
  try {
    const newProduct = await db.addProduct({
      name,
      brand,
      category,
      quantity: Number(quantity),
      price: Number(price),
      supplier: supplier || "Unknown Supplier",
      expiryDate: expiryDate || ""
    });
    return res.status(201).json(newProduct);
  } catch (error) {
    return res.status(500).json({ error: "Error creating product" });
  }
});

app.put('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  try {
    const updated = await db.updateProduct(id, updateData);
    if (!updated) {
      return res.status(404).json({ error: "Product not found" });
    }
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ error: "Error updating product" });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const success = await db.deleteProduct(id);
    if (!success) {
      return res.status(404).json({ error: "Product not found" });
    }
    return res.json({ message: "Product successfully deleted" });
  } catch (error) {
    return res.status(500).json({ error: "Error deleting product" });
  }
});

// 3. Sales Management
app.get('/api/sales', async (req, res) => {
  try {
    const sales = await db.getSales();
    return res.json(sales);
  } catch (error) {
    return res.status(500).json({ error: "Error fetching sales" });
  }
});

app.post('/api/sales', async (req, res) => {
  const { items, cashierId, cashierName, customerId, customerName, subtotal, discount, tax, totalAmount, paymentMethod } = req.body;
  if (!items || !items.length || !cashierId || !cashierName || totalAmount === undefined) {
    return res.status(400).json({ error: "Invalid sale transaction payload" });
  }
  
  try {
    const sale = await db.addSale({
      items,
      cashierId,
      cashierName,
      customerId: customerId || null,
      customerName: customerName || "Guest Customer",
      subtotal: Number(subtotal),
      discount: Number(discount),
      tax: Number(tax),
      totalAmount: Number(totalAmount),
      paymentMethod: paymentMethod || "Cash"
    });
    return res.status(201).json(sale);
  } catch (error) {
    console.error("Sale processing error:", error);
    return res.status(500).json({ error: "Error creating sales invoice" });
  }
});

// 4. Inventory Management (Logs and Manual Adjustments)
app.get('/api/inventory/logs', async (req, res) => {
  try {
    const logs = await db.getInventoryLogs();
    return res.json(logs);
  } catch (error) {
    return res.status(500).json({ error: "Error fetching inventory logs" });
  }
});

app.post('/api/inventory/logs', async (req, res) => {
  const { productId, productName, type, quantity, reason, user } = req.body;
  if (!productId || !productName || !type || !quantity || !user) {
    return res.status(400).json({ error: "Missing inventory log fields" });
  }

  try {
    const qtyNum = Number(quantity);
    const newLog = await db.addInventoryLog({
      productId,
      productName,
      type, // 'Stock-In' or 'Stock-Out'
      quantity: qtyNum,
      reason: reason || "Manual Adjustment",
      user
    });

    // Update the product inventory count
    const products = await db.getProducts();
    const product = products.find(p => p.id === productId);
    if (product) {
      let newQty = product.quantity;
      if (type === 'Stock-In') {
        newQty += qtyNum;
      } else if (type === 'Stock-Out') {
        newQty = Math.max(0, newQty - qtyNum);
      }
      await db.updateProduct(productId, { quantity: newQty });
    }

    return res.status(201).json(newLog);
  } catch (error) {
    return res.status(500).json({ error: "Error creating manual inventory log" });
  }
});

// 5. Employee Management
app.get('/api/employees', async (req, res) => {
  try {
    const employees = await db.getEmployees();
    return res.json(employees);
  } catch (error) {
    return res.status(500).json({ error: "Error fetching employees" });
  }
});

app.post('/api/employees', async (req, res) => {
  const { name, email, role, password } = req.body;
  if (!name || !email || !role) {
    return res.status(400).json({ error: "Missing required employee details" });
  }

  try {
    const newEmp = await db.addEmployee({ name, email, role, password });
    return res.status(201).json(newEmp);
  } catch (error) {
    return res.status(500).json({ error: "Error creating employee" });
  }
});

// 6. Attendance Tracking
app.get('/api/attendance', async (req, res) => {
  try {
    const records = await db.getAttendance();
    return res.json(records);
  } catch (error) {
    return res.status(500).json({ error: "Error fetching attendance records" });
  }
});

app.post('/api/attendance/clock-in', async (req, res) => {
  const { employeeId, employeeName } = req.body;
  if (!employeeId || !employeeName) {
    return res.status(400).json({ error: "Employee ID and Name are required for clock in" });
  }

  try {
    // Check if already clocked in today (without a clockOut)
    const today = new Date().toISOString().split('T')[0];
    const records = await db.getAttendance();
    const existing = records.find(r => r.employeeId === employeeId && r.date === today && r.clockOut === null);
    if (existing) {
      return res.status(400).json({ error: "Employee is already clocked in today" });
    }

    const record = await db.clockInEmployee(employeeId, employeeName);
    return res.status(201).json(record);
  } catch (error) {
    return res.status(500).json({ error: "Error clocking in" });
  }
});

app.post('/api/attendance/clock-out', async (req, res) => {
  const { employeeId } = req.body;
  if (!employeeId) {
    return res.status(400).json({ error: "Employee ID is required for clock out" });
  }

  try {
    const record = await db.clockOutEmployee(employeeId);
    if (!record) {
      return res.status(404).json({ error: "Active clock-in session not found for today" });
    }
    return res.json(record);
  } catch (error) {
    return res.status(500).json({ error: "Error clocking out" });
  }
});

// 7. Customer Management
app.get('/api/customers', async (req, res) => {
  try {
    const customers = await db.getCustomers();
    return res.json(customers);
  } catch (error) {
    return res.status(500).json({ error: "Error fetching customers" });
  }
});

app.post('/api/customers', async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Customer name is required" });
  }

  try {
    const newCustomer = await db.addCustomer({ name, email: email || "", phone: phone || "" });
    return res.status(201).json(newCustomer);
  } catch (error) {
    return res.status(500).json({ error: "Error creating customer record" });
  }
});

// 8. Reporting Dashboard
app.get('/api/reports/dashboard', async (req, res) => {
  try {
    const sales = await db.getSales();
    const products = await db.getProducts();
    const employees = await db.getEmployees();

    // 1. Core aggregates
    const totalRevenue = sales.reduce((acc, sale) => acc + Number(sale.totalAmount), 0);
    const totalTransactions = sales.length;
    
    // Low stock count (threshold < 10)
    const lowStockAlerts = products.filter(p => p.quantity < 10).length;
    
    // Expired or expiring products
    const todayStr = new Date().toISOString().split('T')[0];
    const expiredCount = products.filter(p => p.expiryDate && p.expiryDate < todayStr).length;

    // 2. Sales per Month
    // Group sales by Month (e.g. "2026-05")
    const salesByMonth = {};
    sales.forEach(sale => {
      const month = sale.date.substring(0, 7); // "YYYY-MM"
      salesByMonth[month] = (salesByMonth[month] || 0) + Number(sale.totalAmount);
    });

    const monthlySalesArray = Object.keys(salesByMonth).sort().map(month => ({
      month,
      revenue: parseFloat(Number(salesByMonth[month]).toFixed(2))
    }));

    // 3. Best Selling Perfumes
    const productSales = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const itemName = item.productName || item.name || 'Unknown Product';
        productSales[itemName] = (productSales[itemName] || 0) + item.quantity;
      });
    });

    const bestSellers = Object.keys(productSales)
      .map(name => ({ name, unitsSold: productSales[name] }))
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    // 4. Employee Performance Reports
    const employeePerformance = {};
    // Seed all employees
    employees.forEach(emp => {
      employeePerformance[emp.id] = { id: emp.id, name: emp.name, role: emp.role, salesCount: 0, salesAmount: 0 };
    });

    sales.forEach(sale => {
      if (employeePerformance[sale.cashierId]) {
        employeePerformance[sale.cashierId].salesCount += 1;
        employeePerformance[sale.cashierId].salesAmount += Number(sale.totalAmount);
      }
    });

    const performanceRanking = Object.values(employeePerformance)
      .sort((a, b) => b.salesAmount - a.salesAmount);

    return res.json({
      summary: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalTransactions,
        lowStockAlerts,
        expiredCount,
        totalProducts: products.length
      },
      monthlySales: monthlySalesArray,
      bestSellers,
      employeePerformance: performanceRanking
    });
  } catch (error) {
    console.error("Dashboard analytics error:", error);
    return res.status(500).json({ error: "Error compiling dashboard statistics" });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Express Server running on http://localhost:${PORT}`);
});
