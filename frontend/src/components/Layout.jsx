import React from 'react';
import { Box, AppBar, Toolbar, Typography, Drawer, List, ListItem, ListItemIcon, ListItemText, IconButton, Chip, Divider, Paper, useTheme } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import NewspaperIcon from '@mui/icons-material/Newspaper';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ApartmentIcon from '@mui/icons-material/Apartment';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PeopleIcon from '@mui/icons-material/People';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import ChurchIcon from '@mui/icons-material/Church';

const drawerWidth = 280;

export default function Layout({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const theme = useTheme();

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
        { text: 'Church News', icon: <NewspaperIcon />, path: '/announcements' },
        { text: 'Sponsorship', icon: <CardGiftcardIcon />, path: '/sponsorship' },
        { text: 'Fee Tracking', icon: <CreditCardIcon />, path: '/fees' },
        { text: 'Event Calendar', icon: <CalendarMonthIcon />, path: '/calendar' },
        { text: 'Facility Booking', icon: <ApartmentIcon />, path: '/bookings' },
        ...(['priest', 'committee'].includes(user?.role) ? [{ text: 'Meetings', icon: <ListAltIcon />, path: '/meetings' }] : []),
        { text: 'Prayer Requests', icon: <VolunteerActivismIcon />, path: '/prayers' },
        { text: 'Church Members', icon: <PeopleIcon />, path: '/members' },
        { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
    ];

    const drawer = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', borderRight: 1, borderColor: 'divider' }}>
            {/* Header */}
            <Box sx={{ p: 3, pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ChurchIcon sx={{ color: '#ffd700', fontSize: 32 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main', lineHeight: 1.2 }}>
                        Fathima Matha Connect
                    </Typography>
                </Box>
                <Chip
                    label={user?.role === 'priest' ? 'Admin' : user?.role === 'committee' ? 'Committee' : 'Family Member'}
                    size="small"
                    sx={{ mt: 1, bgcolor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : '#f5f5f5', color: 'text.secondary', fontWeight: 500 }}
                />
            </Box>

            {/* User Profile Card */}
            <Box sx={{ px: 3, mb: 3 }}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'divider', bgcolor: 'background.paper' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Welcome
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.2 }}>
                        {user?.full_name || user?.username || 'User'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'primary.light', fontSize: '0.85rem' }}>
                        {user?.email || 'user@email.com'}
                    </Typography>
                </Paper>
            </Box>

            {/* Navigation */}
            <List sx={{ flex: 1, px: 2 }}>
                {menuItems.map((item) => (
                    <ListItem
                        button
                        key={item.text}
                        onClick={() => navigate(item.path)}
                        sx={{
                            borderRadius: 1,
                            mb: 0.5,
                            bgcolor: location.pathname === item.path ? 'primary.main' : 'transparent',
                            color: location.pathname === item.path ? 'primary.contrastText' : 'text.secondary',
                            '&:hover': {
                                bgcolor: location.pathname === item.path ? 'primary.dark' : 'action.hover',
                            },
                        }}
                    >
                        <ListItemIcon sx={{
                            color: location.pathname === item.path ? 'inherit' : 'text.secondary',
                            minWidth: 40
                        }}>
                            {item.icon}
                        </ListItemIcon>
                        <ListItemText
                            primary={item.text}
                            primaryTypographyProps={{
                                fontSize: '0.95rem',
                                fontWeight: location.pathname === item.path ? 600 : 500
                            }}
                        />
                    </ListItem>
                ))}
            </List>

            {/* Logout */}
            <Box sx={{ p: 2 }}>
                <Divider sx={{ mb: 2 }} />
                <ListItem
                    button
                    onClick={logout}
                    sx={{
                        borderRadius: 1,
                        color: 'text.secondary',
                        '&:hover': { bgcolor: 'action.hover' }
                    }}
                >
                    <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                        <LogoutIcon />
                    </ListItemIcon>
                    <ListItemText primary="Logout" />
                </ListItem>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex' }}>
            <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    boxShadow: 'none',
                    borderBottom: 1,
                    borderColor: 'divider'
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>
            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' }
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': {
                            boxSizing: 'border-box',
                            width: drawerWidth,
                            borderRight: 1,
                            borderColor: 'divider'
                        }
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>
            <Box component="main" sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` }, bgcolor: 'background.default', minHeight: '100vh' }}>
                <Toolbar />
                {children}
            </Box>
        </Box>
    );
}
