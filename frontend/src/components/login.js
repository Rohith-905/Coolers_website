// frontend/src/App.js
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Grid, Checkbox } from '@mui/material';
import '../styles.css';
import AppBarPage from './appBarPage';
import api from '../api';

const Login = ({ setLoggedIn, isLoggedIn }) => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [logIn, setLogIn] = useState(false);
  const [rememberUsername, setRememberUsername] = useState(false);

  useEffect(() => {
    // Remember only the username; never persist a plaintext password.
    localStorage.removeItem('savedPassword');
    const savedUsername = localStorage.getItem('savedUsername');
    if (savedUsername) {
      setFormData((current) => ({ ...current, username: savedUsername }));
      setRememberUsername(true);
    }
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleRememberUsername = (event) => {
    const checked = event.target.checked;
    if (!checked) {
      localStorage.removeItem('savedUsername');
    } else if (formData.username.trim()) {
      localStorage.setItem('savedUsername', formData.username);
    }
    setRememberUsername(checked);
  };

  const HandleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post('/api/login', formData);
      setError(res.data.message);
      localStorage.setItem('authToken', res.data.token);
      if (rememberUsername && formData.username.trim()) {
        localStorage.setItem('savedUsername', formData.username.trim());
      }
      setLoggedIn(true);
      setLogIn(true);

    } catch (err) {
      setError('Invalid username or password');
    }
  };

  if (logIn) {
    return <Navigate to="/home" />;
  }

  return (
    <AppBarPage loggedIn={false}>
      <Grid className="login-container">
        <h2 className="login-title">Login</h2>
        <form className="login-form" onSubmit={HandleLogin}>
          <input
            type="text"
            name="username"
            className="login-input"
            placeholder="Username"
            aria-label="Username"
            autoComplete="username"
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
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={handleInputChange}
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
        <div style={{display:'flex',alignItems:'center'}}>
          <Checkbox checked={rememberUsername} onChange={handleRememberUsername} color="primary" />
          <label>Remember username</label>
        </div>
          <button type="submit" className="login-button">
            Login
          </button>
        </form>
        {error && <p>{error}</p>}
      </Grid>
    </AppBarPage>
  );
};

export default Login;
