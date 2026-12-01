// Registration.js
import React, { useState } from 'react';
import { Grid } from '@mui/material';
import AppBarPage from './appBarPage';
import api from '../api';

const Registration = () => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  const handleRegistration = async (e) => {
    e.preventDefault();

    try {
      // Send a request to the server for user registration
      await api.post('/api/register', formData);
      setError('Registration successful. You can now log in.');
    } catch (error) {
        setError(error.response?.data?.error || 'Registration failed. Please try again.');
    }
  };

  return (
    <AppBarPage loggedIn={false}>
    <Grid className="login-container">
      <h2 className="login-title">Register</h2>
      <form className="login-form" onSubmit={handleRegistration}>
        <input
          type="text"
          name="username"
          className="login-input"
          placeholder="Username"
          aria-label="Username"
          autoComplete="username"
          maxLength={100}
          required
          value={formData.username}
          onChange={handleInputChange}
        />
        <Grid style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            className="login-input"
            placeholder="Password"
            aria-label="Password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            value={formData.password}
            onChange={handleInputChange}
            style={{ flex: 1 }}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}
            style={{ marginLeft: '-36px', padding: '4px', minWidth: '28px', background: 'transparent', boxShadow: 'none' }}
            onClick={togglePasswordVisibility}
          />
        </Grid>

        <button type="submit" className="login-button">
          Register
        </button>
      </form>
      {error && <p>{error}</p>}
    </Grid>
    </AppBarPage>
  );
};

export default Registration;
