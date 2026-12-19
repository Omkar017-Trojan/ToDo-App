import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="btn"
      style={{
        position: 'fixed',
        bottom: '16px',
        right: '16px',
        width: '50px',
        height: '50px',
        padding: '0',
        borderRadius: '50%',
        fontSize: '20px',
        boxShadow: '0 2px 4px var(--card-shadow)',
        zIndex: 100
      }}
      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
    >
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
};

export default ThemeToggle;