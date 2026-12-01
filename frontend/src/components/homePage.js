import React, { useMemo, useRef, useState, useEffect } from 'react';
import api from '../api';
import { styled } from '@mui/material/styles';
import { Grid, Table, TableHead, TableBody, TableRow, TableCell, TextField, Button, Box, Alert, Autocomplete } from '@mui/material';
import { tableCellClasses } from '@mui/material/TableCell';
import AppBarPage from './appBarPage';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import './addCustomers.css';
import SoldCoolerInfo from './soldCoolerInfo';
// import '../styles.css'

const Home = () => {
  const [coolers, setCoolers] = useState([]);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [addCoolers, setAddCoolers] = useState({ name: '', quantity: '' });
  const [enableAddCoolers, setEnableAddCoolers] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [viewSoldCoolersInfo, setViewSoldCoolersInfo] = useState(false);
  const [viewModelname,setViewModelName] = useState('');
  const [isAddingCoolers, setIsAddingCoolers] = useState(false);
  const addRequestInFlight = useRef(false);
  const coolerFetchId = useRef(0);
  const filteredCoolers = useMemo(() => {
    const query = searchInput.trim().toLocaleLowerCase();
    return query
      ? coolers.filter((cooler) => cooler.model_name.toLocaleLowerCase().includes(query))
      : coolers;
  }, [coolers, searchInput]);

  const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
      backgroundColor: theme.palette.common.black,
      color: theme.palette.common.white,
      fontSize: 18,
    },
    [`&.${tableCellClasses.body}`]: {
      fontSize: 14,
    },
  }));

  const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
      backgroundColor: theme.palette.action.hover,
    },
    '&:last-child td, &:last-child th': {
      border: 0,
    },
  }));

  const handleInputChange = (e, name, value) => {
    setAddCoolers((prevData) => {
      const newData = {
        ...prevData,
        [name]: value ? value.trim() : '',
      };
      return newData;
    });
  };

  const validateFields = () => {
    const fieldsToValidate = ['name', 'quantity'];
    const isFormValid = fieldsToValidate.every((field) => addCoolers[field]);

    if (!isFormValid) {
      alert('Please fill in all fields before submitting.');
      return false;
    }
    return true;
  };

  const fetchCoolers = async () => {
    const requestId = ++coolerFetchId.current;
    try {
      const response = await api.get('/api/coolers_available');
      if (requestId !== coolerFetchId.current) return;
      setCoolers(response.data);
      setError('');
    } catch (error) {
      if (requestId !== coolerFetchId.current) return;
      console.error('Error fetching data:', error);
      setError('Could not load cooler inventory. Please try again.');
    }
  };

  useEffect(() => {
    fetchCoolers();
    return () => { coolerFetchId.current += 1; };
  }, []);

  const handleAddCoolerButton = () => {
    setEnableAddCoolers(true);
  };

  const handleAddCoolers = async (e) => {
    e.preventDefault();
    if (addRequestInFlight.current || !validateFields()) return;
    addRequestInFlight.current = true;
    setIsAddingCoolers(true);
    setError('');
    try {
      const response = await api.post('/api/add_coolers', {
        name: addCoolers.name,
        quantity: addCoolers.quantity,
      });
      if (response.status === 201 || response.status === 200) {
        setAddCoolers({ name: '', quantity: '' });
        await fetchCoolers();
        setEnableAddCoolers(false);
        setShowSuccessAlert(true);

        setTimeout(() => {
          setShowSuccessAlert(false);
          setEnableAddCoolers(true);
        }, 2000);
      } else {
        console.error('Failed to add coolers:', response.statusText);
        setError('Failed to add coolers');
      }
    } catch (error) {
      console.error('Error adding coolers:', error);
      setError('Error adding coolers');
    } finally {
      addRequestInFlight.current = false;
      setIsAddingCoolers(false);
    }
  };

  const handleSearch = (e) => {
    const inputValue = e.target.value.toLowerCase();
    setSearchInput(inputValue);
  };

  const handleViewSoldCoolers = (model_name) =>{
    setViewModelName(model_name);
    setViewSoldCoolersInfo(true);
  }

  return (
    <AppBarPage loggedIn={true}>
      <div>
        {
          viewSoldCoolersInfo?
          <SoldCoolerInfo model_name={viewModelname} setViewSoldCoolersInfo={setViewSoldCoolersInfo}/>:
          <>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <h2>Available Coolers</h2>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={4}>
                    <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center' }}>
                      <TextField
                        fullWidth
                        label="Search by Cooler Name"
                        variant="standard"
                        value={searchInput}
                        onChange={handleSearch}
                        InputProps={{
                          startAdornment: <SearchRoundedIcon />,
                        }}
                      />
                    </div>
                  </Grid>
                  <Grid item xs={8} />
                </Grid>
                {filteredCoolers.length > 0 ? (
                  <div className="responsive-table">
                    <Table>
                      <TableHead>
                        <TableRow>
                          <StyledTableCell align="center">Name</StyledTableCell>
                          <StyledTableCell align="center">Quantity Available</StyledTableCell>
                          <StyledTableCell align="center"></StyledTableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredCoolers.map((cooler) => (
                          <StyledTableRow key={cooler.model_name}>
                            <StyledTableCell align="center">{cooler.model_name}</StyledTableCell>
                            <StyledTableCell align="center">{cooler.quantity}</StyledTableCell>
                            <StyledTableCell align="center"><Button 
                            sx={{
                              backgroundColor: '#1a75ff',
                              color: '#fff',
                              '&:hover': {
                                backgroundColor: '#0066ff',
                                boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                              },
                            }}
                            onClick={() => handleViewSoldCoolers(cooler.model_name)}>View info</Button></StyledTableCell>
                          </StyledTableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p>No coolers available</p>
                )}
              </Grid>

              <Grid item xs={12} md={6}>
                <Grid container spacing={2} paddingTop={{ xs: 1, md: '30px' }}>
                  <Grid item xs={12} display="flex" justifyContent="flex-end">
                    <Button
                      sx={{
                        backgroundColor: '#1a75ff',
                        color: '#fff',
                        '&:hover': {
                          backgroundColor: '#0066ff',
                          boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                        },
                      }}
                      onClick={handleAddCoolerButton}
                    >
                      Add Coolers
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={8}>
                    {enableAddCoolers && (
                      <form onSubmit={handleAddCoolers}>
                        <Box
                          display="flex"
                          flexDirection="column"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <label>Cooler Name:</label>
                          <Autocomplete
                            value={addCoolers.name}
                            onChange={(e, value) => handleInputChange(e, "name", value)}
                            onInputChange={(e, newInputValue) => handleInputChange(e, "name", newInputValue)}
                            options={coolers.map((cooler) => cooler.model_name)}
                            getOptionLabel={(option) => option}  // Use getOptionLabel to specify how the label is displayed
                            freeSolo
                            renderInput={(params) => (
                              <TextField {...params} fullWidth sx={{ mb: 1 }} />
                            )}
                          />

                          {/* <Autocomplete
                            value={addCoolers.name}
                            onChange={(e, value) => handleInputChange(e, "name",value)}
                            onInputChange={(e, newInputValue) => handleInputChange(e, "name", newInputValue)}
                            options={coolers.map((cooler) => cooler.model_name)}
                            freeSolo
                            renderInput={(params) => (
                              <TextField {...params} style={{ width: '300px', marginBottom: '10px' }} />
                            )}
                          /> */}

                          <label>Quantity:</label>
                          <input
                            type="number"
                            name="quantity"
                            value={addCoolers.quantity}
                            onChange={(e) => handleInputChange(e, e.target.name, e.target.value)}
                            min="1"
                            step="1"
                            required
                            style={{ width: '100%', marginBottom: '10px', padding: '8px', height:'50px' }}
                          />

                          <Button
                            sx={{
                              backgroundColor: '#1a75ff',
                              color: '#fff',
                              marginTop: '10px',
                              '&:hover': {
                                backgroundColor: '#0066ff',
                                boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                              },
                            }}
                            type="submit"
                            disabled={isAddingCoolers}
                          >
                            {isAddingCoolers ? 'Saving…' : 'Submit'}
                          </Button>
                        </Box>
                      </form>
                    )}
                  </Grid>

                </Grid>
              </Grid>
            </Grid>

            {/* Success Alert */}
            {showSuccessAlert && (
              <Alert
                variant = "filled"
                severity="success"
                sx={{ position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)', zIndex: 9999 }}
              >
                Successfully updated the coolers
              </Alert>
            )}
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          </>
        }
        
      </div>
    </AppBarPage>
  );
};

export default Home;
