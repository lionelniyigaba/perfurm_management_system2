import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const Auth = () => {
  const { login, error: apiError, loading } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    }
  };

  const handleQuickLogin = (role) => {
    setError('');
    if (role === 'admin') {
      setEmail('admin@aroma.com');
      setPassword('admin123');
    } else if (role === 'manager') {
      setEmail('manager@aroma.com');
      setPassword('manager123');
    } else if (role === 'cashier') {
      setEmail('cashier@aroma.com');
      setPassword('cashier123');
    } else if (role === 'storekeeper') {
      setEmail('storekeeper@aroma.com');
      setPassword('storekeeper123');
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '450px',
        padding: '40px',
        borderRadius: '24px',
        border: '1px solid rgba(212, 175, 55, 0.15)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4), 0 0 40px rgba(212, 175, 55, 0.05)',
      }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ 
            fontSize: '2.5rem', 
            fontWeight: 800, 
            letterSpacing: '1px', 
            marginBottom: '4px' 
          }} className="gradient-text-gold">
            AROMA ESSENCE
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', letterSpacing: '0.05em' }}>
            LUXURY FRAGRANCE MANAGEMENT SYSTEM
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'col', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Email Address
            </label>
            <input 
              type="email" 
              placeholder="e.g. admin@aroma.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ marginTop: '15px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Password
            </label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Error Message */}
          {(error || apiError) && (
            <div style={{
              color: 'var(--danger-accent)',
              background: 'rgba(244, 63, 94, 0.1)',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '0.85rem',
              textAlign: 'center',
              border: '1px solid rgba(244, 63, 94, 0.2)',
              marginTop: '10px'
            }}>
              {error || apiError}
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
            style={{ width: '100%', marginTop: '20px', padding: '12px' }}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo logins for ease of testing */}
        <div style={{ marginTop: '35px', borderTop: '1px solid var(--glass-border)', paddingTop: '25px' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '15px', fontWeight: 600 }}>
            QUICK DEMO LOGINS (CLICK TO AUTO-FILL)
          </p>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '10px' 
          }}>
            <button 
              type="button" 
              onClick={() => handleQuickLogin('admin')}
              className="btn btn-secondary" 
              style={{ fontSize: '0.75rem', padding: '8px 10px', textTransform: 'uppercase' }}
            >
              👑 Admin
            </button>
            <button 
              type="button" 
              onClick={() => handleQuickLogin('manager')}
              className="btn btn-secondary" 
              style={{ fontSize: '0.75rem', padding: '8px 10px', textTransform: 'uppercase' }}
            >
              📈 Manager
            </button>
            <button 
              type="button" 
              onClick={() => handleQuickLogin('cashier')}
              className="btn btn-secondary" 
              style={{ fontSize: '0.75rem', padding: '8px 10px', textTransform: 'uppercase' }}
            >
              💸 Cashier
            </button>
            <button 
              type="button" 
              onClick={() => handleQuickLogin('storekeeper')}
              className="btn btn-secondary" 
              style={{ fontSize: '0.75rem', padding: '8px 10px', textTransform: 'uppercase' }}
            >
              📦 Storekeeper
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
