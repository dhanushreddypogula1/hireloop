import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobAPI } from '../services/api';
import JobCard from '../components/common/JobCard';
import { useAuth } from '../context/AuthContext';

const STATS = [
  { label: 'Active Jobs',    value: '48,290+', icon: '💼' },
  { label: 'Companies',      value: '12,400+', icon: '🏢' },
  { label: 'Hired This Month', value: '3,891', icon: '🎉' },
  { label: 'Job Seekers',    value: '290,000+', icon: '👥' },
];

const CATEGORIES = [
  { label: 'Engineering',  icon: '⚙️', q: 'engineer' },
  { label: 'Design',       icon: '🎨', q: 'designer' },
  { label: 'Product',      icon: '📱', q: 'product' },
  { label: 'Data & AI',    icon: '🤖', q: 'data' },
  { label: 'Marketing',    icon: '📣', q: 'marketing' },
  { label: 'Finance',      icon: '💰', q: 'finance' },
  { label: 'Remote',       icon: '🌍', q: 'remote' },
  { label: 'Internship',   icon: '🎓', q: 'internship' },
];

export default function HomePage() {
  const { user, isEmployer } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    jobAPI.search({ limit: 6, sort: '-createdAt' })
      .then(({ data }) => setFeatured(data.jobs))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?q=${search}`);
  };

  return (
    <div className="page">
      {/* HERO */}
      <section style={{ background: 'white', borderBottom: '1.5px solid #E8E6E1', padding: '80px 24px 64px', textAlign: 'center' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 20, padding: '5px 14px', fontSize: 13, fontWeight: 600, color: '#15803D', marginBottom: 24 }}>
            <span style={{ animation: 'pulse 2s infinite' }}>●</span> 48,290 jobs actively hiring
          </div>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 58, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-2px', marginBottom: 16 }}>
            Find work that<br />
            <span style={{ fontStyle: 'italic', color: '#635BFF' }}>actually fits.</span>
          </h1>
          <p style={{ color: '#666', fontSize: 18, marginBottom: 36, lineHeight: 1.6 }}>
            Search thousands of jobs from top companies. No noise, just the right match.
          </p>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, maxWidth: 580, margin: '0 auto' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, background: '#F7F6F3', borderRadius: 12, padding: '0 18px', border: '1.5px solid #E8E6E1' }}>
              <span>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Role, skill, or company..."
                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 15, width: '100%', padding: '14px 0' }} />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ borderRadius: 12 }}>Search</button>
          </form>

          <div style={{ marginTop: 20, fontSize: 13, color: '#999' }}>
            Popular: <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              {['React', 'Node.js', 'Python', 'Design', 'Remote'].map(t => (
                <Link key={t} to={`/jobs?q=${t}`} style={{ color: '#635BFF', fontWeight: 600, textDecoration: 'none' }}>{t}</Link>
              ))}
            </span>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: '#1A1A1A', padding: '24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {STATS.map(s => (
            <div key={s.label} style={{ textAlign: 'center', padding: '8px 0' }}>
              <div style={{ fontSize: 24, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 26, fontWeight: 700, color: 'white', letterSpacing: '-1px' }}>{s.value}</div>
              <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section style={{ padding: '56px 24px', background: '#F7F6F3' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: 30, marginBottom: 32 }}>Browse by Category</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {CATEGORIES.map(cat => (
              <Link key={cat.label} to={`/jobs?q=${cat.q}`}
                style={{ background: 'white', border: '1.5px solid #E8E6E1', borderRadius: 12, padding: '20px 16px', textAlign: 'center', textDecoration: 'none', color: '#1A1A1A', transition: 'all 0.15s', display: 'block' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#635BFF'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(99,91,255,0.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#E8E6E1'; e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{cat.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{cat.label}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED JOBS */}
      {featured.length > 0 && (
        <section style={{ padding: '56px 24px', background: 'white' }}>
          <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <h2 style={{ fontSize: 30 }}>Latest Opportunities</h2>
              <Link to="/jobs" style={{ color: '#635BFF', fontWeight: 600, fontSize: 14 }}>View all jobs →</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              {featured.map(job => <JobCard key={job._id} job={job} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section style={{ padding: '64px 24px', background: '#1A1A1A', textAlign: 'center' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          {isEmployer ? (
            <>
              <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 36, color: 'white', marginBottom: 12 }}>Ready to hire top talent?</h2>
              <p style={{ color: '#888', marginBottom: 28, fontSize: 16 }}>Post your job and reach thousands of qualified candidates.</p>
              <Link to="/employer/post-job" className="btn btn-accent btn-lg">Post a Job →</Link>
            </>
          ) : (
            <>
              <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 36, color: 'white', marginBottom: 12 }}>Ready to find your dream job?</h2>
              <p style={{ color: '#888', marginBottom: 28, fontSize: 16 }}>Join 290,000+ professionals who found their next role on Hireloop.</p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <Link to={user ? '/ai-match' : '/register'} className="btn btn-accent btn-lg">
                  {user ? '🤖 Try AI Matching' : 'Get Started Free'}
                </Link>
                <Link to="/jobs" className="btn btn-outline btn-lg" style={{ color: 'white', borderColor: '#555' }}>Browse Jobs</Link>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
