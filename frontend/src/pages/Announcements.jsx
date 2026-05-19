import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config';
import {
    Container, Typography, Grid, Card, CardContent, CardMedia, CardActions,
    Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Box, Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

export default function Announcements() {
    const [announcements, setAnnouncements] = useState([]);
    const [open, setOpen] = useState(false);
    const [currentAnn, setCurrentAnn] = useState({ title: '', content: '' });
    const [isEditing, setIsEditing] = useState(false);
    const { user } = useAuth();

    const isAdmin = user?.role === 'priest' || user?.role === 'committee';

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/announcements/`);
            setAnnouncements(res.data);
        } catch (error) {
            console.error("Failed to fetch announcements", error);
        }
    };

    const handleSave = async () => {
        try {
            if (isEditing) {
                await axios.put(`${API_BASE_URL}/api/announcements/${currentAnn._id}`, currentAnn);
            } else {
                await axios.post(`${API_BASE_URL}/api/announcements/`, currentAnn);
            }
            setOpen(false);
            fetchAnnouncements();
            setCurrentAnn({ title: '', content: '' });
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to save announcement", error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this announcement?')) {
            try {
                await axios.delete(`${API_BASE_URL}/api/announcements/${id}`);
                fetchAnnouncements();
            } catch (error) {
                console.error("Failed to delete announcement", error);
            }
        }
    };

    const openEdit = (ann) => {
        setCurrentAnn(ann);
        setIsEditing(true);
        setOpen(true);
    };

    const openCreate = () => {
        setCurrentAnn({ title: '', content: '' });
        setIsEditing(false);
        setOpen(true);
    };

    const [viewOpen, setViewOpen] = useState(false);
    const [viewAnn, setViewAnn] = useState(null);

    const handleView = (ann) => {
        setViewAnn(ann);
        setViewOpen(true);
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: '#3f51b5' }}>
                            Church News & Announcements
                        </Typography>
                    </Box>
                    <Typography variant="subtitle1" color="text.secondary">
                        Stay updated with the latest happenings in our church community.
                    </Typography>
                </Box>
                {isAdmin && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openCreate}
                        sx={{ bgcolor: '#3f51b5', '&:hover': { bgcolor: '#303f9f' } }}
                    >
                        Add New Post
                    </Button>
                )}
            </Box>

            <Grid container spacing={3}>
                {announcements.map((ann) => (
                    <Grid item xs={12} md={4} key={ann._id}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 2 }}>
                            <Box sx={{ bgcolor: '#e0e0e0', height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Typography variant="h4" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    600 × 400
                                </Typography>
                            </Box>
                            <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 1, color: '#1a237e' }}>
                                    {ann.title}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                                    {new Date(ann.date_posted).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {ann.content}
                                </Typography>
                            </CardContent>
                            <CardActions sx={{ p: 2, pt: 0, justifyContent: 'space-between' }}>
                                <Button
                                    size="small"
                                    endIcon={<ArrowForwardIcon />}
                                    onClick={() => handleView(ann)}
                                    sx={{ textTransform: 'none', fontWeight: 600 }}
                                >
                                    Read More
                                </Button>
                                {isAdmin && (
                                    <Box>
                                        <Button
                                            size="small"
                                            startIcon={<EditIcon />}
                                            onClick={() => openEdit(ann)}
                                            sx={{ mr: 1, bgcolor: '#e8eaf6', color: '#3f51b5', '&:hover': { bgcolor: '#c5cae9' } }}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            size="small"
                                            startIcon={<DeleteIcon />}
                                            onClick={() => handleDelete(ann._id)}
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

            {/* View Dialog */}
            <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="md" fullWidth>
                {viewAnn && (
                    <>
                        <DialogTitle sx={{ pb: 1 }}>
                            <Typography variant="h5" component="div" sx={{ fontWeight: 700, color: '#1a237e' }}>
                                {viewAnn.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Posted on {new Date(viewAnn.date_posted).toLocaleDateString()}
                            </Typography>
                        </DialogTitle>
                        <DialogContent dividers>
                            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                                {viewAnn.content}
                            </Typography>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setViewOpen(false)}>Close</Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{isEditing ? 'Edit Announcement' : 'New Announcement'}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Title"
                        fullWidth
                        value={currentAnn.title}
                        onChange={(e) => setCurrentAnn({ ...currentAnn, title: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Content"
                        fullWidth
                        multiline
                        rows={6}
                        value={currentAnn.content}
                        onChange={(e) => setCurrentAnn({ ...currentAnn, content: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave} variant="contained">{isEditing ? 'Save Changes' : 'Post'}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
