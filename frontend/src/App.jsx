import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Sales } from './pages/Sales';
import { Inventory } from './pages/Inventory';
import { Employees } from './pages/Employees';
import { Customers } from './pages/Customers';

const MainLayout = () => {
  const { user, logout } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!user) {
    return <Auth />;
  }

  // Render active component
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <Products />;
      case 'sales':
        return <Sales />;
      case 'inventory':
        return <Inventory />;
      case 'employees':
        return <Employees />;
      case 'customers':
        return <Customers />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Panel */}
      <aside className="glass-panel" style={{
        width: 'var(--sidebar-width)',
        position: 'fixed',
        top: '20px',
        left: '20px',
        bottom: '20px',
        borderRadius: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '30px 20px',
        zIndex: 100,
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        {/* Brand */}
        <div>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '1px' }} className="gradient-text-gold">
              AROMA ESSENCE
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '0.1em' }}>
              INVENTORY & SALES
            </span>
          </div>

          {/* Navigation Links */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { id: 'dashboard', label: '📊 Dashboard', roles: ['admin', 'manager', 'cashier', 'storekeeper'] },
              { id: 'products', label: '📦 Perfumes Registry', roles: ['admin', 'manager', 'cashier', 'storekeeper'] },
              { id: 'sales', label: '💸 Sales Terminal', roles: ['admin', 'cashier'] },
              { id: 'inventory', label: '📥 Stock Control', roles: ['admin', 'manager', 'storekeeper'] },
              { id: 'employees', label: '⏱ Shift Attendance', roles: ['admin', 'manager', 'cashier', 'storekeeper'] },
              { id: 'customers', label: '👥 Loyalty Database', roles: ['admin', 'manager', 'cashier'] }
            ].map(tab => {
              // Hide tabs if employee role is not allowed
              if (!tab.roles.includes(user.role)) return null;

              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    width: '100%',
                    padding: '12px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    textAlign: 'left',
                    fontSize: '0.95rem',
                    fontWeight: isActive ? 600 : 500,
                    cursor: 'pointer',
                    background: isActive ? 'var(--gold-gradient)' : 'transparent',
                    color: isActive ? '#090d16' : 'var(--text-secondary)',
                    boxShadow: isActive ? 'var(--gold-glow)' : 'none',
                    transition: 'var(--transition-smooth)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Log out */}
        <div style={{
          borderTop: '1px solid var(--glass-border)',
          paddingTop: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'var(--rose-gold-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              color: '#090d16',
              fontSize: '0.9rem'
            }}>
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h5 style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</h5>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold' }}>{user.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="btn btn-secondary"
            style={{ width: '100%', padding: '8px', fontSize: '0.8rem', borderColor: 'rgba(244,63,94,0.25)', color: 'var(--danger-accent)' }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Page Area */}
      <main className="main-content">
        <div className="glass-panel" style={{
          padding: '30px',
          minHeight: 'calc(100vh - 60px)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
