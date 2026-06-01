import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const Inventory = () => {
  const { products, inventoryLogs, addInventoryLog, user } = useApp();

  // Form State
  const [selectedProductId, setSelectedProductId] = useState('');
  const [type, setType] = useState('Stock-In');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Role permissions
  const canAdjust = user && (user.role === 'admin' || user.role === 'storekeeper' || user.role === 'manager');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!selectedProductId || !quantity || Number(quantity) <= 0) {
      setError('Please select a product and enter a valid quantity.');
      return;
    }

    const prod = products.find(p => p.id === selectedProductId);
    if (!prod) {
      setError('Invalid product selected.');
      return;
    }

    // Check stock boundaries
    if (type === 'Stock-Out' && prod.quantity < Number(quantity)) {
      setError(`Cannot stock out ${quantity} units. Only ${prod.quantity} units are currently in stock.`);
      return;
    }

    try {
      await addInventoryLog({
        productId: prod.id,
        productName: prod.name,
        type,
        quantity: Number(quantity),
        reason: reason || (type === 'Stock-In' ? 'Standard Restock' : 'Damaged Goods Write-off')
      });

      setSuccessMsg(`Inventory log recorded: ${prod.name} successfully updated.`);
      setSelectedProductId('');
      setQuantity('');
      setReason('');
      
      // Auto fade success message
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Error executing adjustment.');
    }
  };

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleString();
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }} className="gradient-text-gold">
          Inventory Stock Control
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
          {canAdjust 
            ? 'Track warehouse stock-in and stock-out logs, restock fragrances, and audit stock levels.'
            : 'View warehouse stock adjustment log details.'}
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: canAdjust ? '1fr 2fr' : '1fr',
        gap: '25px',
        alignItems: 'start'
      }}>
        {/* Left column: Manual Adjustment Form */}
        {canAdjust && (
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Record Stock Adjustment</h3>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Select Perfume Product *</label>
                <select 
                  value={selectedProductId} 
                  onChange={e => setSelectedProductId(e.target.value)}
                  required
                >
                  <option value="">-- Choose Product --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.brand}) [In Stock: {p.quantity}]
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Adjustment Type *</label>
                  <select value={type} onChange={e => setType(e.target.value)} required>
                    <option value="Stock-In">📥 Stock-In (Restock)</option>
                    <option value="Stock-Out">📤 Stock-Out (Reduction)</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Adjustment Qty *</label>
                  <input 
                    type="number" 
                    min="1" 
                    value={quantity} 
                    onChange={e => setQuantity(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Adjustment Reason / Notes</label>
                <textarea 
                  rows="3" 
                  placeholder="e.g. Supplier Shipment No. 422, Tester bottle allocation, damaged container write-off..."
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                />
              </div>

              {/* Feedback messages */}
              {error && (
                <div style={{ color: 'var(--danger-accent)', background: 'rgba(244,63,94,0.1)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem' }}>
                  {error}
                </div>
              )}
              {successMsg && (
                <div style={{ color: 'var(--teal-accent)', background: 'rgba(13,211,158,0.1)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem' }}>
                  {successMsg}
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
                Commit Stock Log
              </button>
            </form>
          </div>
        )}

        {/* Right column: Audit History Logs list */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Inventory Audit History Logs</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Perfume Product</th>
                  <th>Action</th>
                  <th>Adjust Qty</th>
                  <th>Reason/Notes</th>
                  <th>Authorized By</th>
                </tr>
              </thead>
              <tbody>
                {inventoryLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No inventory stock logs recorded.</td>
                  </tr>
                ) : (
                  [...inventoryLogs].reverse().map(log => (
                    <tr key={log.id}>
                      <td style={{ fontSize: '0.85rem' }}>{formatDate(log.date)}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{log.productName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {log.productId}</div>
                      </td>
                      <td>
                        <span className={`badge ${log.type === 'Stock-In' ? 'badge-green' : 'badge-red'}`}>
                          {log.type === 'Stock-In' ? 'Stock-In' : 'Stock-Out'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: log.type === 'Stock-In' ? 'var(--teal-accent)' : 'var(--danger-accent)' }}>
                        {log.type === 'Stock-In' ? '+' : '-'}{log.quantity}
                      </td>
                      <td style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{log.reason}</td>
                      <td>
                        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{log.user}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
