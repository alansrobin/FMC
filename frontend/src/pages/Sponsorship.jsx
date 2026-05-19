import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    Container, Typography, Grid, Card, CardContent, CardActions,
    Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Box, Paper, LinearProgress
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';

export default function Sponsorship() {
    const [sponsorships, setSponsorships] = useState([]);
    const [open, setOpen] = useState(false);
    const [currentSpon, setCurrentSpon] = useState({ title: '', description: '', goal_amount: '', raised_amount: 0 });
    const [isEditing, setIsEditing] = useState(false);
    const { user } = useAuth();

    const isAdmin = user?.role === 'priest' || user?.role === 'committee';

    const handleSave = async () => {
        try {
            if (isEditing) {
                await axios.put(`${API_BASE_URL}/api/sponsorships/${currentSpon._id}`, currentSpon);
            } else {
                await axios.post(`${API_BASE_URL}/api/sponsorships/`, currentSpon);
            }
            setOpen(false);
            fetchSponsorships();
            setCurrentSpon({ title: '', description: '', goal_amount: '', raised_amount: 0 });
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to save sponsorship", error);
        }
    };

    const openEdit = (spon) => {
        setCurrentSpon(spon);
        setIsEditing(true);
        setOpen(true);
    };

    const openCreate = () => {
        setCurrentSpon({ title: '', description: '', goal_amount: '', raised_amount: 0 });
        setIsEditing(false);
        setOpen(true);
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <VolunteerActivismIcon sx={{ color: '#fbc02d', fontSize: 32 }} />
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#3f51b5' }}>
                            Sponsorship Platform
                        </Typography>
                    </Box>
                    <Typography variant="subtitle1" color="text.secondary">
                        Support important causes and initiatives within our church community.
                    </Typography>
                </Box>
                {isAdmin && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openCreate}
                        sx={{ bgcolor: '#3f51b5', '&:hover': { bgcolor: '#303f9f' } }}
                    >
                        Create Sponsorship Request
                    </Button>
                )}
            </Box>

            <Paper sx={{ p: 3, mb: 4, borderRadius: 2, borderLeft: '6px solid #3f51b5' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AttachMoneyIcon /> Treasurer Contact Information
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    For sponsorship inquiries or to confirm manual payments.
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    Name: <span style={{ fontWeight: 400 }}>Mr. Thomas Accountant</span>
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    Phone: <span style={{ fontWeight: 400 }}>+91 98765 43210</span>
                </Typography>
            </Paper>

            <Grid container spacing={3}>
                {sponsorships.map((spon) => {
                    const progress = Math.min((spon.raised_amount / spon.goal_amount) * 100, 100);
                    return (
                        <Grid item xs={12} md={4} key={spon._id}>
                            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 2 }}>
                                <Box sx={{ bgcolor: '#e0e0e0', height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography variant="h4" color="text.secondary" sx={{ fontWeight: 500 }}>
                                        600 × 400
                                    </Typography>
                                </Box>
                                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                    <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 1, color: '#1a237e' }}>
                                        {spon.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                        {spon.description}
                                    </Typography>

                                    <Box sx={{ mb: 1 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption" sx={{ fontWeight: 600 }}>Raised: ₹{spon.raised_amount}</Typography>
                                            <Typography variant="caption" sx={{ fontWeight: 600 }}>Goal: ₹{spon.goal_amount}</Typography>
                                        </Box>
                                        <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4, bgcolor: '#e0e0e0', '& .MuiLinearProgress-bar': { bgcolor: '#fbc02d' } }} />
                                    </Box>
                                </CardContent>
                                <CardActions sx={{ p: 2, pt: 0, flexDirection: 'column', gap: 1 }}>
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        startIcon={<AttachMoneyIcon />}
                                        sx={{ bgcolor: '#3f51b5', '&:hover': { bgcolor: '#303f9f' } }}
                                    >
                                        Sponsor Now
                                    </Button>
                                    {isAdmin && (
                                        <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                                            <Button
                                                fullWidth
                                                size="small"
                                                startIcon={<EditIcon />}
                                                onClick={() => openEdit(spon)}
                                                sx={{ bgcolor: '#e8eaf6', color: '#3f51b5', '&:hover': { bgcolor: '#c5cae9' } }}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                fullWidth
                                                size="small"
                                                startIcon={<DeleteIcon />}
                                                onClick={() => handleDelete(spon._id)}
                                                sx={{ bgcolor: '#ffebee', color: '#f44336', '&:hover': { bgcolor: '#ffcdd2' } }}
                                            >
                                                Delete
                                            </Button>
                                        </Box>
                                    )}
                                </CardActions>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{isEditing ? 'Edit Sponsorship' : 'New Sponsorship'}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Title"
                        fullWidth
                        value={currentSpon.title}
                        onChange={(e) => setCurrentSpon({ ...currentSpon, title: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Description"
                        fullWidth
                        multiline
                        rows={4}
                        value={currentSpon.description}
                        onChange={(e) => setCurrentSpon({ ...currentSpon, description: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Goal Amount (₹)"
                        type="number"
                        fullWidth
                        value={currentSpon.goal_amount}
                        onChange={(e) => setCurrentSpon({ ...currentSpon, goal_amount: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    {isEditing && (
                        <TextField
                            margin="dense"
                            label="Raised Amount (₹)"
                            type="number"
                            fullWidth
                            value={currentSpon.raised_amount}
                            onChange={(e) => setCurrentSpon({ ...currentSpon, raised_amount: e.target.value })}
                        />
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave} variant="contained">{isEditing ? 'Save Changes' : 'Create'}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
