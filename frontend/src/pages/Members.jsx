import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Button, Chip,
    IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config';

export default function Members() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const { user } = useAuth();

    const isAdmin = user?.role === 'priest' || user?.role === 'committee';

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/users/`);
            setMembers(res.data);
        } catch (error) {
            console.error("Failed to fetch members", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm("Are you sure you want to delete this member?")) return;
        try {
            await axios.delete(`${API_BASE_URL}/api/users/${userId}/reject`);
            fetchMembers();
        } catch (error) {
            console.error("Failed to delete member", error);
        }
    };

    const handleEditClick = (member) => {
        setEditUser(member);
        setOpen(true);
    };

    const handleSave = async () => {
        try {
            await axios.put(`${API_BASE_URL}/api/users/${editUser._id}`, {
                full_name: editUser.full_name,
                email: editUser.email,
                role: editUser.role,
                unit: editUser.unit
            });
            setOpen(false);
            fetchMembers();
        } catch (error) {
            console.error("Failed to update member", error);
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
                            Church Members
                        </Typography>
                    </Box>
                    <Typography variant="subtitle1" color="text.secondary">
                        Manage church member information and roles.
                    </Typography>
                </Box>
                {isAdmin && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => { setEditUser(null); setOpen(true); }} // Placeholder for add
                        sx={{ bgcolor: '#3f51b5', '&:hover': { bgcolor: '#303f9f' } }}
                    >
                        Add New Member
                    </Button>
                )}
            </Box>

            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                            <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>Name</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>Email</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>Role</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>Unit</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>Join Date</TableCell>
                            {isAdmin && <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>Actions</TableCell>}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {members.map((member) => (
                            <TableRow key={member._id} hover>
                                <TableCell sx={{ fontWeight: 500 }}>{member.full_name || member.username}</TableCell>
                                <TableCell>{member.email}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={member.role}
                                        size="small"
                                        sx={{
                                            bgcolor:
                                                member.role === 'priest' ? '#e3f2fd' :
                                                    member.role === 'committee' ? '#fff3e0' :
                                                        member.role === 'unit_leader' ? '#f3e5f5' :
                                                            member.role === 'family' ? '#e8f5e9' :
                                                                '#f5f5f5',
                                            color:
                                                member.role === 'priest' ? '#1976d2' :
                                                    member.role === 'committee' ? '#f57c00' :
                                                        member.role === 'unit_leader' ? '#7b1fa2' :
                                                            member.role === 'family' ? '#2e7d32' :
                                                                '#616161',
                                            fontWeight: 600,
                                            textTransform: 'capitalize'
                                        }}
                                    />
                                </TableCell>
                                <TableCell>{member.unit || '-'}</TableCell>
                                <TableCell>{member.join_date ? new Date(member.join_date).toLocaleDateString('en-GB') : '-'}</TableCell>
                                {isAdmin && (
                                    <TableCell>
                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                startIcon={<EditIcon />}
                                                onClick={() => handleEditClick(member)}
                                                sx={{ textTransform: 'none', bgcolor: '#e8eaf6', color: '#3f51b5', border: 'none', '&:hover': { bgcolor: '#c5cae9', border: 'none' } }}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                variant="contained"
                                                size="small"
                                                startIcon={<DeleteIcon />}
                                                color="error"
                                                onClick={() => handleDelete(member._id)}
                                                sx={{ textTransform: 'none', boxShadow: 'none' }}
                                            >
                                                Delete
                                            </Button>
                                        </Box>
                                    </TableCell>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>{editUser ? 'Edit Member' : 'Add New Member'}</DialogTitle>
                <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 400 }}>
                    {editUser ? (
                        <>
                            <TextField
                                label="Full Name"
                                value={editUser.full_name || ''}
                                onChange={(e) => setEditUser({ ...editUser, full_name: e.target.value })}
                                fullWidth
                            />
                            <TextField
                                label="Email"
                                value={editUser.email || ''}
                                onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                                fullWidth
                            />
                            <FormControl fullWidth>
                                <InputLabel>Role</InputLabel>
                                <Select
                                    value={editUser.role || 'family'}
                                    label="Role"
                                    onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
                                >
                                    <MenuItem value="family">Family Member</MenuItem>
                                    <MenuItem value="unit_leader">Unit Leader</MenuItem>
                                    <MenuItem value="committee">Committee Member</MenuItem>
                                    <MenuItem value="priest">Priest</MenuItem>
                                </Select>
                            </FormControl>
                            <TextField
                                label="Unit"
                                value={editUser.unit || ''}
                                onChange={(e) => setEditUser({ ...editUser, unit: e.target.value })}
                                fullWidth
                            />
                        </>
                    ) : (
                        <Typography>Add Member functionality coming soon. Please use "Create New Account" for now.</Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    {editUser && <Button onClick={handleSave} variant="contained">Save</Button>}
                </DialogActions>
            </Dialog>
        </Box>
    );
}
