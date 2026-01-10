import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    Container, Typography, Paper, List, ListItem, ListItemText,
    Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Divider
} from '@mui/material';
import API_BASE_URL from '../config';

export default function Prayers() {
    const [prayers, setPrayers] = useState([]);
    const [open, setOpen] = useState(false);
    const [newPrayer, setNewPrayer] = useState({ content: '' });
    const { user } = useAuth();

    useEffect(() => {
        fetchPrayers();
    }, []);

    const fetchPrayers = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/prayers/`);
            setPrayers(res.data);
        } catch (error) {
            console.error("Failed to fetch prayers", error);
        }
    };

    const handleCreate = async () => {
        try {
            await axios.post(`${API_BASE_URL}/api/prayers/`, newPrayer);
            setOpen(false);
            fetchPrayers();
            setNewPrayer({ content: '' });
        } catch (error) {
            console.error("Failed to submit prayer", error);
        }
    };

    return (
        <Container>
            <Typography variant="h4" gutterBottom>
                Prayer Requests
            </Typography>

            <Button variant="contained" onClick={() => setOpen(true)} sx={{ mb: 2 }}>
                Submit Prayer Request
            </Button>

            <Paper>
                <List>
                    {prayers.map((prayer, index) => (
                        <React.Fragment key={prayer._id}>
                            <ListItem alignItems="flex-start">
                                <ListItemText
                                    primary={prayer.content}
                                    secondary={
                                        <React.Fragment>
                                            <Typography
                                                sx={{ display: 'inline' }}
                                                component="span"
                                                variant="body2"
                                                color="text.primary"
                                            >
                                                {prayer.requested_by}
                                            </Typography>
                                            {` — ${new Date(prayer.date).toLocaleDateString()}`}
                                        </React.Fragment>
                                    }
                                />
                            </ListItem>
                            {index < prayers.length - 1 && <Divider variant="inset" component="li" />}
                        </React.Fragment>
                    ))}
                </List>
            </Paper>

            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Submit Prayer Request</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Request"
                        fullWidth
                        multiline
                        rows={4}
                        value={newPrayer.content}
                        onChange={(e) => setNewPrayer({ ...newPrayer, content: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreate}>Submit</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
