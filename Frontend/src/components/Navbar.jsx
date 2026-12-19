import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Auth state is cleared by the context even if the logout request fails.
    }
    navigate('/login');
  };

  return (
    <nav className="card mb-4" style={{ 
      padding: '16px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '8px'
    }}>
      <Link to="/" style={{ 
        fontWeight: 700, 
        fontSize: '20px', 
        color: 'var(--accent)',
        textDecoration: 'none'
      }}>
        ToDo App
      </Link>
      
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link to="/" style={{ 
            textDecoration: 'none', 
            color: 'var(--text-secondary)',
            fontSize: '16px'
          }}>
            Tasks
          </Link>
          <Link to="/profile" style={{ 
            textDecoration: 'none', 
            color: 'var(--text-secondary)',
            fontSize: '16px'
          }}>
            Profile
          </Link>
          <button 
            onClick={handleLogout}
            className="btn-outline"
            style={{ 
              padding: '8px 16px',
              fontSize: '14px'
            }}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;