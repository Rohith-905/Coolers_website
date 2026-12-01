// handleCustomerCard.js
import React, { useEffect, useRef, useState } from 'react';
import { Button, Accordion, AccordionSummary, Typography, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InvoiceDetailsByNumber from './invoiceDetails';
import AppBarPage from './appBarPage';
import { apiFetch } from '../api';

const HandleCustomerCard = ({ customerDetails, purchased, onBack }) => {

  const [error,setError] = useState('');
  const [remainingAmount,setRemainingAmount] = useState();
  const remainingAmountColor = remainingAmount < 0 ? 'green' : 'red';
  const advance_or_due = remainingAmount < 0 ? 'Advance' : 'Due';
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const balanceRequestId = useRef(0);
  const customerName = customerDetails[0]?.customer_name;

  // Group customer details by date
  const groupedByDate = {};
  // console.log(customerDetails);
  customerDetails.forEach((customer) => {
    // console.log(customer);
    const date = customer.date;
    if (!groupedByDate[date]) {
      groupedByDate[date] = [];
    }
    groupedByDate[date].push(customer);
  });

  useEffect(() => {
    const requestId = ++balanceRequestId.current;
    let active = true;
    setRemainingAmount(undefined);
    setError('');
    if (!customerName) return () => { active = false; };

    const loadBalance = async () => {
      try {
        const response = await apiFetch(`/api/get_amountDetails?${new URLSearchParams({ name: customerName, purchased: String(purchased) })}`);
        if (!response.ok) throw new Error(`Balance request failed with status ${response.status}`);
        const amountDetails = await response.json();
        if (active && requestId === balanceRequestId.current) setRemainingAmount(Number(amountDetails.amount) || 0);
      } catch (error) {
        if (active && requestId === balanceRequestId.current) {
          console.error('Error loading outstanding balance:', error);
          setError('Could not load the outstanding balance. Please try again.');
        }
      }
    };
    loadBalance();

    return () => {
      active = false;
      balanceRequestId.current += 1;
    };
  }, [customerName, purchased]);
  
  const formatAmountWithCommas = (amount) => {
    // Use toLocaleString to format amount with commas
    return amount.toLocaleString('en-IN');
  };

  const handlePrint = (customer) => {
    setSelectedCustomer(customer);
  };

  return (
    <div>
      {selectedCustomer ? (
        <InvoiceDetailsByNumber selectedCustomer={selectedCustomer} details={selectedCustomer} invoiceNumber={selectedCustomer.invoice_number} setSelectedCustomer={setSelectedCustomer}/>)
        :
      <AppBarPage loggedIn={true}>
      <Button 
      sx={{
        backgroundColor: '#1a75ff',
        color: '#fff',
        '&:hover': {
          backgroundColor: '#0066ff',
          boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
        },
      }}
      onClick={onBack}>Back</Button>
      {remainingAmount !== undefined && remainingAmount !== null && (
      <div style={{ textAlign: 'right', color: remainingAmountColor, fontWeight: 'bold' }}>
        {advance_or_due} : {formatAmountWithCommas(remainingAmount)}
      </div>
      )}
      {error && <p role="alert">{error}</p>}
      {Object.entries(groupedByDate).map(([date, details]) => (
        <div key={date}>
          <h3>Date: {date}</h3>
          {details.map((customer) =>(
            <div> 
              <Accordion>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  aria-controls="panel1a-content"
                  id="panel1a-header"
                >
                  <Typography>{customer.invoice_number}</Typography>
                </AccordionSummary>
                <AccordionDetails style={{ display: 'flex', flexDirection: 'column' }}>
                  <Typography>
                    <InvoiceDetailsByNumber selectedCustomer={selectedCustomer} details = {customer} invoiceNumber= {customer.invoice_number}/>
                  </Typography>
                  <Button sx={{
                    backgroundColor: '#1a75ff',
                    color: '#fff',
                    '&:hover': {
                      backgroundColor: '#0066ff',
                      boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                    },
                   
                  }}
                  onClick={() => handlePrint(customer)}>Print</Button>
                </AccordionDetails>
              </Accordion>
           </div>
          ))}
          
        </div>
      ))}
      </AppBarPage>
      }
    </div>
  );
};

export default HandleCustomerCard;
