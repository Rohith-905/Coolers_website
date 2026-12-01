// frontend/src/App.js
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles.css';
import { Grid } from '@mui/material';

import Home from './components/homePage';
import Login from './components/login';
import Registration from './components/register';
import AddCustomers from './components/addCustomers';
import CustomerCard from './components/customerCard';
import ReportPage from './components/reportPage';

function App() {
  const [isLoggedIn, setLoggedIn] = useState(() => Boolean(localStorage.getItem('authToken')));

  useEffect(() => {
    const expireSession = () => setLoggedIn(false);
    window.addEventListener('auth:expired', expireSession);
    return () => window.removeEventListener('auth:expired', expireSession);
  }, []);

  return (
    <Router>
      <Grid sx={{ padding: { xs: 1, sm: 2 } }}>
        <Routes>
          <Route
            path="/"
            element={isLoggedIn ? <Navigate to="/home" /> : <Login setLoggedIn={setLoggedIn} isLoggedIn={isLoggedIn} />}
          />
          <Route
            path="/register"
            element={isLoggedIn ? <Navigate to="/home" /> : <Registration />}
          />
          <Route
            path="/home"
            element={isLoggedIn ? <Home /> : <Navigate to="/" />}
          />
          <Route
            path="/addCustomers"
            element={isLoggedIn ? <AddCustomers /> : <Navigate to="/" />}
          />
          <Route
            path="/customerCard"
            element={isLoggedIn ? <CustomerCard /> : <Navigate to="/" />}
          />
          < Route
            path="/report"
            element =  { isLoggedIn ? <ReportPage /> : <Navigate to="/" />}
          />
        </Routes>
      </Grid>
    </Router>
  );
}

export default App;
