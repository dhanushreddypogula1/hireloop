import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Logo = () => (
  <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
    <div style={{ width: 32, height: 32, background: '#1A1A1A', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>⬡</div>
    <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px', color: '#1A1A1A' }}>Hireloop</span>
  </Link>
);

export default function Navbar() {
  const { user, logout, isEmployer } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const navStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
    height: 64, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)',
    borderBottom: '1.5px solid #E8E6E1',
    display: 'flex', alignItems: 'center', padding: '0 24px',
    justifyContent: 'space-between',
  };

  const linkStyle = (active) => ({
    fontSize: 14, fontWeight: 500, color: active ? '#1A1A1A' : '#666',
    padding: '6px 12px', borderRadius: 8, transition: 'all 0.15s',
    background: active ? '#F7F6F3' : 'transparent',
    textDecoration: 'none',
  });

  return (
    <nav style={navStyle}>
      <Logo />

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <NavLink to="/jobs"     style={({ isActive }) => linkStyle(isActive)}>Find Jobs</NavLink>
        {user && !isEmployer && (
          <>
            <NavLink to="/applications" style={({ isActive }) => linkStyle(isActive)}>My Applications</NavLink>
            <NavLink to="/ai-match"     style={({ isActive }) => linkStyle(isActive)}>🤖 AI Match</NavLink>
          </>
        )}
        {isEmployer && (
          <>
            <NavLink to="/employer/dashboard" style={({ isActive }) => linkStyle(isActive)}>Dashboard</NavLink>
            <NavLink to="/employer/post-job"  style={({ isActive }) => linkStyle(isActive)}>Post a Job</NavLink>
          </>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {user ? (
          <>
            <Link to="/chatbot" title="AI Career Assistant" style={{ fontSize: 20, textDecoration: 'none' }}>💬</Link>
            <div style={{ position: 'relative' }}>
              <div onClick={() => setMenuOpen(!menuOpen)}
                style={{ width: 36, height: 36, borderRadius: '50%', background: '#635BFF', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white', fontWeight: 700, fontSize: 14 }}>
                {user.avatar
                  ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  : user.name?.charAt(0).toUpperCase()}
              </div>
              {menuOpen && (
                <div style={{ position: 'absolute', right: 0, top: 44, width: 200, background: 'white', border: '1.5px solid #E8E6E1', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.12)', padding: '8px 0', zIndex: 200 }}>
                  <div style={{ padding: '10px 16px', borderBottom: '1px solid #F0EEE9' }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{user.name}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>{user.role}</div>
                  </div>
                  {[
                    { label: '👤 Profile', to: '/profile' },
                    { label: '📋 Applications', to: '/applications', hide: isEmployer },
                    { label: '🏢 Dashboard', to: '/employer/dashboard', hide: !isEmployer },
                  ].filter(i => !i.hide).map(item => (
                    <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)}
                      style={{ display: 'block', padding: '10px 16px', fontSize: 14, color: '#333', transition: 'background 0.1s' }}
                      onMouseEnter={e => e.target.style.background = '#F7F6F3'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}>
                      {item.label}
                    </Link>
                  ))}
                  <div style={{ borderTop: '1px solid #F0EEE9', marginTop: 4 }}>
                    <button onClick={() => { logout(); setMenuOpen(false); navigate('/'); }}
                      style={{ width: '100%', textAlign: 'left', padding: '10px 16px', fontSize: 14, color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer' }}>
                      🚪 Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline btn-sm">Log in</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
