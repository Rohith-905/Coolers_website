import { styled } from '@mui/material/styles';
import { Button, Table, TableBody, TableCell, TableHead, TableRow, tableCellClasses } from "@mui/material";
import api from '../api';
import { useEffect, useState } from "react";


const SoldCoolerInfo = ({model_name,setViewSoldCoolersInfo})=>{

    const [finalList,setFinalList] = useState([]);
    const [soldCount,setSoldCount] = useState(0);
    const [boughtCount,setBoughtCount] = useState(0);

    const StyledTableCell = styled(TableCell)(({ theme }) => ({
        [`&.${tableCellClasses.head}`]: {
          backgroundColor: theme.palette.common.black,
          color: theme.palette.common.white,
          fontSize: 18,
        },
        [`&.${tableCellClasses.body}`]: {
            fontSize: 16,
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

    useEffect(() => {
        let active = true;
        setFinalList([]);
        setSoldCount(0);
        setBoughtCount(0);

        const fetchCoolersDetails = async () => {
            try {
                const [customerResponse, vendorResponse] = await Promise.all([
                    api.get('/api/customerDetails'),
                    api.get('/api/vendorDetails'),
                ]);
                const rowsFor = (records, color) => records.flatMap((record) => {
                    try {
                        const details = JSON.parse(record.additional_details_json);
                        const item = details.find((entry) => entry.model_name === model_name);
                        return item ? [{
                            customer_name: record.customer_name,
                            date: record.date,
                            quantity: item.quantity,
                            color,
                            model_name: item.model_name,
                        }] : [];
                    } catch (_) {
                        return [];
                    }
                });
                const rows = [
                    ...rowsFor(customerResponse.data, 'red'),
                    ...rowsFor(vendorResponse.data, 'green'),
                ].sort((a, b) => new Date(a.date) - new Date(b.date));
                if (!active) return;
                setFinalList(rows);
                setSoldCount(rows.filter((row) => row.color === 'red').reduce((sum, row) => sum + Number(row.quantity || 0), 0));
                setBoughtCount(rows.filter((row) => row.color === 'green').reduce((sum, row) => sum + Number(row.quantity || 0), 0));
            } catch (error) {
                if (active) console.error('Error fetching coolers details:', error);
            }
        };

        fetchCoolersDetails();
        return () => { active = false; };
    }, [model_name]);
    

    const handleBack = () =>{
        setViewSoldCoolersInfo(false)
    }
    return(
        <>
        <Button
        sx={{
            backgroundColor: '#1a75ff',
            color: '#fff',
            '&:hover': {
              backgroundColor: '#0066ff',
              boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
            },
          }} 
        onClick={()=>handleBack()}>Back</Button>
        <div>
        <p>Model Name: {model_name}</p>
    <p>Total Sold: {soldCount}</p>
    <p>Total Bought: {boughtCount}</p>
            {finalList.length > 0 ? (
                <div>
                <Table>
                    <TableHead>
                    <TableRow>
                        <StyledTableCell align="center">Name</StyledTableCell>
                        <StyledTableCell align="center">Date</StyledTableCell>
                        <StyledTableCell align="center">Quantity</StyledTableCell>
                    </TableRow>
                    </TableHead>
                    <TableBody>
                    {finalList.map((customer,index) => (
                        <StyledTableRow key={index} >
                        <StyledTableCell align="center" style={{color:customer.color}}>{customer.customer_name}</StyledTableCell>
                        <StyledTableCell align="center" style={{color:customer.color}}>{customer.date}</StyledTableCell>
                        <StyledTableCell align="center" style={{color:customer.color}}>{customer.quantity}</StyledTableCell>
                        </StyledTableRow>
                    ))}
                    </TableBody>
                </Table>
                </div>
            ) : (
                <p>No Information available</p>
            )}
        </div>

        </>
    )
}
export default SoldCoolerInfo;
