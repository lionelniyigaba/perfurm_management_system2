import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const Products = () => {
  const { products, addProduct, updateProduct, deleteProduct, user } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Form State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Perfume');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [supplier, setSupplier] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [error, setError] = useState('');

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStockStatus, setFilterStockStatus] = useState('All');

  // Role Permissions
  const canModify = user && (user.role === 'admin' || user.role === 'storekeeper' || user.role === 'manager');
  const canDelete = user && (user.role === 'admin' || user.role === 'storekeeper');

  const openAddModal = () => {
    setError('');
    setEditingProduct(null);
    setName('');
    setBrand('');
    setCategory('Perfume');
    setQuantity('');
    setPrice('');
    setSupplier('');
    setExpiryDate('');
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setError('');
    setEditingProduct(product);
    setName(product.name);
    setBrand(product.brand);
    setCategory(product.category);
    setQuantity(product.quantity);
    setPrice(product.price);
    setSupplier(product.supplier || '');
    setExpiryDate(product.expiryDate || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !brand || !category || quantity === '' || price === '') {
      setError('Please fill in all required fields.');
      return;
    }

    const payload = {
      name,
      brand,
      category,
      quantity: Number(quantity),
      price: Number(price),
      supplier: supplier || 'General Supplier',
      expiryDate
    };

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
      } else {
        await addProduct(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      setError(err.message || 'Action failed.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product from the registry?')) {
      try {
        await deleteProduct(id);
      } catch (err) {
        alert('Delete failed: ' + err.message);
      }
    }
  };

  // Expiration Check helpers
  const todayStr = new Date().toISOString().split('T')[0];
  const isExpired = (dateStr) => dateStr && dateStr < todayStr;
  const isExpiringSoon = (dateStr) => {
    if (!dateStr || dateStr < todayStr) return false;
    const dDate = new Date(dateStr);
    const today = new Date();
    const diffTime = Math.abs(dDate - today);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30; // within 30 days
  };

  // Filtering Logic
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || product.category === filterCategory;
    
    let matchesStock = true;
    if (filterStockStatus === 'Low') {
      matchesStock = product.quantity < 10 && product.quantity > 0;
    } else if (filterStockStatus === 'Out') {
      matchesStock = product.quantity === 0;
    } else if (filterStockStatus === 'Expired') {
      matchesStock = isExpired(product.expiryDate);
    } else if (filterStockStatus === 'Healthy') {
      matchesStock = product.quantity >= 10 && !isExpired(product.expiryDate);
    }

    return matchesSearch && matchesCategory && matchesStock;
  });

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700 }} className="gradient-text-gold">
            Perfume Products Registry
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
            {canModify ? 'Create, modify and track perfumes, body sprays and oils stock.' : 'View current perfume inventory stock catalog.'}
          </p>
        </div>
        {canModify && (
          <button onClick={openAddModal} className="btn btn-primary">
            + Register Perfume
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel" style={{
        padding: '20px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '15px',
        alignItems: 'center',
        marginBottom: '25px'
      }}>
        {/* Search */}
        <div style={{ flex: 1, minWidth: '200px' }}>
          <input 
            type="text" 
            placeholder="Search name, brand, or supplier..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '10px 14px' }}
          />
        </div>
        {/* Category Filter */}
        <div style={{ minWidth: '150px' }}>
          <select 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
            style={{ padding: '10px 14px' }}
          >
            <option value="All">All Categories</option>
            <option value="Perfume">Perfumes</option>
            <option value="Body Spray">Body Sprays</option>
            <option value="Fragrance Oil">Fragrance Oils</option>
          </select>
        </div>
        {/* Stock status filter */}
        <div style={{ minWidth: '150px' }}>
          <select 
            value={filterStockStatus} 
            onChange={(e) => setFilterStockStatus(e.target.value)}
            style={{ padding: '10px 14px' }}
          >
            <option value="All">All Stock Statuses</option>
            <option value="Healthy">Healthy (&gt;= 10 units)</option>
            <option value="Low">Low Stock (&lt; 10 units)</option>
            <option value="Out">Out of Stock</option>
            <option value="Expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        {filteredProducts.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 0' }}>No perfumes matched search filters.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Perfume Name</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Supplier</th>
                  <th>Expiry Date</th>
                  {canModify && <th style={{ textAlign: 'center' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(product => {
                  const expired = isExpired(product.expiryDate);
                  const expiring = isExpiringSoon(product.expiryDate);
                  const low = product.quantity < 10 && product.quantity > 0;
                  const out = product.quantity === 0;

                  return (
                    <tr key={product.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{product.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {product.id}</div>
                      </td>
                      <td>{product.brand}</td>
                      <td>
                        <span style={{
                          fontSize: '0.8rem', 
                          padding: '3px 8px', 
                          borderRadius: '4px',
                          background: 'rgba(255,255,255,0.06)'
                        }}>
                          {product.category}
                        </span>
                      </td>
                      <td>
                        {out ? (
                          <span className="badge badge-red">Out of Stock</span>
                        ) : low ? (
                          <span className="badge badge-yellow">{product.quantity} Units (Low)</span>
                        ) : (
                          <span style={{ fontWeight: 700, color: 'var(--teal-accent)' }}>{product.quantity} Units</span>
                        )}
                      </td>
                      <td style={{ fontWeight: 700 }}>${Number(product.price).toFixed(2)}</td>
                      <td style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{product.supplier}</td>
                      <td>
                        {product.expiryDate ? (
                          expired ? (
                            <span className="badge badge-red">Expired ({product.expiryDate})</span>
                          ) : expiring ? (
                            <span className="badge badge-yellow">⚠️ Near Expiry ({product.expiryDate})</span>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)' }}>{product.expiryDate}</span>
                          )
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>No Expiry Date</span>
                        )}
                      </td>
                      {canModify && (
                        <td>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            <button 
                              onClick={() => openEditModal(product)} 
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            >
                              Edit
                            </button>
                            {canDelete && (
                              <button 
                                onClick={() => handleDelete(product.id)} 
                                className="btn btn-danger"
                                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CRUD Product Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(9, 13, 22, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '550px',
            padding: '30px',
            borderRadius: '16px',
            border: '1px solid rgba(212, 175, 55, 0.2)'
          }}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.5rem' }} className="gradient-text-gold">
              {editingProduct ? 'Edit Fragrance Details' : 'Register New Fragrance'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Perfume Name *</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Brand *</label>
                  <input type="text" value={brand} onChange={e => setBrand(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Category *</label>
                  <select value={category} onChange={e => setCategory(e.target.value)} required>
                    <option value="Perfume">Perfume</option>
                    <option value="Body Spray">Body Spray</option>
                    <option value="Fragrance Oil">Fragrance Oil</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Quantity *</label>
                  <input type="number" min="0" value={quantity} onChange={e => setQuantity(e.target.value)} required />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Price ($) *</label>
                  <input type="number" step="0.01" min="0" value={price} onChange={e => setPrice(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Supplier</label>
                  <input type="text" placeholder="e.g. Luxury Fragrances Ltd" value={supplier} onChange={e => setSupplier(e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Expiration Date</label>
                  <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} />
                </div>
              </div>

              {error && (
                <div style={{
                  color: 'var(--danger-accent)',
                  background: 'rgba(244, 63, 94, 0.1)',
                  padding: '10px',
                  borderRadius: '6px',
                  fontSize: '0.85rem'
                }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '15px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Save Changes' : 'Register Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
