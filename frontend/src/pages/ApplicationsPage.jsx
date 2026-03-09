import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationAPI } from '../services/api';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  'Applied':              { bg: '#EFF6FF', color: '#1D4ED8', icon: '📨' },
  'Under Review':         { bg: '#FFF7ED', color: '#C2410C', icon: '👀' },
  'Shortlisted':          { bg: '#F0FDF4', color: '#15803D', icon: '⭐' },
  'Interview Scheduled':  { bg: '#EEF2FF', color: '#4338CA', icon: '📅' },
  'Offered':              { bg: '#ECFDF5', color: '#059669', icon: '🎉' },
  'Rejected':             { bg: '#FEF2F2', color: '#DC2626', icon: '❌' },
  'Withdrawn':            { bg: '#F9FAFB', color: '#6B7280', icon: '↩️' },
};

export default function ApplicationsPage() {
  const [apps, setApps]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    applicationAPI.getMyApps()
      .then(({ data }) => setApps(data.applications))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false));
  }, []);

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await applicationAPI.withdraw(id);
      setApps(p => p.map(a => a._id === id ? { ...a, status: 'Withdrawn' } : a));
      toast.success('Application withdrawn');
    } catch { toast.error('Failed'); }
  };

  const statuses = ['All', ...Object.keys(STATUS_CONFIG)];
  const filtered = filter === 'All' ? apps : apps.filter(a => a.status === filter);

  // Stats
  const stats = Object.entries(STATUS_CONFIG).map(([status, cfg]) => ({
    status, count: apps.filter(a => a.status === status).length, ...cfg,
  })).filter(s => s.count > 0);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-content" style={{ maxWidth: 900 }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 28, marginBottom: 6 }}>My Applications</h1>
          <p style={{ color: '#666', fontSize: 14 }}>{apps.length} total applications</p>
        </div>

        {/* Stats */}
        {stats.length > 0 && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
            {stats.map(s => (
              <div key={s.status} style={{ background: s.bg, color: s.color, padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                onClick={() => setFilter(s.status)}>
                {s.icon} {s.status}: {s.count}
              </div>
            ))}
          </div>
        )}

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
          {statuses.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{ padding: '6px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', background: filter === s ? '#1A1A1A' : '#F0EEE9', color: filter === s ? 'white' : '#555', transition: 'all 0.15s' }}>
              {s}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <h3 style={{ marginBottom: 8 }}>No applications yet</h3>
            <p style={{ color: '#666', marginBottom: 20 }}>Start applying to your dream jobs!</p>
            <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map(app => {
              const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG['Applied'];
              const job = app.job;
              return (
                <div key={app._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <div style={{ width: 48, height: 48, borderRadius: 12, background: '#635BFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 20, fontFamily: "'Fraunces',serif" }}>
                        {job?.company?.charAt(0) || '?'}
                      </div>
                      <div>
                        <Link to={`/jobs/${job?._id}`} style={{ fontWeight: 700, fontSize: 15, color: '#1A1A1A' }}
                          onMouseEnter={e => e.target.style.color = '#635BFF'}
                          onMouseLeave={e => e.target.style.color = '#1A1A1A'}>
                          {job?.title || 'Unknown Job'}
                        </Link>
                        <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>
                          {job?.company} · {job?.location}
                        </div>
                        <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                          Applied {new Date(app.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ background: cfg.bg, color: cfg.color, padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                        {cfg.icon} {app.status}
                      </span>
                      {app.status === 'Applied' && (
                        <button onClick={() => withdraw(app._id)} className="btn btn-ghost btn-sm" style={{ color: '#EF4444' }}>
                          Withdraw
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Status History */}
                  {app.statusHistory?.length > 1 && (
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #F0EEE9' }}>
                      <p style={{ fontSize: 12, color: '#999', marginBottom: 8 }}>Status History</p>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {app.statusHistory.map((h, i) => (
                          <span key={i} style={{ fontSize: 11, color: '#888', background: '#F7F6F3', padding: '2px 8px', borderRadius: 12 }}>
                            {h.status} · {new Date(h.changedAt).toLocaleDateString()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Interview details */}
                  {app.interview?.scheduledAt && (
                    <div style={{ marginTop: 12, background: '#EEF2FF', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
                      📅 <strong>Interview:</strong> {new Date(app.interview.scheduledAt).toLocaleString()} — {app.interview.type}
                      {app.interview.link && <> · <a href={app.interview.link} style={{ color: '#635BFF' }}>Join →</a></>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
