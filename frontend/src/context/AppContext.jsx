import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const API_BASE_URL = 'http://localhost:5000/api';

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [inventoryLogs, setInventoryLogs] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize Auth from LocalStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('aroma_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Fetch all initial data when user logs in
  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchProducts(),
        fetchSales(),
        fetchCustomers(),
        fetchEmployees(),
        fetchAttendance(),
        fetchInventoryLogs(),
        fetchDashboardData()
      ]);
    } catch (err) {
      console.error("Error fetching initial data", err);
    } finally {
      setLoading(false);
    }
  };

  // 1. Authentication API
  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }
      setUser(data.user);
      localStorage.setItem('aroma_user', JSON.stringify(data.user));
      return data.user;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST' });
    } catch (e) {
      console.error("Logout request failed", e);
    }
    setUser(null);
    localStorage.removeItem('aroma_user');
  };

  // 2. Product API
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/products`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addProduct = async (productData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProducts(prev => [...prev, data]);
      fetchDashboardData(); // Refresh analytics
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const updateProduct = async (id, updateData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProducts(prev => prev.map(p => p.id === id ? data : p));
      fetchDashboardData();
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const deleteProduct = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProducts(prev => prev.filter(p => p.id !== id));
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 3. Sales API
  const fetchSales = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/sales`);
      const data = await res.json();
      setSales(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addSale = async (saleData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...saleData,
          cashierId: user.id,
          cashierName: user.name
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setSales(prev => [...prev, data]);
      // Sync products, logs, customers, dashboard, and performance lists since checkout updates them
      fetchProducts();
      fetchInventoryLogs();
      fetchCustomers();
      fetchDashboardData();
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 4. Inventory Logs API
  const fetchInventoryLogs = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/inventory/logs`);
      const data = await res.json();
      setInventoryLogs(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addInventoryLog = async (logData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/inventory/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...logData, user: user.name })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setInventoryLogs(prev => [data, ...prev]);
      fetchProducts(); // Update quantities
      fetchDashboardData();
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 5. Employee API
  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/employees`);
      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addEmployee = async (employeeData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setEmployees(prev => [...prev, data]);
      fetchDashboardData();
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 6. Attendance API
  const fetchAttendance = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/attendance`);
      const data = await res.json();
      setAttendance(data);
    } catch (err) {
      console.error(err);
    }
  };

  const clockIn = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/attendance/clock-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: user.id, employeeName: user.name })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setAttendance(prev => [...prev, data]);
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const clockOut = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/attendance/clock-out`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: user.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setAttendance(prev => prev.map(a => a.id === data.id ? data : a));
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 7. Customer API
  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/customers`);
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addCustomer = async (customerData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCustomers(prev => [...prev, data]);
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // 8. Dashboard Analytics API
  const fetchDashboardData = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/reports/dashboard`);
      const data = await res.json();
      setDashboardData(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      products,
      sales,
      customers,
      employees,
      attendance,
      inventoryLogs,
      dashboardData,
      loading,
      error,
      login,
      logout,
      addProduct,
      updateProduct,
      deleteProduct,
      addSale,
      addInventoryLog,
      addEmployee,
      clockIn,
      clockOut,
      addCustomer,
      refreshData: fetchAllData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
