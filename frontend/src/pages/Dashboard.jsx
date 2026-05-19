import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Typography, Grid, Paper, Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import NewspaperIcon from '@mui/icons-material/Newspaper';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ApartmentIcon from '@mui/icons-material/Apartment';
import ListAltIcon from '@mui/icons-material/ListAlt';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';

export default function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const features = [
        {
            title: 'Certificate Access',
            description: 'View and manage Baptism and Birth Certificates.',
            icon: <WorkspacePremiumIcon sx={{ fontSize: 40, color: '#ffc107' }} />,
            link: '/certificates',
            linkText: 'Go to Certificate'
        },
        {
            title: 'Church News',
            description: 'Latest announcements and updates from the church.',
            icon: <NewspaperIcon sx={{ fontSize: 40, color: '#ffc107' }} />,
            link: '/announcements',
            linkText: 'Go to Church'
        },
        {
            title: 'Sponsorship Platform',
            description: 'Request and manage sponsorships within the community.',
            icon: <CardGiftcardIcon sx={{ fontSize: 40, color: '#ffc107' }} />,
            link: '/sponsorship',
            linkText: 'Go to Sponsorship'
        },
        {
            title: 'Fee Tracking',
            description: 'Track monthly maintenance fee payments.',
            icon: <CreditCardIcon sx={{ fontSize: 40, color: '#ffc107' }} />,
            link: '/fees',
            linkText: 'Go to Fee'
        },
        {
            title: 'Event Calendar',
            description: 'Shared calendar for all church events.',
            icon: <CalendarMonthIcon sx={{ fontSize: 40, color: '#ffc107' }} />,
            link: '/calendar',
            linkText: 'Go to Event'
        },
        {
            title: 'Facility Booking',
            description: 'Book church buildings and manage availability.',
            icon: <ApartmentIcon sx={{ fontSize: 40, color: '#ffc107' }} />,
            link: '/bookings',
            linkText: 'Go to Facility'
        },
        {
            title: 'Meetings',
            description: 'Schedule and view church committee or group meetings.',
            icon: <ListAltIcon sx={{ fontSize: 40, color: '#ffc107' }} />,
            link: '/meetings',
            linkText: 'Go to Meetings'
        },
        {
            title: 'Prayer Requests',
            description: 'Submit and view prayer intentions from the community.',
            icon: <VolunteerActivismIcon sx={{ fontSize: 40, color: '#ffc107' }} />,
            link: '/prayers',
            linkText: 'Go to Prayer'
        }
    ];

    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#3f51b5', mb: 1 }}>
                    Welcome to Fathima Matha Connect
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {features.map((feature, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: 2,
                                height: '100%',
                                border: '1px solid #e0e0e0',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                transition: 'transform 0.2s, box-shadow 0.2s',
                                '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                    borderColor: 'transparent'
                                }
                            }}
                        >
                            <Box sx={{ mb: 2 }}>
                                {feature.icon}
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e', mb: 1 }}>
                                {feature.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, flex: 1, lineHeight: 1.6 }}>
                                {feature.description}
                            </Typography>
                            <Button
                                onClick={() => navigate(feature.link)}
                                endIcon={<ArrowForwardIcon />}
                                sx={{
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    color: '#3f51b5',
                                    p: 0,
                                    '&:hover': {
                                        bgcolor: 'transparent',
                                        textDecoration: 'underline'
                                    }
                                }}
                            >
                                {feature.linkText}
                            </Button>
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}
