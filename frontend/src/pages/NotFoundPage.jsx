import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div>
        <div style={{ fontFamily: "'Fraunces',serif", fontSize: 120, fontWeight: 800, color: '#E8E6E1', lineHeight: 1 }}>404</div>
        <h2 style={{ fontSize: 28, marginBottom: 12 }}>Page not found</h2>
        <p style={{ color: '#666', marginBottom: 28 }}>The page you're looking for doesn't exist.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link to="/"     className="btn btn-primary">Go Home</Link>
          <Link to="/jobs" className="btn btn-outline">Browse Jobs</Link>
        </div>
      </div>
    </div>
  );
}
