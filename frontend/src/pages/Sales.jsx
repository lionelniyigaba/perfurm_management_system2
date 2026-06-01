import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const Sales = () => {
  const { products, customers, addSale, addCustomer, user } = useApp();

  // Cart state
  const [cart, setCart] = useState([]);
  
  // Checkout metadata
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [checkoutReceipt, setCheckoutReceipt] = useState(null);
  
  // Quick Customer Registration inside sales console
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [customerError, setCustomerError] = useState('');

  // Search products
  const [searchQuery, setSearchQuery] = useState('');

  // Add to cart helper
  const addToCart = (product) => {
    if (product.quantity <= 0) {
      alert('This fragrance is currently out of stock.');
      return;
    }

    const existingIndex = cart.findIndex(item => item.id === product.id);
    if (existingIndex !== -1) {
      const newQty = cart[existingIndex].quantity + 1;
      if (newQty > product.quantity) {
        alert(`Cannot add more. Only ${product.quantity} units are available in inventory.`);
        return;
      }
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity = newQty;
      updatedCart[existingIndex].total = newQty * product.price;
      setCart(updatedCart);
    } else {
      setCart([...cart, {
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        quantity: 1,
        total: product.price,
        stockMax: product.quantity
      }]);
    }
  };

  // Update cart quantity
  const updateCartQty = (productId, newQty) => {
    const qty = parseInt(newQty);
    if (isNaN(qty) || qty <= 0) return;

    const item = cart.find(item => item.id === productId);
    if (qty > item.stockMax) {
      alert(`Cannot exceed available stock of ${item.stockMax} units.`);
      return;
    }

    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        return {
          ...item,
          quantity: qty,
          total: qty * item.price
        };
      }
      return item;
    }));
  };

  // Remove from cart
  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  // Customer Loyalty Calculations
  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
  let discountPercent = 0;
  if (selectedCustomer) {
    if (selectedCustomer.tier === 'Gold') discountPercent = 0.10; // 10%
    else if (selectedCustomer.tier === 'Silver') discountPercent = 0.05; // 5%
  }

  // Calculate pricing aggregates
  const subtotal = cart.reduce((acc, item) => acc + item.total, 0);
  const discountAmount = subtotal * discountPercent;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * 0.08; // 8% sales tax
  const totalAmount = taxableAmount + taxAmount;

  // Checkout Execution
  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Your sales cart is empty.');
      return;
    }

    const salePayload = {
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.total
      })),
      customerId: selectedCustomer ? selectedCustomer.id : null,
      customerName: selectedCustomer ? selectedCustomer.name : 'Guest Customer',
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      totalAmount,
      paymentMethod
    };

    try {
      const response = await addSale(salePayload);
      setCheckoutReceipt(response);
      setCart([]); // Clear cart
      setSelectedCustomerId(''); // Clear customer
    } catch (e) {
      alert('Error finalizing transaction: ' + e.message);
    }
  };

  // Register loyalty customer
  const handleRegisterCustomer = async (e) => {
    e.preventDefault();
    if (!newCustName) {
      setCustomerError('Customer name is required');
      return;
    }
    setCustomerError('');
    try {
      const res = await addCustomer({ name: newCustName, email: newCustEmail, phone: newCustPhone });
      setSelectedCustomerId(res.id); // Auto-select newly registered customer
      setIsCustomerModalOpen(false);
      setNewCustName('');
      setNewCustEmail('');
      setNewCustPhone('');
    } catch (err) {
      setCustomerError(err.message || 'Registration failed');
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  // Filter products for quick search in panel
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Page Title */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }} className="gradient-text-gold">
          Sales Invoice Terminal
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
          Record customer purchases, calculate loyalty benefits, and dispatch receipts.
        </p>
      </div>

      {/* Main Terminal Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '25px',
        alignItems: 'start'
      }}>
        {/* Left Side: Product Selector Grid */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Fragrance Catalog</h3>
            <input 
              type="text" 
              placeholder="Search by perfume or brand name..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '250px', padding: '8px 12px' }}
            />
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '15px',
            maxHeight: '520px',
            overflowY: 'auto',
            paddingRight: '4px'
          }}>
            {filteredProducts.length === 0 ? (
              <p style={{ gridColumn: '1/-1', color: 'var(--text-secondary)', textAlign: 'center', padding: '40px' }}>
                No fragrances match search.
              </p>
            ) : (
              filteredProducts.map(p => {
                const isOut = p.quantity <= 0;
                return (
                  <div key={p.id} className="glass-panel" style={{
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    opacity: isOut ? 0.6 : 1,
                    minHeight: '160px',
                    background: 'rgba(15, 23, 42, 0.4)'
                  }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.brand}</span>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '2px', height: '40px', overflow: 'hidden' }}>{p.name}</h4>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--gold-primary)' }}>${Number(p.price).toFixed(2)}</span>
                        {isOut ? (
                          <span style={{ color: 'var(--danger-accent)', fontSize: '0.75rem', fontWeight: 600 }}>Out of stock</span>
                        ) : (
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{p.quantity} left</span>
                        )}
                      </div>
                    </div>
                    <button 
                      onClick={() => addToCart(p)}
                      disabled={isOut}
                      className="btn btn-secondary"
                      style={{ 
                        marginTop: '15px', 
                        width: '100%', 
                        padding: '6px 12px', 
                        fontSize: '0.8rem',
                        background: isOut ? 'rgba(255,255,255,0.02)' : 'rgba(212, 175, 55, 0.1)',
                        borderColor: isOut ? 'transparent' : 'rgba(212, 175, 55, 0.25)',
                        color: isOut ? 'var(--text-muted)' : 'var(--text-primary)'
                      }}
                    >
                      + Add to Invoice
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Sales Cart and Checkout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Sales Invoice Details</h3>
            
            {/* Customer select / Quick register */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Loyalty Customer</label>
                <select 
                  value={selectedCustomerId} 
                  onChange={e => setSelectedCustomerId(e.target.value)}
                  style={{ padding: '10px' }}
                >
                  <option value="">Guest (No Loyalty Points)</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.tier} Tier, {c.loyaltyPoints} pts)
                    </option>
                  ))}
                </select>
              </div>
              <button 
                type="button" 
                onClick={() => setIsCustomerModalOpen(true)}
                className="btn btn-secondary"
                style={{ alignSelf: 'flex-end', height: '44px', padding: '10px 14px' }}
                title="Register New Customer"
              >
                + Register
              </button>
            </div>

            {/* Cart Table list */}
            <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '15px' }}>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px' }}>CART ITEMS</p>
              {cart.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '25px 0' }}>Cart is empty. Add perfumes from catalog.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto', paddingRight: '4px' }}>
                  {cart.map(item => (
                    <div key={item.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'rgba(255,255,255,0.02)',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--glass-border)'
                    }}>
                      <div style={{ flex: 1, minWidth: 0, marginRight: '10px' }}>
                        <h5 style={{ fontSize: '0.9rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</h5>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>${Number(item.price).toFixed(2)} each</p>
                      </div>
                      
                      {/* Quantity input */}
                      <input 
                        type="number" 
                        min="1" 
                        max={item.stockMax}
                        value={item.quantity}
                        onChange={e => updateCartQty(item.id, e.target.value)}
                        style={{ width: '60px', padding: '5px 8px', textAlign: 'center', marginRight: '10px' }}
                      />

                      <div style={{ width: '70px', textAlign: 'right', fontWeight: 700, marginRight: '10px' }}>
                        ${Number(item.total).toFixed(2)}
                      </div>

                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="btn"
                        style={{ background: 'transparent', padding: '5px', color: 'var(--danger-accent)', cursor: 'pointer' }}
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContext: 'space-between', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Cart Subtotal:</span>
                <span style={{ fontWeight: 600 }}>${Number(subtotal).toFixed(2)}</span>
              </div>
              {discountPercent > 0 && (
                <div style={{ display: 'flex', justifyContext: 'space-between', justifyContent: 'space-between', color: 'var(--teal-accent)' }}>
                  <span>Loyalty Discount ({discountPercent * 100}%):</span>
                  <span>-${Number(discountAmount).toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContext: 'space-between', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Sales Tax (8%):</span>
                <span>${Number(taxAmount).toFixed(2)}</span>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                fontSize: '1.25rem', 
                fontWeight: 700, 
                borderTop: '1px solid var(--glass-border)', 
                paddingTop: '10px', 
                marginTop: '5px',
                color: 'var(--gold-primary)'
              }}>
                <span>Total Amount:</span>
                <span>${Number(totalAmount).toFixed(2)}</span>
              </div>
            </div>

            {/* Payment & Checkout action */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Payment Method</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                  <option value="Cash">💵 Cash</option>
                  <option value="Card">💳 Card</option>
                  <option value="Mobile Money">📱 Mobile Money</option>
                </select>
              </div>

              <button 
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px', fontWeight: 'bold', fontSize: '1rem', marginTop: '10px' }}
              >
                Checkout & Print Invoice
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Registration Modal */}
      {isCustomerModalOpen && (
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
          <div className="glass-panel" style={{ width: '400px', padding: '30px', borderRadius: '16px' }}>
            <h3 style={{ marginBottom: '15px' }} className="gradient-text-gold">Register Customer</h3>
            <form onSubmit={handleRegisterCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '4px' }}>Full Name *</label>
                <input type="text" value={newCustName} onChange={e => setNewCustName(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '4px' }}>Email</label>
                <input type="email" placeholder="customer@mail.com" value={newCustEmail} onChange={e => setNewCustEmail(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '4px' }}>Phone Number</label>
                <input type="text" placeholder="555-xxxx" value={newCustPhone} onChange={e => setNewCustPhone(e.target.value)} />
              </div>

              {customerError && (
                <div style={{ color: 'var(--danger-accent)', background: 'rgba(244,63,94,0.1)', padding: '8px', borderRadius: '6px', fontSize: '0.8rem' }}>
                  {customerError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsCustomerModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Register & Select</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Receipt Modal */}
      {checkoutReceipt && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(9, 13, 22, 0.9)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1100
        }}>
          {/* Printable Invoice Container */}
          <div className="glass-panel print-receipt" style={{
            width: '100%',
            maxWidth: '480px',
            padding: '30px',
            borderRadius: '16px',
            background: '#ffffff',
            color: '#1e293b',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
          }}>
            {/* Header info */}
            <div style={{ textAlign: 'center', borderBottom: '2px dashed #cbd5e1', paddingBottom: '15px', marginBottom: '15px' }}>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', letterSpacing: '1px' }}>AROMA ESSENCE LTD</h2>
              <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Luxury Fragrances, Sprays & Essential Oils</p>
              <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Avenue Plaza, Shop B12 | Tel: +256-555-0100</p>
            </div>

            {/* Metadata Info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', color: '#475569', marginBottom: '15px' }}>
              <div>
                <strong>Invoice No:</strong> {checkoutReceipt.invoiceNumber}
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>Date:</strong> {new Date(checkoutReceipt.date).toLocaleString()}
              </div>
              <div>
                <strong>Cashier:</strong> {checkoutReceipt.cashierName}
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>Customer:</strong> {checkoutReceipt.customerName}
              </div>
            </div>

            {/* Items Table */}
            <table style={{ width: '100%', fontSize: '0.85rem', marginBottom: '15px', color: '#1e293b' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #cbd5e1' }}>
                  <th style={{ color: '#475569', padding: '6px 0', background: 'transparent' }}>Description</th>
                  <th style={{ color: '#475569', padding: '6px 0', background: 'transparent', textAlign: 'center' }}>Qty</th>
                  <th style={{ color: '#475569', padding: '6px 0', background: 'transparent', textAlign: 'right' }}>Price</th>
                  <th style={{ color: '#475569', padding: '6px 0', background: 'transparent', textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {checkoutReceipt.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '6px 0', background: 'transparent' }}>{item.name}</td>
                    <td style={{ padding: '6px 0', background: 'transparent', textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ padding: '6px 0', background: 'transparent', textAlign: 'right' }}>${Number(item.price).toFixed(2)}</td>
                    <td style={{ padding: '6px 0', background: 'transparent', textAlign: 'right' }}>${Number(item.total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculation Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.85rem', color: '#334155', borderTop: '1px solid #cbd5e1', paddingTop: '10px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal:</span>
                <span>${checkoutReceipt.Number(subtotal).toFixed(2)}</span>
              </div>
              {checkoutReceipt.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
                  <span>Loyalty Discount:</span>
                  <span>-${Number(checkoutReceipt.discount).toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Sales Tax (8%):</span>
                <span>${Number(checkoutReceipt.tax).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', borderTop: '2px double #cbd5e1', paddingTop: '8px', marginTop: '4px' }}>
                <span>Amount Paid:</span>
                <span>${checkoutReceipt.Number(totalAmount).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b', marginTop: '5px' }}>
                <span>Payment Method:</span>
                <span>{checkoutReceipt.paymentMethod}</span>
              </div>
            </div>

            {/* Footer thank you message */}
            <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#64748b', borderTop: '1px dashed #cbd5e1', paddingTop: '12px' }}>
              <p>Thank you for shopping at Aroma Essence!</p>
              <p>Items can be exchanged within 7 days with receipt.</p>
              <p>Designed by Aroma Essence System Inc.</p>
            </div>

            {/* Print Controls (hidden during actual browser print thanks to media query or CSS) */}
            <div className="no-print" style={{ display: 'flex', gap: '10px', marginTop: '25px', borderTop: '1px solid #cbd5e1', paddingTop: '15px' }}>
              <button 
                onClick={handlePrintReceipt}
                className="btn btn-primary"
                style={{ flex: 1, padding: '10px' }}
              >
                🖨️ Print Receipt
              </button>
              <button 
                onClick={() => setCheckoutReceipt(null)}
                className="btn btn-secondary"
                style={{ 
                  flex: 1, 
                  background: '#f1f5f9', 
                  color: '#475569', 
                  border: '1px solid #cbd5e1', 
                  padding: '10px' 
                }}
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Embedded print styling specifically for the printable modal */}
      <style>{`
        @media print {
          /* Hide everything except the receipt popup */
          body * {
            visibility: hidden;
          }
          .print-receipt, .print-receipt * {
            visibility: visible;
          }
          .print-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            max-width: 100%;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #fff !important;
            color: #000 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
