import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Alert, Paper, Avatar, Tabs, Tab, Dialog, DialogTitle, DialogContent, DialogActions, Link } from '@mui/material';
import { GoogleLogin } from '@react-oauth/google';
import GroupsIcon from '@mui/icons-material/Groups';

export default function Login() {
    const [tab, setTab] = useState(0);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Forgot password states
    const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
    const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [resetMessage, setResetMessage] = useState('');

    const { login, loginWithGoogle, register, requestPasswordReset, resetPassword } = useAuth();
    const navigate = useNavigate();

    const fillDemoCredentials = (role) => {
        if (role === 'admin') {
            setUsername('admin');
            setPassword('123');
        } else {
            setUsername('alan.s.robin@gmail.com');
            setPassword('password123'); // Adjust as needed or let user know to update DB
        }
    };

    const handleTabChange = (event, newValue) => {
        setTab(newValue);
        setError('');
        setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (tab === 0) {
                // Login
                console.log("Attempting login with:", username);
                await login(username, password);
                console.log("Login successful, navigating to /");
                navigate('/');
            } else {
                // Register
                await register(username, password, fullName, email);
                setSuccess('Registration successful! Please wait for admin approval.');
                setTab(0); // Switch to login tab
                setUsername('');
                setPassword('');
                setFullName('');
                setEmail('');
            }
        } catch (err) {
            if (tab === 0) {
                if (err.response && err.response.status === 403) {
                    setError('Your account is pending approval. Please contact the admin.');
                } else {
                    setError('Failed to login. Please check your credentials.');
                }
            } else {
                setError(err.response?.data?.detail || 'Registration failed.');
            }
        }
    };

    const handleForgotPassword = async () => {
        setResetMessage('');
        setError('');

        try {
            const response = await requestPasswordReset(resetEmail);
            setResetMessage(response.message);
            // Email-based flow: no token in response, user must check email
            // Don't auto-open reset password dialog
        } catch (err) {
            setResetMessage(err.response?.data?.detail || 'Failed to request password reset.');
        }
    };

    const handleResetPassword = async () => {
        setResetMessage('');
        setError('');

        if (newPassword !== confirmPassword) {
            setResetMessage('Passwords do not match.');
            return;
        }

        if (newPassword.length < 6) {
            setResetMessage('Password must be at least 6 characters long.');
            return;
        }

        try {
            const response = await resetPassword(resetToken, newPassword);
            setSuccess(response.message);
            setResetPasswordOpen(false);
            // Reset all forgot password states
            setResetEmail('');
            setResetToken('');
            setNewPassword('');
            setConfirmPassword('');
            setResetMessage('');
        } catch (err) {
            setResetMessage(err.response?.data?.detail || 'Failed to reset password.');
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'background.default',
                background: 'linear-gradient(135deg, rgba(18, 18, 18, 0.9) 0%, rgba(30, 30, 30, 0.95) 100%), url("https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=2073") center/cover',
                backgroundAttachment: 'fixed',
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 3,
                    color: 'white',
                }}
            >
                <Avatar
                    sx={{
                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                        width: 50,
                        height: 50,
                    }}
                >
                    <GroupsIcon sx={{ fontSize: 30 }} />
                </Avatar>
                <Box>
                    <Typography variant="h5" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                        Fathima Matha Church
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Management System
                    </Typography>
                </Box>
            </Box>

            {/* Main Content */}
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    px: 2,
                }}
            >
                <Box sx={{ maxWidth: 450, width: '100%' }}>
                    {/* Hero Text */}
                    <Box sx={{ textAlign: 'center', mb: 4, color: 'white' }}>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 700,
                                mb: 2,
                                textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                            }}
                        >
                            Church Management
                        </Typography>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 700,
                                color: '#f5b942',
                                mb: 2,
                                textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                            }}
                        >
                            Made Simple
                        </Typography>
                    </Box>

                    {/* Login Card */}
                    <Paper
                        elevation={10}
                        sx={{
                            p: 4,
                            borderRadius: 3,
                            backgroundColor: 'background.paper',
                            backgroundImage: 'none',
                        }}
                    >
                        <Tabs
                            value={tab}
                            onChange={handleTabChange}
                            variant="fullWidth"
                            sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
                        >
                            <Tab label="Sign In" />
                            <Tab label="Sign Up" />
                        </Tabs>

                        {error && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {error}
                            </Alert>
                        )}

                        {success && (
                            <Alert severity="success" sx={{ mb: 2 }}>
                                {success}
                            </Alert>
                        )}

                        <Box component="form" onSubmit={handleSubmit} noValidate>
                            {tab === 1 && (
                                <>
                                    <TextField
                                        margin="normal"
                                        required
                                        fullWidth
                                        id="fullName"
                                        label="Full Name"
                                        name="fullName"
                                        autoComplete="name"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                    />
                                    <TextField
                                        margin="normal"
                                        required
                                        fullWidth
                                        id="email"
                                        label="Email Address"
                                        name="email"
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </>
                            )}
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="username"
                                label={tab === 0 ? "Username / Email" : "Username"}
                                name="username"
                                autoComplete="username"
                                autoFocus={tab === 0}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label="Password"
                                type="password"
                                id="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />

                            {tab === 0 && (
                                <Box sx={{ textAlign: 'right', mt: 1 }}>
                                    <Link
                                        component="button"
                                        type="button"
                                        variant="body2"
                                        onClick={() => setForgotPasswordOpen(true)}
                                        sx={{
                                            cursor: 'pointer',
                                            textDecoration: 'none',
                                            '&:hover': { textDecoration: 'underline' }
                                        }}
                                    >
                                        Forgot Password?
                                    </Link>
                                </Box>
                            )}

                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                sx={{
                                    mt: 3,
                                    mb: 2,
                                    py: 1.5,
                                    backgroundColor: '#f5b942',
                                    color: '#2c3e50',
                                    fontWeight: 600,
                                    '&:hover': {
                                        backgroundColor: '#f0a832',
                                    },
                                }}
                            >
                                {tab === 0 ? 'Sign In' : 'Sign Up'}
                            </Button>

                            {tab === 0 && (
                                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                                    <GoogleLogin
                                        onSuccess={async (credentialResponse) => {
                                            try {
                                                await loginWithGoogle(credentialResponse.credential);
                                                navigate('/');
                                            } catch (err) {
                                                setError('Google Login Failed');
                                            }
                                        }}
                                        onError={() => {
                                            setError('Google Login Failed');
                                        }}
                                    />
                                </Box>
                            )}

                            {tab === 0 && (
                                <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(255,255,255,0.1)', textAlign: 'center' }}>
                                    <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                        <span style={{ fontSize: '1.2rem' }}>🔐</span> Demo Credentials:
                                    </Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                                        <Button 
                                            variant="outlined" 
                                            size="small" 
                                            onClick={() => fillDemoCredentials('admin')}
                                            sx={{ 
                                                textTransform: 'none',
                                                borderColor: 'rgba(255,255,255,0.2)', 
                                                color: 'text.secondary', 
                                                '&:hover': { borderColor: 'primary.main', color: 'primary.main' } 
                                            }}
                                        >
                                            Admin Login
                                        </Button>
                                        <Button 
                                            variant="outlined" 
                                            size="small" 
                                            onClick={() => fillDemoCredentials('member')}
                                            sx={{ 
                                                textTransform: 'none',
                                                borderColor: 'rgba(255,255,255,0.2)', 
                                                color: 'text.secondary', 
                                                '&:hover': { borderColor: 'primary.main', color: 'primary.main' } 
                                            }}
                                        >
                                            Member Login
                                        </Button>
                                    </Box>
                                </Box>
                            )}
                        </Box>
                    </Paper>
                </Box>
            </Box>

            {/* Forgot Password Dialog */}
            <Dialog
                open={forgotPasswordOpen}
                onClose={() => {
                    setForgotPasswordOpen(false);
                    setResetEmail('');
                    setResetMessage('');
                }}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Forgot Password</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 2, mt: 1 }}>
                        Enter your username or email address. We'll send a password reset token to your registered email.
                    </Typography>
                    {resetMessage && (
                        <Alert severity={resetMessage.includes('sent') ? 'success' : 'info'} sx={{ mb: 2 }}>
                            {resetMessage}
                        </Alert>
                    )}
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Username or Email"
                        type="text"
                        fullWidth
                        variant="outlined"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                    />
                    {resetMessage && resetMessage.includes('sent') && (
                        <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                                📧 Check your email inbox for the reset token, then:
                            </Typography>
                            <Button
                                fullWidth
                                variant="outlined"
                                onClick={() => {
                                    setForgotPasswordOpen(false);
                                    setResetPasswordOpen(true);
                                    setResetEmail('');
                                    setResetMessage('');
                                }}
                                sx={{ mt: 1 }}
                            >
                                I Have My Reset Token
                            </Button>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => {
                        setForgotPasswordOpen(false);
                        setResetEmail('');
                        setResetMessage('');
                    }}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleForgotPassword}
                        variant="contained"
                        disabled={!resetEmail}
                        sx={{
                            backgroundColor: '#f5b942',
                            '&:hover': { backgroundColor: '#f0a832' }
                        }}
                    >
                        Request Reset
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Reset Password Dialog */}
            <Dialog
                open={resetPasswordOpen}
                onClose={() => {
                    setResetPasswordOpen(false);
                    setResetToken('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setResetMessage('');
                }}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Reset Password</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 2, mt: 1 }}>
                        Enter your reset token and choose a new password.
                    </Typography>
                    {resetMessage && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {resetMessage}
                        </Alert>
                    )}
                    <TextField
                        margin="dense"
                        label="Reset Token"
                        type="text"
                        fullWidth
                        variant="outlined"
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="New Password"
                        type="password"
                        fullWidth
                        variant="outlined"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Confirm New Password"
                        type="password"
                        fullWidth
                        variant="outlined"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => {
                        setResetPasswordOpen(false);
                        setResetToken('');
                        setNewPassword('');
                        setConfirmPassword('');
                        setResetMessage('');
                    }}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleResetPassword}
                        variant="contained"
                        disabled={!resetToken || !newPassword || !confirmPassword}
                        sx={{
                            backgroundColor: '#f5b942',
                            '&:hover': { backgroundColor: '#f0a832' }
                        }}
                    >
                        Reset Password
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
