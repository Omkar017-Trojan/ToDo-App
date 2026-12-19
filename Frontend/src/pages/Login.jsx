import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login: loginContext, user } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      setError('');
      await loginContext(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="container" style={{ padding: '16px', maxWidth: '400px', margin: '40px auto' }}>
      <div className="card">
        <h2 style={{ margin: '0 0 16px', textAlign: 'center' }}>Login</h2>
        
        {error && (
          <div className="alert alert-danger" style={{ padding: '12px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px' }}>Email *</label>
            <input
              type="email"
              {...register('email', { required: 'Email is required' })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
              placeholder="you@example.com"
            />
            {errors.email && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.email.message}</span>}
          </div>

          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px' }}>Password *</label>
            <input
              type="password"
              {...register('password', { required: 'Password is required' })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
              placeholder="Enter your password"
            />
            {errors.password && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.password.message}</span>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn" style={{ width: '100%' }}>
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px' }}>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;