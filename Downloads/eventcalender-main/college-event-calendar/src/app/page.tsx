import Link from 'next/link';

export default function Home() {
  return (
    <div className="container" style={{ paddingTop: '80px', textAlign: 'center' }}>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', lineHeight: '1.1' }}>
          Discover Campus <br />
          <span style={{ color: 'var(--primary)' }}>Events & Activities</span>
        </h1>
        <p className="text-muted" style={{ fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
          The all-in-one platform for students and organizers. Stay updated, register for events, and never miss out on the fun!
        </p>

        <div className="flex justify-center" style={{ gap: '15px' }}>
          <Link href="/signup" className="btn btn-primary" style={{ padding: '10px 24px', fontSize: '1rem' }}>
            Get Started
          </Link>
          <Link href="/login" className="btn btn-outline" style={{ padding: '10px 24px', fontSize: '1rem' }}>
            Login
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-3" style={{ marginTop: '80px', gap: '30px' }}>
        <div className="card glass">
          <h3 style={{ color: 'var(--primary)' }}>Real-time Calendar</h3>
          <p className="text-muted">Interactive monthly calendar to view all upcoming events at a glance.</p>
        </div>
        <div className="card glass">
          <h3 style={{ color: 'var(--primary)' }}>Instant Registration</h3>
          <p className="text-muted">One-click registration for students with email confirmation.</p>
        </div>
        <div className="card glass">
          <h3 style={{ color: 'var(--primary)' }}>Organizer Tools</h3>
          <p className="text-muted">Powerful dashboard for organizers to manage events and attendees.</p>
        </div>
      </div>
    </div>
  );
}
