import React from 'react';
import { useApp } from '../context/AppContext';

export const Dashboard = () => {
  const { dashboardData, products, sales } = useApp();

  if (!dashboardData) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading analytical intelligence...</p>
      </div>
    );
  }

  const { summary, monthlySales, bestSellers, employeePerformance } = dashboardData;

  // Custom SVG Chart parameters
  const maxRevenue = monthlySales.length > 0 ? Math.max(...monthlySales.map(m => m.revenue)) : 1000;
  const maxUnits = bestSellers.length > 0 ? Math.max(...bestSellers.map(b => b.unitsSold)) : 10;

  // Date formatter
  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  // Check for critical inventory issues
  const todayStr = new Date().toISOString().split('T')[0];
  const criticalProducts = products.filter(p => p.quantity < 5 || (p.expiryDate && p.expiryDate < todayStr));

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '6px' }} className="gradient-text-gold">
            System Analytics
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Real-time business performance overview for Aroma Essence Ltd.
          </p>
        </div>
        <div className="badge badge-green" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
          ● System Active (JSON Local DB Mode)
        </div>
      </div>

      {/* Grid: Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
        marginBottom: '35px'
      }}>
        {/* Total Revenue */}
        <div className="glass-panel" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--gold-gradient)' }} />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>TOTAL REVENUE</p>
          <p style={{ fontSize: '2rem', fontWeight: 800, marginTop: '8px', color: 'var(--gold-primary)' }}>
            ${summary.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>All recorded sales invoices</p>
        </div>

        {/* Total Transactions */}
        <div className="glass-panel" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--rose-gold-gradient)' }} />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>TOTAL TRANSACTIONS</p>
          <p style={{ fontSize: '2rem', fontWeight: 800, marginTop: '8px', color: '#b76e79' }}>
            {summary.totalTransactions}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Invoices processed successfully</p>
        </div>

        {/* Low Stock Alerts */}
        <div className="glass-panel" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--danger-accent)' }} />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>LOW STOCK ALERTS</p>
          <p style={{ fontSize: '2rem', fontWeight: 800, marginTop: '8px', color: 'var(--danger-accent)' }}>
            {summary.lowStockAlerts}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Items with quantity &lt; 10 units</p>
        </div>

        {/* Expired Products */}
        <div className="glass-panel" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'rgba(251, 191, 36, 1)' }} />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>EXPIRED FRAGRANCES</p>
          <p style={{ fontSize: '2rem', fontWeight: 800, marginTop: '8px', color: '#fbbf24' }}>
            {summary.expiredCount}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Products past shelf-life date</p>
        </div>
      </div>

      {/* Grid: Charts & Performance */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '25px',
        marginBottom: '35px'
      }}>
        {/* Revenue Trend Chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Monthly Revenue Trend</h3>
          {monthlySales.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '50px 0' }}>No sales data available yet.</p>
          ) : (
            <div style={{ width: '100%', height: '220px', position: 'relative' }}>
              {/* SVG Area Line Chart */}
              <svg viewBox="0 0 400 180" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--gold-primary)" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="var(--gold-primary)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal grid lines */}
                <line x1="0" y1="20" x2="400" y2="20" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                <line x1="0" y1="70" x2="400" y2="70" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                <line x1="0" y1="120" x2="400" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                <line x1="0" y1="160" x2="400" y2="160" stroke="rgba(255,255,255,0.1)" />

                {/* Draw Plot Line */}
                {(() => {
                  const points = monthlySales.map((m, index) => {
                    const x = monthlySales.length > 1 ? (index / (monthlySales.length - 1)) * 400 : 200;
                    const y = 160 - (m.revenue / maxRevenue) * 130;
                    return `${x},${y}`;
                  }).join(' ');

                  const areaPoints = `0,160 ${points} 400,160`;

                  return (
                    <>
                      <polygon points={areaPoints} fill="url(#chartGlow)" />
                      <polyline points={points} fill="none" stroke="var(--gold-primary)" strokeWidth="3" />
                      {/* Dots on line */}
                      {monthlySales.map((m, index) => {
                        const x = monthlySales.length > 1 ? (index / (monthlySales.length - 1)) * 400 : 200;
                        const y = 160 - (m.revenue / maxRevenue) * 130;
                        return (
                          <g key={index}>
                            <circle cx={x} cy={y} r="5" fill="#090d16" stroke="var(--gold-primary)" strokeWidth="2" />
                            <text x={x} y={y - 12} fill="var(--text-primary)" fontSize="10" textAnchor="middle" fontWeight="600">
                              ${Math.round(m.revenue)}
                            </text>
                            <text x={x} y="176" fill="var(--text-secondary)" fontSize="10" textAnchor="middle">
                              {m.month.split('-')[1] === '05' ? 'May' : m.month}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>
          )}
        </div>

        {/* Best Selling Perfumes Bar Chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Top Selling Products</h3>
          {bestSellers.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '50px 0' }}>No products sold yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '5px 0' }}>
              {bestSellers.map((item, idx) => {
                const percentage = (item.unitsSold / maxUnits) * 100;
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ fontWeight: 600 }}>{item.name}</span>
                      <span style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>{item.unitsSold} units</span>
                    </div>
                    <div style={{ height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '5px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${percentage}%`,
                        background: 'linear-gradient(90deg, #b76e79 0%, #d4af37 100%)',
                        borderRadius: '5px',
                        transition: 'width 1s ease'
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Grid: Alerts & Employee leader boards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '25px'
      }}>
        {/* Critical Stock Alerts Panel */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            ⚠️ Urgent Inventory Attention
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
            {criticalProducts.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--teal-accent)', background: 'rgba(13,211,158,0.05)', borderRadius: '8px', border: '1px solid rgba(13,211,158,0.1)' }}>
                ✓ All stock and expiry levels are healthy.
              </div>
            ) : (
              criticalProducts.map((p, idx) => {
                const isExpired = p.expiryDate && p.expiryDate < todayStr;
                const isOut = p.quantity === 0;
                return (
                  <div key={idx} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    background: isExpired ? 'rgba(244, 63, 94, 0.08)' : 'rgba(251, 191, 36, 0.08)',
                    border: `1px solid ${isExpired ? 'rgba(244, 63, 94, 0.15)' : 'rgba(251, 191, 36, 0.15)'}`
                  }}>
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{p.name}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Brand: {p.brand} | Supplier: {p.supplier}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      {isExpired ? (
                        <span className="badge badge-red">EXPIRED ({p.expiryDate})</span>
                      ) : isOut ? (
                        <span className="badge badge-red">OUT OF STOCK</span>
                      ) : (
                        <span className="badge badge-yellow">LOW STOCK ({p.quantity} units)</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Employee Performance Leaderboard */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '18px' }}>Staff Sales Leaderboard</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Staff Name</th>
                  <th>Role</th>
                  <th style={{ textAlign: 'right' }}>Total Sales</th>
                </tr>
              </thead>
              <tbody>
                {employeePerformance.map((emp, index) => (
                  <tr key={emp.id}>
                    <td>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        fontWeight: 'bold',
                        fontSize: '0.8rem',
                        background: index === 0 ? 'var(--gold-gradient)' : index === 1 ? 'var(--rose-gold-gradient)' : 'rgba(255,255,255,0.08)',
                        color: index === 0 ? '#090d16' : 'white'
                      }}>
                        {index + 1}
                      </span>
                    </td>
                    <td><div style={{ fontWeight: 600 }}>{emp.name}</div></td>
                    <td><span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{emp.role}</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: emp.salesAmount > 0 ? 'var(--teal-accent)' : 'var(--text-muted)' }}>
                      ${emp.salesAmount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Sales History Section */}
      <div className="glass-panel" style={{ padding: '24px', marginTop: '25px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '18px' }}>Recent Sales Transactions</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Date / Time</th>
                <th>Cashier</th>
                <th>Customer</th>
                <th>Payment Method</th>
                <th style={{ textAlign: 'right' }}>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No transactions found.</td>
                </tr>
              ) : (
                [...sales].reverse().slice(0, 5).map(sale => (
                  <tr key={sale.id}>
                    <td style={{ fontWeight: 600, color: 'var(--gold-primary)' }}>{sale.invoiceNumber}</td>
                    <td>{formatDate(sale.date)}</td>
                    <td>{sale.cashierName}</td>
                    <td>{sale.customerName}</td>
                    <td>
                      <span className="badge badge-green" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', border: 'none' }}>
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--teal-accent)' }}>
                      ${Number(sale.totalAmount).toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
