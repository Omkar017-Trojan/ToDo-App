import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { updateProfile, changePassword } from '../api/userService';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('details');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user, updateUser } = useAuth();

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, watch } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || ''
    }
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email
      });
    }
  }, [user, reset]);

  const onSubmit = async (data) => {
    try {
      setError('');
      setSuccess('');
      const response = await updateProfile(data);
      updateUser(response.data);
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handlePasswordChange = async (data) => {
    try {
      setError('');
      setSuccess('');
      await changePassword(data);
      setSuccess('Password changed successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="container" style={{ padding: '16px', maxWidth: '600px', margin: '40px auto' }}>
      <h2 style={{ margin: '0 0 16px' }}>Profile</h2>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
        <button
          onClick={() => setActiveTab('details')}
          style={{
            padding: '8px 16px',
            borderBottom: activeTab === 'details' ? '2px solid var(--accent)' : 'none',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'details' ? 600 : 400,
            color: activeTab === 'details' ? 'var(--accent)' : 'var(--text-secondary)'
          }}
        >
          Details
        </button>
        <button
          onClick={() => setActiveTab('password')}
          style={{
            padding: '8px 16px',
            borderBottom: activeTab === 'password' ? '2px solid var(--accent)' : 'none',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'password' ? 600 : 400,
            color: activeTab === 'password' ? 'var(--accent)' : 'var(--text-secondary)'
          }}
        >
          Change Password
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ padding: '12px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" style={{ padding: '12px', marginBottom: '16px' }}>
          {success}
        </div>
      )}

      {activeTab === 'details' && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px' }}>Name</label>
            <input
              type="text"
              {...register('name', { required: 'Name is required' })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
            />
            {errors.name && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.name.message}</span>}
          </div>

          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px' }}>Email</label>
            <input
              type="email"
              {...register('email', { 
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Invalid email address'
                }
              })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
            />
            {errors.email && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.email.message}</span>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn">
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {activeTab === 'password' && (
        <form onSubmit={handleSubmit(handlePasswordChange)}>
          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px' }}>Current Password</label>
            <input
              type="password"
              {...register('currentPassword', { required: 'Current password is required' })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
            />
            {errors.currentPassword && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.currentPassword.message}</span>}
          </div>

          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px' }}>New Password (min 8 characters)</label>
            <input
              type="password"
              {...register('newPassword', { 
                required: 'New password is required',
                minLength: { value: 8, message: 'Password must be at least 8 characters' }
              })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
            />
            {errors.newPassword && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.newPassword.message}</span>}
          </div>

          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px' }}>Confirm New Password</label>
            <input
              type="password"
              {...register('confirmPassword', {
                validate: (value) => value === watch('newPassword') || 'Passwords do not match'
              })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
            />
            {errors.confirmPassword && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.confirmPassword.message}</span>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn">
            {isSubmitting ? 'Changing Password...' : 'Change Password'}
          </button>
        </form>
      )}
    </div>
  );
};

export default Profile;