import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config';
import {
    Container, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Button, Dialog,
    DialogTitle, DialogContent, TextField, DialogActions
} from '@mui/material';

export default function Families() {
    const [families, setFamilies] = useState([]);
    const [open, setOpen] = useState(false);
    const [newFamily, setNewFamily] = useState({ family_name: '', address: '', unit_leader_id: '' });
    const { user } = useAuth();

    useEffect(() => {
        fetchFamilies();
    }, []);

    const fetchFamilies = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/families/`);
            setFamilies(res.data);
        } catch (error) {
            console.error("Failed to fetch families", error);
        }
    };

    const handleCreate = async () => {
        try {
            await axios.post(`${API_BASE_URL}/api/families/`, newFamily);
            setOpen(false);
            fetchFamilies();
        } catch (error) {
            console.error("Failed to create family", error);
        }
    };

    return (
        <Container>
            <Typography variant="h4" gutterBottom>
                Families Directory
            </Typography>

            {(user?.role === 'priest' || user?.role === 'committee') && (
                <Button variant="contained" onClick={() => setOpen(true)} sx={{ mb: 2 }}>
                    Add Family
                </Button>
            )}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Family Name</TableCell>
                            <TableCell>Address</TableCell>
                            <TableCell>Unit Leader ID</TableCell>
                            <TableCell>Members</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {families.map((family) => (
                            <TableRow key={family._id}>
                                <TableCell>{family.family_name}</TableCell>
                                <TableCell>{family.address}</TableCell>
                                <TableCell>{family.unit_leader_id}</TableCell>
                                <TableCell>{family.members?.length || 0}</TableCell>
                                <TableCell>
                                    <Button size="small">View Details</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Add New Family</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Family Name"
                        fullWidth
                        value={newFamily.family_name}
                        onChange={(e) => setNewFamily({ ...newFamily, family_name: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Address"
                        fullWidth
                        value={newFamily.address}
                        onChange={(e) => setNewFamily({ ...newFamily, address: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Unit Leader ID"
                        fullWidth
                        value={newFamily.unit_leader_id}
                        onChange={(e) => setNewFamily({ ...newFamily, unit_leader_id: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreate}>Create</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
