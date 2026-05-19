import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config';
import {
    Container, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Button, Dialog,
    DialogTitle, DialogContent, TextField, DialogActions, MenuItem
} from '@mui/material';

export default function Certificates() {
    const [certificates, setCertificates] = useState([]);
    const [open, setOpen] = useState(false);
    const [newCert, setNewCert] = useState({ type: 'Baptism', member_name: '', family_id: '', details: '', issued_by: '' });
    const { user } = useAuth();

    useEffect(() => {
        fetchCertificates();
    }, []);

    const fetchCertificates = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/certificates/`);
            setCertificates(res.data);
        } catch (error) {
            console.error("Failed to fetch certificates", error);
        }
    };

    const handleCreate = async () => {
        try {
            await axios.post(`${API_BASE_URL}/api/certificates/`, { ...newCert, issued_by: user.username });
            setOpen(false);
            fetchCertificates();
        } catch (error) {
            console.error("Failed to create certificate", error);
        }
    };

    return (
        <Container>
            <Typography variant="h4" gutterBottom>
                Certificates
            </Typography>

            {(user?.role === 'priest' || user?.role === 'committee') && (
                <Button variant="contained" onClick={() => setOpen(true)} sx={{ mb: 2 }}>
                    Issue Certificate
                </Button>
            )}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Type</TableCell>
                            <TableCell>Member Name</TableCell>
                            <TableCell>Date Issued</TableCell>
                            <TableCell>Issued By</TableCell>
                            <TableCell>Details</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {certificates.map((cert) => (
                            <TableRow key={cert._id}>
                                <TableCell>{cert.type}</TableCell>
                                <TableCell>{cert.member_name}</TableCell>
                                <TableCell>{new Date(cert.date_issued).toLocaleDateString()}</TableCell>
                                <TableCell>{cert.issued_by}</TableCell>
                                <TableCell>{cert.details}</TableCell>
                                <TableCell>
                                    <Button size="small" onClick={() => window.open(`${API_BASE_URL}/api/certificates/${cert._id}/download`, '_blank')}>
                                        Download
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Issue Certificate</DialogTitle>
                <DialogContent>
                    <TextField
                        select
                        margin="dense"
                        label="Type"
                        fullWidth
                        value={newCert.type}
                        onChange={(e) => setNewCert({ ...newCert, type: e.target.value })}
                    >
                        <MenuItem value="Baptism">Baptism</MenuItem>
                        <MenuItem value="Birth">Birth</MenuItem>
                    </TextField>
                    <TextField
                        margin="dense"
                        label="Member Name"
                        fullWidth
                        value={newCert.member_name}
                        onChange={(e) => setNewCert({ ...newCert, member_name: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Family ID"
                        fullWidth
                        value={newCert.family_id}
                        onChange={(e) => setNewCert({ ...newCert, family_id: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Details"
                        fullWidth
                        multiline
                        rows={4}
                        value={newCert.details}
                        onChange={(e) => setNewCert({ ...newCert, details: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreate}>Issue</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
