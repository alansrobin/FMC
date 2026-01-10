import React, { useState } from 'react';
import {
    Box, Typography, Paper, Switch, FormControlLabel, Divider,
    TextField, Button, Avatar, Grid, Alert, CircularProgress
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useThemeContext } from '../context/ThemeContext';
import axios from 'axios';
import LogoutIcon from '@mui/icons-material/Logout';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function Settings() {
    const { user, logout } = useAuth();
    const { mode, toggleTheme } = useThemeContext();
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const handlePasswordChange = async () => {
        if (passwords.new !== passwords.confirm) {
            setMessage({ type: 'error', text: 'New passwords do not match' });
            return;
        }
        setLoading(true);
        try {
            await axios.put(`${API_BASE_URL}/api/users/me/password`, {
                current_password: passwords.current,
                new_password: passwords.new
            });
            setMessage({ type: 'success', text: 'Password updated successfully' });
            setPasswords({ current: '', new: '', confirm: '' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.detail || 'Failed to update password' });
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            await axios.post(`${API_BASE_URL}/api/users/me/photo`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            window.location.reload();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to upload photo' });
        } finally {
            setUploading(false);
        }
    };

    return (
        <Box sx={{ p: 0 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#3f51b5', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <span style={{ fontSize: '1.2em' }}>⚙️</span> Settings
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                    Manage your account settings and preferences.
                </Typography>
            </Box>

            {message.text && (
                <Alert severity={message.type} sx={{ mb: 3 }}>{message.text}</Alert>
            )}

            <Grid container spacing={3}>
                {/* Account Section */}
                < Grid item xs={12} md={6} >
                    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #e0e0e0', height: '100%' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, color: '#1a237e' }}>
                            Account
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Manage your account information and actions.
                        </Typography>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#3f51b5' }}>User Email</Typography>
                            <Typography variant="body1" color="text.secondary">{user?.email || user?.username}</Typography>
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#3f51b5' }}>User Role</Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{user?.role}</Typography>
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#3f51b5', mb: 1 }}>Profile Photo</Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar
                                    src={user?.profile_photo_url}
                                    sx={{ width: 64, height: 64, bgcolor: '#e8eaf6', color: '#3f51b5' }}
                                >
                                    {user?.username?.[0]?.toUpperCase()}
                                </Avatar>
                                <Button
                                    component="label"
                                    variant="outlined"
                                    startIcon={uploading ? <CircularProgress size={20} /> : <CloudUploadIcon />}
                                    disabled={uploading}
                                    sx={{ textTransform: 'none', bgcolor: '#e8eaf6', color: '#3f51b5', border: 'none', '&:hover': { bgcolor: '#c5cae9', border: 'none' } }}
                                >
                                    {uploading ? 'Uploading...' : 'Choose file'}
                                    <input type="file" hidden accept="image/*" onChange={handlePhotoUpload} />
                                </Button>
                                <Typography variant="caption" color="text.secondary">
                                    {uploading ? '' : 'No file chosen'}
                                </Typography>
                            </Box>
                        </Box>

                        <Button
                            variant="contained"
                            color="error"
                            startIcon={<LogoutIcon />}
                            onClick={logout}
                            sx={{ mt: 2, textTransform: 'none' }}
                        >
                            Logout
                        </Button>
                    </Paper>
                </Grid >

                {/* Change Password Section */}
                < Grid item xs={12} md={6} >
                    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #e0e0e0', height: '100%' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                            🔑 Change Password
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Update your login password.
                        </Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Current Password</Typography>
                                <TextField
                                    type="password"
                                    fullWidth
                                    size="small"
                                    value={passwords.current}
                                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                                    sx={{ bgcolor: '#f5f5f5' }}
                                />
                            </Box>
                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>New Password</Typography>
                                <TextField
                                    type="password"
                                    fullWidth
                                    size="small"
                                    value={passwords.new}
                                    onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                    sx={{ bgcolor: '#f5f5f5' }}
                                />
                            </Box>
                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Confirm New Password</Typography>
                                <TextField
                                    type="password"
                                    fullWidth
                                    size="small"
                                    value={passwords.confirm}
                                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                    sx={{ bgcolor: '#f5f5f5' }}
                                />
                            </Box>
                            <Button
                                variant="contained"
                                onClick={handlePasswordChange}
                                disabled={loading}
                                sx={{ bgcolor: '#3f51b5', '&:hover': { bgcolor: '#303f9f' }, textTransform: 'none', mt: 1, width: 'fit-content' }}
                            >
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Change Password'}
                            </Button>
                        </Box>
                    </Paper>
                </Grid >

                {/* Preferences Section (Retained) */}
                < Grid item xs={12} >
                    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #e0e0e0' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, color: '#1a237e' }}>
                            Preferences
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Customize your application experience.
                        </Typography>

                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={4}>
                                <FormControlLabel
                                    control={<Switch defaultChecked />}
                                    label="Enable Email Notifications"
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControlLabel
                                    control={<Switch checked={mode === 'dark'} onChange={toggleTheme} />}
                                    label="Dark Mode"
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControlLabel
                                    control={<Switch defaultChecked />}
                                    label="Show Profile to Members"
                                />
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid >
            </Grid >
        </Box >
    );
}
