import React, { useState, useEffect, useMemo } from 'react';
import {
    Box, Typography, Paper, Grid, IconButton, Button,
    Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, FormControl, InputLabel, Select, MenuItem,
    Tooltip, useTheme
} from '@mui/material';
import {
    format,
    startOfWeek,
    endOfWeek,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    addMonths,
    subMonths,
    isSameMonth,
    isSameDay,
    parseISO,
    getYear
} from 'date-fns';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AddIcon from '@mui/icons-material/Add';
import SyncIcon from '@mui/icons-material/Sync';
import { useAuth } from '../context/AuthContext';
import { getChristianHolidays } from '../utils/christianHolidays';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';

export default function Calendar() {
    const { user } = useAuth();
    const theme = useTheme();
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [openModal, setOpenModal] = useState(false);
    const [newEvent, setNewEvent] = useState({
        title: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        time: '09:00',
        type: 'mass' // mass, meeting, other
    });

    // Mock events - in a real app, these would come from an API
    const [customEvents, setCustomEvents] = useState([
        { id: 1, title: 'Sunday Mass', date: '2023-11-26', time: '08:00 AM', color: '#f5b942' },
        { id: 2, title: 'Choir Practice', date: '2023-11-28', time: '06:00 PM', color: '#4287f5' },
        { id: 3, title: 'Youth Meeting', date: '2023-11-29', time: '05:00 PM', color: '#42f554' },
        { id: 4, title: 'Bible Study', date: '2023-11-30', time: '07:00 PM', color: '#9e42f5' },
        { id: 5, title: 'Charity Drive', date: '2023-12-02', time: '09:00 AM', color: '#f54242' },
    ]);

    const [googleEvents, setGoogleEvents] = useState([]);

    // Calculate holidays for the current displayed year
    const holidays = useMemo(() => {
        const year = getYear(currentMonth);
        // Get holidays for current, prev, and next year to handle edge cases
        return [
            ...getChristianHolidays(year - 1),
            ...getChristianHolidays(year),
            ...getChristianHolidays(year + 1)
        ];
    }, [currentMonth]);

    const allEvents = [...customEvents, ...holidays, ...googleEvents];

    const canAddEvents = user && (user.role === 'priest' || user.role === 'committee');

    const googleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            console.log("Google Login Success:", tokenResponse);
            await fetchGoogleEvents(tokenResponse.access_token);
        },
        scope: 'https://www.googleapis.com/auth/calendar.readonly',
        onError: errorResponse => console.log(errorResponse),
    });

    const fetchGoogleEvents = async (accessToken) => {
        try {
            const response = await axios.get('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                params: {
                    timeMin: new Date(getYear(currentMonth) - 1, 0, 1).toISOString(),
                    timeMax: new Date(getYear(currentMonth) + 1, 11, 31).toISOString(),
                    singleEvents: true,
                    orderBy: 'startTime',
                },
            });

            const events = response.data.items.map(item => ({
                id: item.id,
                title: item.summary,
                date: item.start.dateTime || item.start.date, // Handle all-day events
                time: item.start.dateTime ? format(parseISO(item.start.dateTime), 'hh:mm a') : 'All Day',
                color: '#DB4437', // Google Red
                isGoogleEvent: true
            }));

            setGoogleEvents(events);
        } catch (error) {
            console.error("Failed to fetch Google Calendar events", error);
        }
    };

    const nextMonth = () => {
        setCurrentMonth(addMonths(currentMonth, 1));
    };

    const prevMonth = () => {
        setCurrentMonth(subMonths(currentMonth, 1));
    };

    const onDateClick = (day) => {
        setSelectedDate(day);
        if (canAddEvents) {
            setNewEvent(prev => ({ ...prev, date: format(day, 'yyyy-MM-dd') }));
        }
    };

    const handleAddEventClick = () => {
        setOpenModal(true);
    };

    const handleCloseModal = () => {
        setOpenModal(false);
    };

    const handleSaveEvent = () => {
        const colors = {
            mass: '#f5b942',
            meeting: '#4287f5',
            other: '#9e42f5'
        };

        const event = {
            id: Date.now(),
            title: newEvent.title,
            date: newEvent.date,
            time: newEvent.time,
            color: colors[newEvent.type] || '#7f8c8d'
        };

        setCustomEvents([...customEvents, event]);
        setOpenModal(false);
        setNewEvent({
            title: '',
            date: format(new Date(), 'yyyy-MM-dd'),
            time: '09:00',
            type: 'mass'
        });
    };

    const renderHeader = () => {
        const dateFormat = "MMMM yyyy";

        return (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
                        {format(currentMonth, dateFormat)}
                    </Typography>
                    {canAddEvents && (
                        <>
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={handleAddEventClick}
                                sx={{
                                    bgcolor: 'primary.main',
                                    '&:hover': { bgcolor: 'primary.dark' },
                                    textTransform: 'none'
                                }}
                            >
                                Add Event
                            </Button>
                            <Tooltip title="Sync with your Google Calendar (including Liturgical Calendar)">
                                <Button
                                    variant="outlined"
                                    startIcon={<SyncIcon />}
                                    onClick={() => googleLogin()}
                                    sx={{
                                        color: '#DB4437',
                                        borderColor: '#DB4437',
                                        '&:hover': { borderColor: '#c53929', bgcolor: '#DB443710' },
                                        textTransform: 'none'
                                    }}
                                >
                                    Sync Google Calendar
                                </Button>
                            </Tooltip>
                        </>
                    )}
                </Box>
                <Box>
                    <IconButton onClick={prevMonth} sx={{ mr: 1 }}>
                        <ArrowBackIosNewIcon />
                    </IconButton>
                    <IconButton onClick={nextMonth}>
                        <ArrowForwardIosIcon />
                    </IconButton>
                </Box>
            </Box>
        );
    };

    const renderDays = () => {
        const days = [];
        const dateFormat = "EEE";
        const startDate = startOfWeek(currentMonth);

        for (let i = 0; i < 7; i++) {
            days.push(
                <Grid item xs={12 / 7} key={i} sx={{ textAlign: 'center', py: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
                        {format(new Date(startDate.setDate(startDate.getDate() + i)), dateFormat)}
                    </Typography>
                </Grid>
            );
        }

        return <Grid container>{days}</Grid>;
    };

    const renderCells = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const dateFormat = "d";
        const rows = [];
        let days = [];
        let day = startDate;
        let formattedDate = "";

        const daysInMonth = eachDayOfInterval({
            start: startDate,
            end: endDate
        });

        daysInMonth.forEach((dayItem, index) => {
            formattedDate = format(dayItem, dateFormat);
            const cloneDay = dayItem;

            // Find events for this day
            const dayEvents = allEvents.filter(event => {
                const eventDate = typeof event.date === 'string' ? parseISO(event.date) : event.date;
                return isSameDay(eventDate, dayItem);
            });

            const isCurrentMonth = isSameMonth(dayItem, monthStart);
            const isToday = isSameDay(dayItem, new Date());

            days.push(
                <Grid item xs={12 / 7} key={dayItem.toString()} sx={{ height: '120px', border: 1, borderColor: 'divider', position: 'relative' }}>
                    <Paper
                        elevation={0}
                        sx={{
                            height: '100%',
                            p: 1,
                            bgcolor: !isCurrentMonth
                                ? (theme.palette.mode === 'dark' ? 'action.hover' : '#f9f9f9')
                                : 'background.paper',
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'action.hover' },
                            display: 'flex',
                            flexDirection: 'column'
                        }}
                        onClick={() => onDateClick(cloneDay)}
                    >
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: isToday ? 'bold' : 'normal',
                                color: !isCurrentMonth
                                    ? 'text.disabled'
                                    : (isToday ? 'primary.main' : 'text.primary'),
                                mb: 1
                            }}
                        >
                            {formattedDate}
                        </Typography>

                        <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
                            {dayEvents.map((event, idx) => (
                                <Box
                                    key={`${event.id}-${idx}`}
                                    sx={{
                                        bgcolor: event.color + '20',
                                        borderLeft: `3px solid ${event.color}`,
                                        p: 0.5,
                                        mb: 0.5,
                                        borderRadius: '2px',
                                        fontSize: '0.7rem'
                                    }}
                                >
                                    <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', lineHeight: 1, color: 'text.primary' }}>
                                        {event.title}
                                    </Typography>
                                    <Typography variant="caption" sx={{ fontSize: '0.6rem', color: 'text.secondary' }}>
                                        {event.time}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Paper>
                </Grid>
            );
        });

        return <Grid container>{days}</Grid>;
    };

    return (
        <Box sx={{ p: 3 }}>
            {renderHeader()}
            <Paper elevation={3} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                <Box sx={{ bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider' }}>
                    {renderDays()}
                </Box>
                {renderCells()}
            </Paper>

            <Dialog open={openModal} onClose={handleCloseModal}>
                <DialogTitle>Add New Event</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Event Title"
                        fullWidth
                        variant="outlined"
                        value={newEvent.title}
                        onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                        sx={{ mb: 2, mt: 1 }}
                    />
                    <TextField
                        margin="dense"
                        label="Date"
                        type="date"
                        fullWidth
                        variant="outlined"
                        InputLabelProps={{ shrink: true }}
                        value={newEvent.date}
                        onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Time"
                        type="time"
                        fullWidth
                        variant="outlined"
                        InputLabelProps={{ shrink: true }}
                        value={newEvent.time}
                        onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <FormControl fullWidth>
                        <InputLabel>Type</InputLabel>
                        <Select
                            value={newEvent.type}
                            label="Type"
                            onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                        >
                            <MenuItem value="mass">Mass</MenuItem>
                            <MenuItem value="meeting">Meeting</MenuItem>
                            <MenuItem value="other">Other</MenuItem>
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseModal}>Cancel</Button>
                    <Button onClick={handleSaveEvent} variant="contained" disabled={!newEvent.title}>
                        Add Event
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
