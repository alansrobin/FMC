import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config';
import {
    Container, Typography, Paper, Card, CardContent, CardHeader,
    Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Chip, Box, Link
} from '@mui/material';
import VideoCallIcon from '@mui/icons-material/VideoCall';

export default function Meetings() {
    const [meetings, setMeetings] = useState([]);
    const [open, setOpen] = useState(false);
    const [newMeeting, setNewMeeting] = useState({ title: '', date: '', time: '', agenda: '', meet_link: '' });
    const { user } = useAuth();

    useEffect(() => {
        fetchMeetings();
    }, []);

    const fetchMeetings = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/meetings/`);
            setMeetings(res.data);
        } catch (error) {
            console.error("Failed to fetch meetings", error);
        }
    };

    const handleCreate = async () => {
        try {
            await axios.post(`${API_BASE_URL}/api/meetings/`, newMeeting);
            setOpen(false);
            setNewMeeting({ title: '', date: '', time: '', agenda: '', meet_link: '' });
            fetchMeetings();
        } catch (error) {
            console.error("Failed to create meeting", error);
        }
    };

    const createGoogleMeet = () => {
        window.open('https://meet.google.com/new', '_blank');
    };

    if (!['priest', 'committee'].includes(user?.role)) {
        return (
            <Container sx={{ mt: 4, textAlign: 'center' }}>
                <Typography variant="h5" color="error">
                    Access Denied
                </Typography>
                <Typography variant="body1">
                    You do not have permission to view this page.
                </Typography>
            </Container>
        );
    }

    return (
        <Container>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Leadership Meetings
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<VideoCallIcon />}
                    onClick={() => setOpen(true)}
                >
                    Schedule Meeting
                </Button>
            </Box>

            {meetings.map((meeting) => (
                <Card key={meeting._id} sx={{ mb: 2 }}>
                    <CardHeader
                        title={meeting.title}
                        subheader={`${meeting.date} at ${meeting.time}`}
                        action={<Chip label="Leaders Only" color="primary" variant="outlined" />}
                    />
                    <CardContent>
                        <Typography variant="body1" paragraph>
                            <strong>Agenda:</strong> {meeting.agenda}
                        </Typography>

                        {meeting.meet_link && (
                            <Button
                                variant="outlined"
                                color="primary"
                                startIcon={<VideoCallIcon />}
                                href={meeting.meet_link}
                                target="_blank"
                                sx={{ mt: 1, mr: 2 }}
                            >
                                Join Google Meet
                            </Button>
                        )}

                        <Typography variant="caption" display="block" sx={{ mt: 2, color: 'text.secondary' }}>
                            Created by: {meeting.created_by}
                        </Typography>
                    </CardContent>
                </Card>
            ))}

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Schedule Meeting</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Title"
                        fullWidth
                        value={newMeeting.title}
                        onChange={(e) => setNewMeeting({ ...newMeeting, title: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Date (YYYY-MM-DD)"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={newMeeting.date}
                        onChange={(e) => setNewMeeting({ ...newMeeting, date: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Time"
                        type="time"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={newMeeting.time}
                        onChange={(e) => setNewMeeting({ ...newMeeting, time: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Agenda"
                        fullWidth
                        multiline
                        rows={3}
                        value={newMeeting.agenda}
                        onChange={(e) => setNewMeeting({ ...newMeeting, agenda: e.target.value })}
                    />

                    <Box sx={{ mt: 2, p: 2, border: '1px dashed grey', borderRadius: 1 }}>
                        <Typography variant="subtitle2" gutterBottom>
                            Google Meet Integration
                        </Typography>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={createGoogleMeet}
                            sx={{ mb: 2 }}
                        >
                            Create New Google Meet Link
                        </Button>
                        <TextField
                            margin="dense"
                            label="Paste Google Meet Link Here"
                            fullWidth
                            value={newMeeting.meet_link}
                            onChange={(e) => setNewMeeting({ ...newMeeting, meet_link: e.target.value })}
                            helperText="Click the button above to generate a link, then paste it here."
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreate} variant="contained">Schedule</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
