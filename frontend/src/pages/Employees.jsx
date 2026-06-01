import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const Employees = () => {
  const { employees, attendance, clockIn, clockOut, addEmployee, user } = useApp();

  // Shift Form State
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empRole, setEmpRole] = useState('cashier');
  const [empPassword, setEmpPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Role permissions
  const isManagerOrAdmin = user && (user.role === 'admin' || user.role === 'manager');

  // Detect current user shift status for today
  const todayStr = new Date().toISOString().split('T')[0];
  
  // Find current user attendance for today
  const todayAttendance = attendance.find(a => a.employeeId === user.id && a.date === todayStr);
  const isClockedIn = !!todayAttendance;
  const isClockedOut = todayAttendance && !!todayAttendance.clockOut;

  const handleClockIn = async () => {
    try {
      await clockIn();
      alert('Shift Clock-In Successful! Have a great shift.');
    } catch (e) {
      alert('Clock-in failed: ' + e.message);
    }
  };

  const handleClockOut = async () => {
    try {
      await clockOut();
      alert('Shift Clock-Out Successful! Shift records synced.');
    } catch (e) {
      alert('Clock-out failed: ' + e.message);
    }
  };

  const handleRegisterEmployee = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!empName || !empEmail || !empPassword) {
      setError('Please fill in all employee account fields.');
      return;
    }

    try {
      await addEmployee({
        name: empName,
        email: empEmail,
        role: empRole,
        password: empPassword
      });

      setSuccess(`Employee Account for ${empName} successfully created!`);
      setEmpName('');
      setEmpEmail('');
      setEmpRole('cashier');
      setEmpPassword('');

      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Registration failed.');
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }} className="gradient-text-gold">
          Staff Shifts & Attendance
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
          Check-in/out of shifts and monitor staff registry details.
        </p>
      </div>

      {/* Clock-In Widget */}
      <div className="glass-panel" style={{
        padding: '24px',
        marginBottom: '30px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'linear-gradient(135deg, rgba(212,175,55,0.05) 0%, rgba(15,23,42,0.65) 100%)',
        border: '1px solid rgba(212,175,55,0.15)'
      }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }} className="gradient-text-gold">Your Active Shift Card</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            User: <strong>{user.name}</strong> | Role: <span style={{ textTransform: 'uppercase', fontSize: '0.8rem', fontWeight: 'bold' }}>{user.role}</span>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          {isClockedIn ? (
            isClockedOut ? (
              <div style={{ textAlign: 'right' }}>
                <span className="badge badge-green">Shift Finished</span>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  In: {todayAttendance.clockIn} | Out: {todayAttendance.clockOut}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ textAlign: 'right' }}>
                  <span className="badge badge-yellow">Shift In Progress</span>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Clocked in at {todayAttendance.clockIn}
                  </p>
                </div>
                <button onClick={handleClockOut} className="btn btn-danger" style={{ padding: '8px 16px' }}>
                  Clock-Out Shift
                </button>
              </div>
            )
          ) : (
            <button onClick={handleClockIn} className="btn btn-primary" style={{ padding: '10px 20px' }}>
              ⏱ Clock-In Shift
            </button>
          )}
        </div>
      </div>

      {/* Admin/Manager Section */}
      {isManagerOrAdmin ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: '25px',
          alignItems: 'start'
        }}>
          {/* Register Form */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Register Employee Account</h3>
            <form onSubmit={handleRegisterEmployee} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Full Name *</label>
                <input type="text" value={empName} onChange={e => setEmpName(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Email Address *</label>
                <input type="email" value={empEmail} onChange={e => setEmpEmail(e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>System Role *</label>
                  <select value={empRole} onChange={e => setEmpRole(e.target.value)} required>
                    <option value="manager">Manager</option>
                    <option value="cashier">Cashier</option>
                    <option value="storekeeper">Storekeeper</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Login Password *</label>
                  <input type="password" placeholder="Min 6 chars" value={empPassword} onChange={e => setEmpPassword(e.target.value)} required />
                </div>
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
                Add Staff Member
              </button>
            </form>
          </div>

          {/* Employee shifts list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            {/* Staff list */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '15px' }}>Active Staff Directory</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Staff Name</th>
                      <th>Email</th>
                      <th>System Role</th>
                      <th>Hire Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map(emp => (
                      <tr key={emp.id}>
                        <td><div style={{ fontWeight: 600 }}>{emp.name}</div></td>
                        <td>{emp.email}</td>
                        <td>
                          <span style={{
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: emp.role === 'manager' ? 'rgba(212,175,55,0.15)' : 'rgba(255,255,255,0.06)',
                            color: emp.role === 'manager' ? 'var(--gold-primary)' : 'var(--text-primary)',
                            textTransform: 'uppercase'
                          }}>
                            {emp.role}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{emp.hireDate}</td>
                        <td>
                          <span className="badge badge-green">{emp.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Attendance Logs */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '15px' }}>Staff Daily Attendance Log Book</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Employee Name</th>
                      <th>Clock-In</th>
                      <th>Clock-Out</th>
                      <th>Shift Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...attendance].reverse().map(att => (
                      <tr key={att.id}>
                        <td>{att.date}</td>
                        <td style={{ fontWeight: 600 }}>{att.employeeName}</td>
                        <td style={{ color: 'var(--teal-accent)', fontWeight: 600 }}>{att.clockIn}</td>
                        <td style={{ color: att.clockOut ? 'var(--danger-accent)' : 'var(--text-muted)', fontWeight: 600 }}>
                          {att.clockOut || 'Shift Active'}
                        </td>
                        <td>
                          <span className={`badge ${att.clockOut ? 'badge-green' : 'badge-yellow'}`}>
                            {att.clockOut ? 'Completed' : 'On Shift'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* If role is cashier or storekeeper, block showing other employees info */
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            ⚠️ Standard Employee accounts are blocked from viewing system-wide staff directories or shifts histories. 
            If you need manager authority, please log in with a Manager or Admin account.
          </p>
        </div>
      )}
    </div>
  );
};
