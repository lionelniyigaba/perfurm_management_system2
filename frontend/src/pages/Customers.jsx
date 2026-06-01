import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const Customers = () => {
  const { customers, sales, addCustomer } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  // Registration Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name) {
      setError('Please provide the customer name.');
      return;
    }

    try {
      const res = await addCustomer({ name, email, phone });
      setSuccess(`Loyalty Customer "${res.name}" successfully registered!`);
      setName('');
      setEmail('');
      setPhone('');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Error registering customer.');
    }
  };

  // Filter customers list
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
  
  // Find customer purchase history
  const purchaseHistory = selectedCustomerId 
    ? sales.filter(s => s.customerId === selectedCustomerId)
    : [];

  const getTierBadgeClass = (tier) => {
    if (tier === 'Gold') return 'badge-yellow';
    if (tier === 'Silver') return 'badge-green';
    return 'badge'; // Bronze/Default
  };

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }} className="gradient-text-gold">
          Customer Loyalty Database
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
          Monitor customer relationships, award loyalty tiers, and review detailed transaction histories.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '25px',
        alignItems: 'start'
      }}>
        {/* Left Side: Register Customer Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Register Loyalty Account</h3>
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Full Name *</label>
                <input type="text" placeholder="e.g. Alice Johnson" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Email Address</label>
                <input type="email" placeholder="customer@mail.com" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Phone Number</label>
                <input type="text" placeholder="e.g. 555-0192" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>

              {error && (
                <div style={{ color: 'var(--danger-accent)', background: 'rgba(244,63,94,0.1)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem' }}>
                  {error}
                </div>
              )}
              {success && (
                <div style={{ color: 'var(--teal-accent)', background: 'rgba(13,211,158,0.1)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem' }}>
                  {success}
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
                Create Account
              </button>
            </form>
          </div>

          {/* Quick Stats */}
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>REGISTERED</p>
              <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--gold-primary)', marginTop: '4px' }}>{customers.length}</p>
            </div>
            <div style={{ width: '1px', background: 'var(--glass-border)', height: '40px', alignSelf: 'center' }} />
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>GOLD TIER</p>
              <p style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>{customers.filter(c => c.tier === 'Gold').length}</p>
            </div>
          </div>
        </div>

        {/* Right Side: Customer list and History drawer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          {/* Customers Registry Table */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Loyalty Directory</h3>
              <input 
                type="text" 
                placeholder="Search name, phone or email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ width: '250px', padding: '8px 12px' }}
              />
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email Address</th>
                    <th>Phone Number</th>
                    <th>Points</th>
                    <th>Tier</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No customers found.</td>
                    </tr>
                  ) : (
                    filteredCustomers.map(cust => (
                      <tr key={cust.id} style={{
                        background: selectedCustomerId === cust.id ? 'rgba(212,175,55,0.06)' : 'transparent',
                        borderColor: selectedCustomerId === cust.id ? 'rgba(212,175,55,0.2)' : 'var(--glass-border)'
                      }}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{cust.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {cust.id}</div>
                        </td>
                        <td>{cust.email || <span style={{ color: 'var(--text-muted)' }}>--</span>}</td>
                        <td>{cust.phone || <span style={{ color: 'var(--text-muted)' }}>--</span>}</td>
                        <td style={{ fontWeight: 700, color: 'var(--gold-primary)' }}>{cust.loyaltyPoints} pts</td>
                        <td>
                          <span className={`badge ${getTierBadgeClass(cust.tier)}`}>
                            {cust.tier}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <button 
                              onClick={() => setSelectedCustomerId(cust.id)} 
                              className="btn btn-secondary"
                              style={{ 
                                padding: '6px 12px', 
                                fontSize: '0.8rem',
                                background: selectedCustomerId === cust.id ? 'var(--gold-primary)' : 'rgba(255,255,255,0.06)',
                                color: selectedCustomerId === cust.id ? '#090d16' : 'var(--text-primary)',
                                border: 'none'
                              }}
                            >
                              View History
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Customer History Log Panel */}
          {selectedCustomer && (
            <div className="glass-panel animate-fade-in" style={{ padding: '24px', border: '1px solid rgba(212,175,55,0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }} className="gradient-text-gold">
                    Purchase History: {selectedCustomer.name}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '2px' }}>
                    Loyalty Status: <strong>{selectedCustomer.tier} Membership</strong> ({selectedCustomer.loyaltyPoints} total points earned)
                  </p>
                </div>
                <button 
                  onClick={() => setSelectedCustomerId(null)}
                  className="btn btn-secondary" 
                  style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                >
                  ✕ Close History
                </button>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Invoice No</th>
                      <th>Date</th>
                      <th>Items Purchased</th>
                      <th>Payment</th>
                      <th style={{ textAlign: 'right' }}>Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchaseHistory.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>
                          No purchases recorded yet for this customer.
                        </td>
                      </tr>
                    ) : (
                      purchaseHistory.map(sale => (
                        <tr key={sale.id}>
                          <td style={{ fontWeight: 600, color: 'var(--gold-primary)' }}>{sale.invoiceNumber}</td>
                          <td style={{ fontSize: '0.85rem' }}>{formatDate(sale.date)}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '0.85rem' }}>
                              {sale.items.map((it, idx) => (
                                <span key={idx} style={{ color: 'var(--text-secondary)' }}>
                                  {it.name} (x{it.quantity})
                                </span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>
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
          )}
        </div>
      </div>
    </div>
  );
};
