'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { format, parseISO } from 'date-fns';

export default function OrganizerDashboard() {
    const { user, token, isLoading } = useAuth();
    const router = useRouter();
    const [events, setEvents] = useState<any[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [attendees, setAttendees] = useState<{ [key: string]: any[] }>({});
    const [viewingAttendees, setViewingAttendees] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        title: '', description: '', date: '', venue: '', category: 'Tech', posterUrl: '', limit: '0'
    });

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
        if (!isLoading && user && user.role !== 'ORGANIZER') router.push('/student/dashboard');
    }, [user, isLoading, router]);

    useEffect(() => {
        if (token && user) {
            fetchEvents();
        }
    }, [token, user]);

    const fetchEvents = async () => {
        const res = await fetch('/api/events'); // Fetches all. We filter.
        const data = await res.json();
        if (Array.isArray(data)) {
            setEvents(data.filter((e: any) => e.organizerId === user?.id));
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;
        try {
            const res = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setShowForm(false);
                setFormData({ title: '', description: '', date: '', venue: '', category: 'Tech', posterUrl: '', limit: '0' });
                fetchEvents();
            } else {
                alert('Error creating event');
            }
        } catch (err) { alert(err); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            const res = await fetch(`/api/events/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) fetchEvents();
        } catch (err) { alert(err); }
    };

    const fetchAttendees = async (id: string) => {
        if (viewingAttendees === id) {
            setViewingAttendees(null);
            return;
        }
        try {
            const res = await fetch(`/api/events/${id}/attendees`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setAttendees({ ...attendees, [id]: data });
            setViewingAttendees(id);
        } catch (err) { alert(err); }
    };

    if (isLoading) return <div className="container text-center" style={{ paddingTop: '80px' }}>Loading...</div>;

    return (
        <div className="container" style={{ paddingTop: '40px' }}>
            <div className="flex justify-between items-center mb-4">
                <h1>Organizer Dashboard</h1>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '+ Create Event'}
                </button>
            </div>

            {showForm && (
                <div className="card glass mb-4 animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto 40px' }}>
                    <h3>New Event</h3>
                    <form onSubmit={handleCreate}>
                        <div className="mb-4">
                            <label>Title</label>
                            <input className="input" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                        </div>
                        <div className="mb-4">
                            <label>Date & Time</label>
                            <input type="datetime-local" className="input" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
                        </div>
                        <div className="flex" style={{ gap: '10px' }}>
                            <div className="mb-4" style={{ flex: 1 }}>
                                <label>Venue</label>
                                <input className="input" value={formData.venue} onChange={e => setFormData({ ...formData, venue: e.target.value })} required />
                            </div>
                            <div className="mb-4" style={{ flex: 1 }}>
                                <label>Category</label>
                                <select className="input" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                    <option>Tech</option>
                                    <option>Cultural</option>
                                    <option>Sports</option>
                                </select>
                            </div>
                        </div>
                        <div className="mb-4">
                            <label>Description</label>
                            <textarea className="input" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                        </div>
                        <div className="mb-4">
                            <label>Registration Limit (0 for unlimited)</label>
                            <input type="number" className="input" value={formData.limit} onChange={e => setFormData({ ...formData, limit: e.target.value })} />
                        </div>
                        <div className="mb-4">
                            <label>Poster URL (Optional)</label>
                            <input className="input" value={formData.posterUrl} onChange={e => setFormData({ ...formData, posterUrl: e.target.value })} />
                        </div>
                        <button className="btn btn-primary">Publish Event</button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-3">
                {events.map(event => (
                    <div key={event.id} className="card glass">
                        <h3>{event.title}</h3>
                        <p className="text-muted">{format(parseISO(event.date), 'PPpp')}</p>
                        <p>{event.venue}</p>
                        <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '8px' }}>Limit: {event.limit === 0 ? 'Unlimited' : event.limit}</p>

                        <div className="flex justify-between mt-4">
                            <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.9rem' }} onClick={() => fetchAttendees(event.id)}>
                                {viewingAttendees === event.id ? 'Hide Attendees' : 'View Attendees'}
                            </button>
                            <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.9rem', borderColor: 'red', color: 'red' }} onClick={() => handleDelete(event.id)}>Delete</button>
                        </div>

                        {viewingAttendees === event.id && attendees[event.id] && (
                            <div style={{ marginTop: '16px', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px' }}>
                                <h5>Registered Students ({attendees[event.id].length})</h5>
                                <ul style={{ listStyle: 'none', marginTop: '8px', fontSize: '0.9rem' }}>
                                    {attendees[event.id].map((reg: any) => (
                                        <li key={reg.id} style={{ borderBottom: '1px solid #333', padding: '4px 0' }}>
                                            {reg.user.name} <span className="text-muted">({reg.user.email})</span>
                                        </li>
                                    ))}
                                    {attendees[event.id].length === 0 && <li>No registrations yet.</li>}
                                </ul>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
