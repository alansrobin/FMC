import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config';
import {
    Container, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Button, Dialog,
    DialogTitle, DialogContent, TextField, DialogActions, Chip, Box,
    IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SendIcon from '@mui/icons-material/Send';
import CreditCardIcon from '@mui/icons-material/CreditCard';

export default function Fees() {
    const [fees, setFees] = useState([]);
    const [open, setOpen] = useState(false);
    const [newFee, setNewFee] = useState({ family_id: '', month: '', year: new Date().getFullYear(), amount: '' });
    const { user } = useAuth();

    const isAdmin = user?.role === 'priest' || user?.role === 'committee';

    useEffect(() => {
        fetchFees();
    }, []);

    const fetchFees = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/maintenance/`);
            setFees(res.data);
        } catch (error) {
            console.error("Failed to fetch fees", error);
        }
    };

    const handleRecordPayment = async () => {
        try {
            await axios.post(`${API_BASE_URL}/api/maintenance/`, newFee);
            setOpen(false);
            fetchFees();
        } catch (error) {
            console.error("Failed to record fee", error);
        }
    };

    const handleApprove = async (id) => {
        try {
            await axios.put(`${API_BASE_URL}/api/maintenance/${id}/approve`);
            fetchFees();
        } catch (error) {
            console.error("Failed to approve fee", error);
        }
    };

    const handleReminder = async (id) => {
        try {
            await axios.post(`${API_BASE_URL}/api/maintenance/${id}/reminder`);
            alert("Reminder sent successfully!");
        } catch (error) {
            console.error("Failed to send reminder", error);
        }
    };

    const handlePay = async (id) => {
        try {
            await axios.put(`${API_BASE_URL}/api/maintenance/${id}/pay`);
            fetchFees();
            setQrOpen(false);
        } catch (error) {
            console.error("Failed to pay fee", error);
        }
    };

    const [qrOpen, setQrOpen] = useState(false);
    const [selectedFeeId, setSelectedFeeId] = useState(null);

    const openQr = (id) => {
        setSelectedFeeId(id);
        setQrOpen(true);
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 0, mb: 4, px: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <CreditCardIcon sx={{ color: '#fbc02d', fontSize: 32 }} />
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#3f51b5' }}>
                            Monthly Fee Tracking
                        </Typography>
                    </Box>
                    <Typography variant="subtitle1" color="text.secondary">
                        View and manage monthly maintenance fee payments for church members.
                    </Typography>
                </Box>
                {isAdmin && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setOpen(true)}
                        sx={{ bgcolor: '#3f51b5', '&:hover': { bgcolor: '#303f9f' } }}
                    >
                        Record New Payment
                    </Button>
                )}
            </Box>

            <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #e0e0e0', boxShadow: 'none' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, color: '#1a237e' }}>
                    Fee Payment Records
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Overview of recent fee payments and their statuses.
                </Typography>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600, color: '#3f51b5' }}>Member Name</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: '#3f51b5' }}>Month</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: '#3f51b5' }}>Amount</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: '#3f51b5' }}>Due Date</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: '#3f51b5' }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: '#3f51b5' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {fees.map((fee) => (
                                <TableRow key={fee._id} hover>
                                    <TableCell sx={{ fontWeight: 500 }}>{fee.family_id}</TableCell>
                                    <TableCell>{fee.month} {fee.year}</TableCell>
                                    <TableCell>₹{fee.amount.toFixed(2)}</TableCell>
                                    <TableCell>10/{new Date().getMonth() + 1}/{fee.year}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={fee.status}
                                            size="small"
                                            icon={fee.status === 'Paid' ? <CheckCircleIcon /> : undefined}
                                            sx={{
                                                bgcolor: fee.status === 'Paid' ? '#e8f5e9' : fee.status === 'Pending' ? '#fff8e1' : '#ffebee',
                                                color: fee.status === 'Paid' ? '#2e7d32' : fee.status === 'Pending' ? '#f57f17' : '#c62828',
                                                fontWeight: 600,
                                                minWidth: 90
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {fee.status === 'Due' && !isAdmin && (
                                            <Button
                                                size="small"
                                                variant="contained"
                                                onClick={() => openQr(fee._id)}
                                                sx={{ textTransform: 'none', bgcolor: '#4caf50', '&:hover': { bgcolor: '#388e3c' } }}
                                            >
                                                Pay Now
                                            </Button>
                                        )}
                                        {isAdmin && fee.status === 'Pending' && (
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                startIcon={<CheckCircleIcon />}
                                                onClick={() => handleApprove(fee._id)}
                                                sx={{ textTransform: 'none', mr: 1, bgcolor: '#e8eaf6', color: '#3f51b5', border: 'none', '&:hover': { bgcolor: '#c5cae9', border: 'none' } }}
                                            >
                                                Approve
                                            </Button>
                                        )}
                                        {isAdmin && fee.status !== 'Paid' && (
                                            <Button
                                                size="small"
                                                color="error"
                                                startIcon={<SendIcon />}
                                                onClick={() => handleReminder(fee._id)}
                                                sx={{ textTransform: 'none' }}
                                            >
                                                Reminder
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Record New Payment</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Member Name / Family ID"
                        fullWidth
                        value={newFee.family_id}
                        onChange={(e) => setNewFee({ ...newFee, family_id: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Month"
                        fullWidth
                        value={newFee.month}
                        onChange={(e) => setNewFee({ ...newFee, month: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Year"
                        type="number"
                        fullWidth
                        value={newFee.year}
                        onChange={(e) => setNewFee({ ...newFee, year: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Amount"
                        type="number"
                        fullWidth
                        value={newFee.amount}
                        onChange={(e) => setNewFee({ ...newFee, amount: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleRecordPayment} variant="contained">Record</Button>
                </DialogActions>
            </Dialog>

            {/* QR Code Dialog */}
            <Dialog open={qrOpen} onClose={() => setQrOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ textAlign: 'center' }}>Scan to Pay</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ width: 200, height: 200, bgcolor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Typography variant="caption" color="text.secondary">QR Code Placeholder</Typography>
                    </Box>
                    <Typography variant="body2" align="center">
                        Scan this QR code to pay the unit leader.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
                    <Button onClick={() => handlePay(selectedFeeId)} variant="contained" color="success">
                        Mark as Paid
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
