import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register: registerContext, user } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      setError('');
      await registerContext(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="container" style={{ padding: '16px', maxWidth: '400px', margin: '40px auto' }}>
      <div className="card">
        <h2 style={{ margin: '0 0 16px', textAlign: 'center' }}>Register</h2>
        
        {error && (
          <div className="alert alert-danger" style={{ padding: '12px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px' }}>Name *</label>
            <input
              type="text"
              {...register('name', { required: 'Name is required' })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
              placeholder="John Doe"
            />
            {errors.name && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.name.message}</span>}
          </div>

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
            <label style={{ display: 'block', marginBottom: '8px' }}>Password * (min 8 characters)</label>
            <input
              type="password"
              {...register('password', { 
                required: 'Password is required',
                minLength: { value: 8, message: 'Password must be at least 8 characters' }
              })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
              placeholder="••••••••"
            />
            {errors.password && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.password.message}</span>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn" style={{ width: '100%' }}>
            {isSubmitting ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px' }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;