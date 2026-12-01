import React, { useCallback, useEffect, useRef, useState } from "react";
import AppBarPage from "./appBarPage";
import "./addCustomers.css"; // Import your CSS file
import { Alert, Autocomplete, Button, Fab, Grid, Snackbar, Table, TableBody, TableCell, TableHead, TableRow, TextField, tableCellClasses } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DoneIcon from '@mui/icons-material/Done';
import { styled } from '@mui/material/styles';
import Switch from '@mui/material/Switch';
import BillingPage from "./billingPage";
import MuiAlert from '@mui/material/Alert';
import { red } from "@mui/material/colors";
import { apiFetch } from '../api';

const AddCustomers = () => {

  const [formData, setFormData] = useState({
    customer_name: "",
    shop_address: "",
    vehicle_number: "",
    date: "",
  });
  const [additionalDetails, setAdditionalDetails] = useState({
    model_name: "",
    amount: "",
    quantity: "",
    total_amount: "",
  });

  const [customerDetails, setCustomerDetails] = useState([]);
  const [vendorDetails, setVendorDetails] = useState([]);
  const [additionalDetailsList, setAdditionalDetailsList] = useState([]);
  const [modelNameSuggestions, setModelNameSuggestions] = useState([]);
  const [customerNameSuggestions, setCustomerNameSuggestions] = useState([]);
  const [vendorNameSuggestions, setVendorNameSuggestions] = useState([]);
  const [coolersWithQuantityList,setCoolersWithQuantityList] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [editedQuantity, setEditedQuantity] = useState(0);
  const [editedAmount, setEditedAmount] = useState(0);
  const [dueAmount, setDueAmount] = useState(0);
  const [checkingDue, setCheckingDue] = useState(false);
  const dueRequestId = useRef(0);
  const customerListRequestId = useRef(0);
  const modelDetailsRequestId = useRef(0);
  const [purchased, setPurchased] = useState(false);
  const [print,setPrint] = useState(false);
  const [pr, setPr] = useState(false);
  const [prr, setPrr] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  const showMessage = (message) => {
    setMessage(message);
    setSnackbarOpen(true);
  };

  const handleQuantityAlert = (editedItem, availableQuantity) => {
    showMessage(`Available quantity of ${editedItem} is ${availableQuantity}`);
  };
  
  // const navigate = useNavigate();

  const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
      backgroundColor: '#66a3ff',
      color: theme.palette.common.white,
      fontSize: 18,
    },
    [`&.${tableCellClasses.body}`]: {
      fontSize: 14,
    },
  }));

  const handleToogleChange = (event) => {
    dueRequestId.current += 1;
    handleReset();
    setPurchased(event.target.checked);
  };
  
  const handleInputChange = (e, name, value) => {
    // console.log("Called");
  
    // Check if value is not undefined or null before applying trim()
    let trimmedValue;
  
    if (name !== "shop_address") {
      trimmedValue = value ? value.trim() : '';
    } else {
      trimmedValue = value; // Do not trim if name is "shop_address"
    }
  
    if (name === "model_name" || name === "amount" || name === "quantity" || name === "total_amount") {
      setAdditionalDetails((prevData) => {
        const newData = {
          ...prevData,
          [name]: trimmedValue,
        };
  
        // Update total amount based on the latest quantity and amount
        if (name === "quantity" || name === "amount") {
          newData.total_amount = newData.quantity * newData.amount;
        }
        return newData;
      });
    } else {
      setFormData((prevData) => {
        const newData = {
          ...prevData,
          [name]: trimmedValue,
        };
        return newData;
      });
    }
  
    if (name === 'customer_name') {
      // Never carry the previous customer's balance into a new invoice.
      dueRequestId.current += 1;
      setDueAmount(0);
      const selectedCustomer = purchased ? vendorDetails.find((vendor) => vendor.customer_name === value) : customerDetails.find((customer) => customer.customer_name === value);
  
      if (selectedCustomer) {
        // If customer is found, set the address
        setFormData((prevData) => ({
          ...prevData,
          shop_address: selectedCustomer.shop_address.trim(),
        }));
      } else {
        // If customer is not found, set an empty address
        setFormData((prevData) => ({
          ...prevData,
          shop_address: '',
        }));
      }
    }
  };
  const fetchModelDetails = async () => {
    const requestId = ++modelDetailsRequestId.current;
    try {
      const response = await apiFetch('/api/coolers_available');
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Server error");
      }
      const availableCoolersList = await response.json();
      if (requestId !== modelDetailsRequestId.current) return;
      setCoolersWithQuantityList(availableCoolersList);
      const modelNames = availableCoolersList.map((availableCooler) => availableCooler.model_name);
      setModelNameSuggestions(modelNames);
    } catch (error) {
      console.error("Error fetching model details:", error);
    }
    
  };

  const fetchCustomerNames = useCallback( async()=>{
    const requestId = ++customerListRequestId.current;
    try{
      const [custDetailsResponse, vendorDetailsResponse] = await Promise.all([
        apiFetch('/api/customerDetails'),
        apiFetch('/api/vendorDetails'),
      ]);
      if (!custDetailsResponse.ok) {
        throw new Error('Could not load customer details.');
      }
      if (!vendorDetailsResponse.ok) {
        throw new Error('Could not load vendor details.');
      }
      const [customerDetails, vendorDetails] = await Promise.all([
        custDetailsResponse.json(),
        vendorDetailsResponse.json(),
      ]);
      if (requestId !== customerListRequestId.current) return;
      setCustomerDetails(customerDetails);
      const customerNames = new Set(customerDetails.map((customer) => customer.customer_name));
      const customerNamesList = [...customerNames];
      // console.log(customerNamesList);
      setCustomerNameSuggestions(customerNamesList);

      setVendorDetails(vendorDetails);
      const vendorNames = new Set(vendorDetails.map((vendor) => vendor.customer_name));
      const vendorNamesList = [...vendorNames];
      // console.log(customerNamesList);
      setVendorNameSuggestions(vendorNamesList);
    } catch (error) {
      if (requestId === customerListRequestId.current) console.error("Error fetching customer names:", error);
    }
  },[]);

  const isDueCheck = async() =>{
    const requestId = ++dueRequestId.current;
    const customerName = formData.customer_name.trim();
    const invoiceType = purchased;
    setDueAmount(0);
    try {
      const response = await apiFetch(`/api/get_amountDetails?${new URLSearchParams({ name: customerName, purchased: String(invoiceType) })}`);
      if (!response.ok) throw new Error(`Balance request failed with status ${response.status}`);
      const amountDetails = await response.json();

      // Ignore an older request if the customer or invoice type changed while it was in flight.
      if (requestId !== dueRequestId.current) return false;
      setDueAmount(Number(amountDetails.amount) || 0);
      return true;
    } catch (error) {
      if (requestId === dueRequestId.current) {
        console.error('Error loading customer balance:', error);
        setMessage('Could not load the current balance. Please try again.');
        setSnackbarOpen(true);
      }
      return false;
    }
  };
  
  useEffect(() => {
    fetchCustomerNames();
    fetchModelDetails();
    return () => {
      customerListRequestId.current += 1;
      dueRequestId.current += 1;
      modelDetailsRequestId.current += 1;
    };
  }, [fetchCustomerNames]);

  const handleEdit = (index) => {
    setEditIndex(index);
    setEditedQuantity(additionalDetailsList[index].quantity.toString());
    setEditedAmount(additionalDetailsList[index].amount.toString())
  };

  const handleSaveEdit = () => {
    const editedItem = additionalDetailsList[editIndex];
  
    const availableQuantity = coolersWithQuantityList.find(cooler => cooler.model_name === editedItem.model_name)?.quantity;
    
    if (parseFloat(editedQuantity) > availableQuantity) {
      handleQuantityAlert(editedItem.model_name,availableQuantity);
      return;
    }
  
    setAdditionalDetailsList(prevList => {
      const updatedList = [...prevList];
      const quantity = parseFloat(editedQuantity);
      const amount = parseFloat(editedAmount);
      updatedList[editIndex] = {
        ...editedItem,
        quantity,
        amount,
        total_amount: amount * quantity,
      };
      return updatedList;
    });
    setEditIndex(null);
  };
  const validateFields = () => {
    // Validate form fields
    const fieldsToValidate = ['customer_name', 'shop_address', 'vehicle_number', 'date', 'model_name', 'amount', 'quantity'];
    const isFormValid = fieldsToValidate.every(field => (additionalDetails[field] || formData[field]));

    if (!isFormValid) {
      // Display an error message or perform any other action
      setPrr(true)
      setTimeout(() => {
        setPrr(false);
      }, 2000);
      // alert('Please fill in all fields before submitting.');
      return false;
    }
    return true;
  }

  const handleAddDetails = (e) => {

    e.preventDefault();
    const model = additionalDetails.model_name;
    // console.log(model);
    const quantityObject = coolersWithQuantityList.find((res) => res.model_name === model);
    // console.log(quantityObject);
    const quantity = quantityObject ? quantityObject.quantity : null;
    // console.log(additionalDetails);
    // const quantity = coolersWithQuantityList.filter((res) => res.model_name === model).map((res) => res.quantity);
    if(!purchased && additionalDetails.quantity > quantity){
      handleQuantityAlert(model, quantity);
    }
    else{
      if (validateFields()) {
        setAdditionalDetails({
          model_name: "",
          amount: "",
          quantity: "",
          total_amount: "",
        });
        setAdditionalDetailsList((current) => [...current, { ...additionalDetails }]);
      }
    }
    
  };
  const formatAmountWithCommas = (amount) => {
    if (!amount || isNaN(amount)) return ""; // Handle invalid cases
    return Number(amount).toLocaleString("en-IN");
  };

  const handlePrintReceipt = async () =>{
    if (additionalDetailsList.length === 0) {
      setPr(true)
      setTimeout(() => {
        setPr(false);
      }, 2000);
      return;
    }

    if (!formData.customer_name.trim()) {
      setPrr(true);
      setTimeout(() => setPrr(false), 2000);
      return;
    }

    setCheckingDue(true);
    const balanceLoaded = await isDueCheck();
    setCheckingDue(false);
    if (balanceLoaded) setPrint(true);
  }

  const handleDelete = (index) => {
    setAdditionalDetailsList((prevList) => {
      const updatedList = [...prevList];
      updatedList.splice(index, 1); // Remove the item at the specified index
      return updatedList;
    });
  };

  const handleReset = useCallback(() =>{
    dueRequestId.current += 1;
    setFormData({
      customer_name: "",
      shop_address: "",
      vehicle_number: "",
      date: "",
    });
    setDueAmount(0);
    setAdditionalDetailsList([]);
  },[]);

  return (
    <>
    {
    print?<BillingPage formData={formData} additionalDetailsList={additionalDetailsList} dueAmount={dueAmount} purchased={purchased} setPrint={setPrint} handleReset={handleReset} fetchCustomerNames={fetchCustomerNames}/>:
    <AppBarPage loggedIn={true}>
      <div style={{display:"flex", justifyContent: "space-between",alignItems:'center'}}>
        <Switch checked={purchased}
          onChange={handleToogleChange}
          inputProps={{ 'aria-label': 'controlled' }}
        />
        <h3>{purchased ?  'Add Vendor Details' : 'Add Customer Details' }</h3>
        <Button
          sx={{
            backgroundColor: '#1a75ff',
            color: '#fff',
            paddingX: '30px', // Adjust the horizontal padding
            height: '30px',   // Adjust the height
            '&:hover': {
              backgroundColor: '#0066ff',
              boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
            },
          }}
          type="Reset"
          onClick={handleReset}
        >
          Reset
        </Button>
      </div>
      <form>
        <table>
          <tbody>
            <tr>
              <td>
                <label>{purchased ?  'Vendor Name' : 'Customer Name:' }</label>
                <Autocomplete
                  value={formData.customer_name || null}
                  onChange={(e, value) => handleInputChange(e, "customer_name",value)}
                  onInputChange={(e, newInputValue) => handleInputChange(e, "customer_name", newInputValue)}
                  options={purchased ? vendorNameSuggestions: customerNameSuggestions}
                  freeSolo
                  renderInput={(params) => <TextField {...params}  style={{ width: '200px' }} />}
                />
              </td>
              <td style={{ paddingLeft: '100px' }}>
                <label>Address:</label>
                <input
                  type="text"
                  name="shop_address"
                  value={formData.shop_address}
                  onChange={(e) => handleInputChange(e, e.target.name, e.target.value)}
                  required
                />
              </td>
              <td style={{ paddingLeft: '100px' }}>
                <label>Vehicle Number:</label>
                <input
                  type="text"
                  name="vehicle_number"
                  value={formData.vehicle_number.toUpperCase()}
                  onChange={(e) => handleInputChange(e, e.target.name, e.target.value)}
                  required
                />
              </td>
              <td style={{ paddingLeft: '100px' }}>
                <label>Date:</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange(e, e.target.name, e.target.value)}
                  required
                />
              </td>
            </tr>
            <tr>
              <td>
                <label>Model Name:</label>
                <Autocomplete
                  value={additionalDetails.model_name || null}
                  onChange={(e, value) => handleInputChange(e, "model_name",value)}
                  onInputChange={(e, newInputValue) => handleInputChange(e, "model_name", newInputValue)}
                  options={modelNameSuggestions}
                  {...(purchased ? { freeSolo: true } : {})}
                  renderInput={(params) => <TextField {...params} />}
                />
              </td>
              <td style={{ paddingLeft: '100px' }}>
                <label>Amount:</label>
                <input
                  type="number"
                  name="amount"
                  value={additionalDetails.amount}
                  onChange={(e) => handleInputChange(e, e.target.name, e.target.value)}
                  min="1"
                  required
                />
              </td>
              <td style={{ paddingLeft: '100px' }}>
                <label>Quantity:</label>
                <input
                  type="number"
                  name="quantity"
                  value={additionalDetails.quantity}
                  onChange={(e) => handleInputChange(e, e.target.name, e.target.value)}
                  min="1"
                  required
                />
              </td>
              <td style={{ paddingLeft: '100px' }}>
                <label>Total Amount:</label>
                <input
                  // type="number"
                  name="total_amount"
                  value={formatAmountWithCommas(additionalDetails.total_amount)}
                  min="1"
                  readOnly
                />
              </td>
              <td style={{ paddingLeft: '100px' }}>
                <Fab size="small" color="primary" aria-label="add" onClick={handleAddDetails}>
                  <AddIcon />
                </Fab>
              </td>
            </tr>
          </tbody>
        </table>
      </form>

      <Grid container spacing={2}>
        <Grid item xs={9}>
        <h3>Additional Details</h3>
        <form>
          <Table>
            <TableHead>
              <TableRow>
                <StyledTableCell align="center">Model Name:</StyledTableCell>
                <StyledTableCell align="center">Amount:</StyledTableCell>
                <StyledTableCell align="center">Quantity:</StyledTableCell>
                <StyledTableCell align="center">Total Amount:</StyledTableCell>
                <StyledTableCell align="center"></StyledTableCell>
                <StyledTableCell align="center"></StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {additionalDetailsList.map((detail, index) => (
                <TableRow key={index}>
                  <td align="center">{detail.model_name}</td>
                  <td align="center">
                    {editIndex === index ? (
                      <input
                        type="number"
                        value={editedAmount}
                        onChange={(e) => setEditedAmount(e.target.value)}
                        min="1"
                        style={{ width: '100px' }}
                      />
                    ) : (
                      <span>{detail.amount}</span>
                    )}
                  </td>
                  <td align="center">
                  {editIndex === index ? (
                    <>
                      <input
                        type="number"
                        value={editedQuantity}
                        onChange={(e) => setEditedQuantity(e.target.value)}
                        min="1"
                        style={{ width: '100px' }}
                      />
                    </>
                  ) : (
                    <span>{detail.quantity}</span>
                  )}
                </td>
                <td align="center">{formatAmountWithCommas(detail.total_amount)}</td>
                <td align="center">
                  {editIndex !== index ? (
                    <EditIcon onClick={() => handleEdit(index)} />
                  ):<DoneIcon onClick={handleSaveEdit}>Save</DoneIcon>}
                </td>
                <td style={{ paddingLeft: '50px' }}>
                  <DeleteIcon onClick={() => handleDelete(index)} />
                </td>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </form>
        </Grid>
        <Grid item xs={3}/>
      </Grid>
      <div style={{display:"flex", justifyContent: "space-between", marginTop: '20px'}}>

      <Button
        sx={{
          backgroundColor: '#1a75ff',
          color: '#fff',
          '&:hover': {
            backgroundColor: '#0066ff',
            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
          },
        }}
        onClick={handlePrintReceipt}
        disabled={checkingDue}
      >
        {checkingDue ? 'Checking Balance…' : 'Print Receipt'}
      </Button>

      {pr && (
        <Alert
          variant="filled"
          severity="warning"
          sx={{ position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)', zIndex: 9999 }}
        >
          please fill all the details
        </Alert>
      )}

      {prr && (
        <Alert
          variant="filled"
          severity="warning"
          sx={{ position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)', zIndex: 9999 }}
        >
          Please fill in all fields before submitting
        </Alert>
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        style={{ top: 20,"color":red }} 
      >
        <MuiAlert elevation={6} variant="filled" onClose={handleSnackbarClose} severity="error">
          {message}
        </MuiAlert>
      </Snackbar>
      </div>
    </AppBarPage>
    }
    </>
  );
};

export default AddCustomers;
