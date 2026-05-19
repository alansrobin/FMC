import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config';
import {
    Container, Typography, Grid, Card, CardContent, CardActions,
    Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Box, Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ApartmentIcon from '@mui/icons-material/Apartment';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

export default function Bookings() {
    const [facilities, setFacilities] = useState([]);
    const [open, setOpen] = useState(false);
    const [bookingOpen, setBookingOpen] = useState(false);
    const [currentFacility, setCurrentFacility] = useState({ name: '', capacity: '', description: '' });
    const [newBooking, setNewBooking] = useState({ facility_name: '', date: '', time_slot: '' });
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState('');
    const { user } = useAuth();

    const isAdmin = user?.role === 'priest' || user?.role === 'committee';

    useEffect(() => {
        fetchFacilities();
    }, []);

    const fetchFacilities = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/bookings/facilities`);
            setFacilities(res.data);
        } catch (error) {
            console.error("Failed to fetch facilities", error);
        }
    };

    const handleSaveFacility = async () => {
        try {
            if (isEditing) {
                await axios.put(`${API_BASE_URL}/api/bookings/facilities/${currentFacility._id}`, currentFacility);
            } else {
                await axios.post(`${API_BASE_URL}/api/bookings/facilities`, currentFacility);
            }
            setOpen(false);
            fetchFacilities();
            setCurrentFacility({ name: '', capacity: '', description: '' });
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to save facility", error);
        }
    };

    const handleDeleteFacility = async (id) => {
        if (window.confirm('Are you sure you want to delete this facility?')) {
            try {
                await axios.delete(`${API_BASE_URL}/api/bookings/facilities/${id}`);
                fetchFacilities();
            } catch (error) {
                console.error("Failed to delete facility", error);
            }
        }
    };

    const handleBook = async () => {
        setError('');
        try {
            await axios.post(`${API_BASE_URL}/api/bookings/`, newBooking);
            setBookingOpen(false);
            alert('Booking request submitted!');
        } catch (error) {
            console.error("Failed to create booking", error);
            setError(error.response?.data?.detail || "Failed to create booking");
        }
    };

    const openEdit = (fac) => {
        setCurrentFacility(fac);
        setIsEditing(true);
        setOpen(true);
    };

    const openCreate = () => {
        setCurrentFacility({ name: '', capacity: '', description: '' });
        setIsEditing(false);
        setOpen(true);
    };

    const openBookingDialog = (facilityName) => {
        setNewBooking({ ...newBooking, facility_name: facilityName });
        setBookingOpen(true);
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <ApartmentIcon sx={{ color: '#fbc02d', fontSize: 32 }} />
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#3f51b5' }}>
                            Facility Booking
                        </Typography>
                    </Box>
                    <Typography variant="subtitle1" color="text.secondary">
                        Book church buildings and manage availability.
                    </Typography>
                </Box>
                {isAdmin && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openCreate}
                        sx={{ bgcolor: '#3f51b5', '&:hover': { bgcolor: '#303f9f' } }}
                    >
                        Add New Facility
                    </Button>
                )}
            </Box>

            <Grid container spacing={3}>
                {facilities.map((fac) => (
                    <Grid item xs={12} md={4} key={fac._id}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 2 }}>
                            <Box sx={{ bgcolor: '#e0e0e0', height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Typography variant="h4" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    600 × 400
                                </Typography>
                            </Box>
                            <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 1, color: '#1a237e' }}>
                                    {fac.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    Capacity: {fac.capacity} people
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    {fac.description}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#5c6bc0' }}>
                                    <AccessTimeIcon fontSize="small" />
                                    <Typography variant="caption" sx={{ fontWeight: 500 }}>
                                        {fac.availability || "Daily: 8 AM - 8 PM"}
                                    </Typography>
                                </Box>
                            </CardContent>
                            <CardActions sx={{ p: 2, pt: 0, flexDirection: 'column', gap: 1 }}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    startIcon={<EventAvailableIcon />}
                                    onClick={() => openBookingDialog(fac.name)}
                                    sx={{ bgcolor: '#3f51b5', '&:hover': { bgcolor: '#303f9f' } }}
                                >
                                    Check Availability & Book
                                </Button>
                                {isAdmin && (
                                    <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                                        <Button
                                            fullWidth
                                            size="small"
                                            startIcon={<EditIcon />}
                                            onClick={() => openEdit(fac)}
                                            sx={{ bgcolor: '#e8eaf6', color: '#3f51b5', '&:hover': { bgcolor: '#c5cae9' } }}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            fullWidth
                                            size="small"
                                            startIcon={<DeleteIcon />}
                                            onClick={() => handleDeleteFacility(fac._id)}
                                            sx={{ bgcolor: '#ffebee', color: '#f44336', '&:hover': { bgcolor: '#ffcdd2' } }}
                                        >
                                            Delete
                                        </Button>
                                    </Box>
                                )}
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Facility Dialog */}
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{isEditing ? 'Edit Facility' : 'New Facility'}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Facility Name"
                        fullWidth
                        value={currentFacility.name}
                        onChange={(e) => setCurrentFacility({ ...currentFacility, name: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Capacity"
                        type="number"
                        fullWidth
                        value={currentFacility.capacity}
                        onChange={(e) => setCurrentFacility({ ...currentFacility, capacity: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Description"
                        fullWidth
                        multiline
                        rows={4}
                        value={currentFacility.description}
                        onChange={(e) => setCurrentFacility({ ...currentFacility, description: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleSaveFacility} variant="contained">{isEditing ? 'Save Changes' : 'Create'}</Button>
                </DialogActions>
            </Dialog>

            {/* Booking Dialog */}
            <Dialog open={bookingOpen} onClose={() => setBookingOpen(false)}>
                <DialogTitle>Book Facility</DialogTitle>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <TextField
                        margin="dense"
                        label="Facility Name"
                        fullWidth
                        disabled
                        value={newBooking.facility_name}
                    />
                    <TextField
                        margin="dense"
                        label="Date"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={newBooking.date}
                        onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Time Slot"
                        fullWidth
                        value={newBooking.time_slot}
                        onChange={(e) => setNewBooking({ ...newBooking, time_slot: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setBookingOpen(false)}>Cancel</Button>
                    <Button onClick={handleBook} variant="contained">Book</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
