import { Link } from 'react-router-dom';

const TYPE_COLORS = {
  'Full-time':  { bg: '#EEF2FF', text: '#4338CA' },
  'Remote':     { bg: '#F0FDF4', text: '#15803D' },
  'Internship': { bg: '#FFF7ED', text: '#C2410C' },
  'Part-time':  { bg: '#FDF4FF', text: '#7C3AED' },
  'Contract':   { bg: '#F7F7F7', text: '#374151' },
};

const LOGO_COLORS = ['#635BFF','#22C55E','#F59E0B','#EF4444','#3B82F6','#8B5CF6','#EC4899','#14B8A6'];
const logoColor = (name = '') => LOGO_COLORS[name.charCodeAt(0) % LOGO_COLORS.length];

export default function JobCard({ job, onSave, isSaved, showMatchScore }) {
  const tc = TYPE_COLORS[job.jobType] || TYPE_COLORS['Full-time'];
  const salary = job.salaryMin
    ? `$${Math.round(job.salaryMin/1000)}k–$${Math.round(job.salaryMax/1000)}k`
    : 'Not disclosed';

  return (
    <div className="card" style={{ transition: 'all 0.2s', cursor: 'pointer' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.1)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          {/* Company Logo */}
          <div style={{ width: 48, height: 48, borderRadius: 12, background: job.companyLogo ? 'transparent' : logoColor(job.company), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
            {job.companyLogo
              ? <img src={job.companyLogo} alt={job.company} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              : <span style={{ color: 'white', fontFamily: "'Fraunces',serif", fontWeight: 800, fontSize: 20 }}>{job.company?.charAt(0)}</span>}
          </div>
          <div>
            <Link to={`/jobs/${job._id}`} style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.3px', color: '#1A1A1A' }}
              onMouseEnter={e => e.target.style.color = '#635BFF'}
              onMouseLeave={e => e.target.style.color = '#1A1A1A'}>
              {job.title}
            </Link>
            <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>{job.company} · {job.location}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {showMatchScore && job.aiScore && (
            <div style={{ background: '#F0FDF4', color: '#15803D', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
              {job.aiScore}% match
            </div>
          )}
          {onSave && (
            <button onClick={(e) => { e.preventDefault(); onSave(job._id); }}
              style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: isSaved ? '#F59E0B' : '#D1D5DB', transition: 'color 0.15s' }}
              title={isSaved ? 'Unsave' : 'Save job'}>
              {isSaved ? '★' : '☆'}
            </button>
          )}
        </div>
      </div>

      {/* Tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
        <span style={{ background: tc.bg, color: tc.text, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{job.jobType}</span>
        {(job.skills || []).slice(0, 3).map(s => (
          <span key={s} style={{ background: '#F7F6F3', color: '#555', padding: '3px 10px', borderRadius: 20, fontSize: 12 }}>{s}</span>
        ))}
        {job.experience && job.experience !== 'Any' && (
          <span style={{ background: '#F7F6F3', color: '#555', padding: '3px 10px', borderRadius: 20, fontSize: 12 }}>{job.experience}</span>
        )}
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>{salary}</span>
        <div style={{ fontSize: 12, color: '#999', display: 'flex', gap: 12 }}>
          <span>👥 {job.applicantsCount || 0} applicants</span>
          <span>{job.postedAgo || 'Recently'}</span>
        </div>
      </div>

      {/* AI Reason */}
      {showMatchScore && job.aiReason && (
        <div style={{ marginTop: 12, padding: '8px 12px', background: '#F5F3FF', borderRadius: 8, fontSize: 12, color: '#7C3AED', borderLeft: '3px solid #635BFF' }}>
          🤖 {job.aiReason}
        </div>
      )}
    </div>
  );
}
