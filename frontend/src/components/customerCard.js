// BasicCard.js
import React, { useState, useEffect, useMemo } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import api from '../api';
import AppBarPage from './appBarPage';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import '../styles.css';
import HandleCustomerCard from './handleCustomerCard';
import Switch from '@mui/material/Switch';
import { Button } from '@mui/material';


export default function CustomerCard() {

  // const [custVendorList , setCustVendorList ] = useState([]);
  const [customerDetailsList, setCustomerDetailsList] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [vendorDetailsList , setVendorDetailsList] = useState([]);
  const [purchased, setPurchased] = useState(false);
  const normalizedSearch = searchInput.trim().toLocaleLowerCase();
  const customerUniqueNames = useMemo(() => Array.from(new Set(
    customerDetailsList.map((customer) => customer.customer_name),
  )).filter((name) => name.toLocaleLowerCase().includes(normalizedSearch)), [customerDetailsList, normalizedSearch]);
  const vendorUniqueNames = useMemo(() => Array.from(new Set(
    vendorDetailsList.map((vendor) => vendor.customer_name),
  )).filter((name) => name.toLocaleLowerCase().includes(normalizedSearch)), [vendorDetailsList, normalizedSearch]);

  const handleToggleChange = (e) =>{
    setPurchased(e.target.checked);
  }

  useEffect(() => {
    let active = true;
    const fetchCustomerDetails = async () => {
      try {
        const [customerResponse, vendorResponse] = await Promise.all([
          api.get('/api/customerDetails'),
          api.get('/api/vendorDetails'),
        ]);
        if (!active) return;
        setCustomerDetailsList(customerResponse.data);
        setVendorDetailsList(vendorResponse.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchCustomerDetails();
    return () => { active = false; };
  }, []);

  // useEffect(() => {
  //   console.log(customerDetailsList);
  //   console.log(vendorDetailsList);
  //   // const tempCustomerDetailsList = custVendorList.filter((custVendor) => custVendor.purchased === 0);
  //   // const tempVendorDetailsList = custVendorList.filter((custVendor) => custVendor.purchased === 1);
  //   const customerDetailsSet = new Set(customerDetailsList.map((customer) => customer.customer_name));
  //   const vendorDetailsSet = new Set(vendorDetailsList.map((customer) => customer.customer_name));
  //   // setCustomerDetailsList(tempCustomerDetailsList);
  //   // setVendorDetailsList(tempVendorDetailsList);
  //   setCustomerUniqueNames(customerDetailsSet);
  //   console.log(customerDetailsSet);
  //   setVendorUniqueNames(vendorDetailsSet);
  //   console.log(customerDetailsSet);
  //   // console.log(customerDetailsSet);
  //   // console.log(vendorDetailsSet);
  // }, []);

  const handleSearch = (e) => {
    setSearchInput(e.target.value);
  };

  const handleCustomerCard = (customerName) => {
    const selectedCustomerDetails = purchased ? vendorDetailsList.filter((vendor) => vendor.customer_name === customerName): customerDetailsList.filter((customer) => customer.customer_name === customerName);
    // console.log(selectedCustomerDetails);
    setSelectedCustomer(selectedCustomerDetails);
  };

  const handleBackToMainView = () => {
    setSelectedCustomer(null);
  };

  return (
    <>
      {selectedCustomer ? (
        <HandleCustomerCard customerDetails={selectedCustomer} purchased={purchased} onBack={handleBackToMainView} />
      ) : (
        <AppBarPage loggedIn={true}>
          <div style={{display:"flex", justifyContent: "center",alignItems:'center'}}>
            <Switch checked={purchased}
              onChange={handleToggleChange}
              inputProps={{ 'aria-label': 'controlled' }}
            />
            <h3>{purchased ?  'Vendor Details' : 'Customer Details' }</h3>
          </div>
          <TextField
            fullWidth
            sx={{ maxWidth: 440, mb: 2 }}
            label={purchased ? "Search by Vendor Name" :"Search by Customer Name"}
            variant="standard"
            value={searchInput}
            onChange={handleSearch}
            InputProps={{
              startAdornment: <SearchRoundedIcon />,
            }}
          />
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
            }}
          >
            {Array.from(purchased ? vendorUniqueNames : customerUniqueNames).map((name) => {
              const customer = purchased ? Array.isArray(vendorDetailsList) ? vendorDetailsList.find((c) => c.customer_name === name) : null : Array.isArray(customerDetailsList) ? customerDetailsList.find((c) => c.customer_name === name) : null;
              if (!customer || customer === null || customer === undefined) {
                // Handle the case where customer is not found
                return null; // or provide a default value
              }              
              return (
                <Card key={name} sx={{ width: { xs: '100%', sm: 250 }, maxWidth: 320, boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.3)' }}>
                  <CardContent>
                    <Typography variant="h6" color="text.primary" gutterBottom>
                      {customer.customer_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {customer.shop_address}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button 
                      sx={{
                        backgroundColor: '#4da6ff',
                        color: '#fff',
                        '&:hover': {
                          backgroundColor: '#0066ff',
                          boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                        },
                      }}
                      size="small"
                      onClick={() => handleCustomerCard(customer.customer_name)}
                    >
                      View Details
                    </Button>
                  </CardActions>
                </Card>
              );
            })}
          </Box>
        </AppBarPage>
      )}
    </>
  );
}
