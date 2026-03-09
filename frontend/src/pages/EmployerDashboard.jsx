import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobAPI, applicationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['Under Review', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected'];
const STATUS_COLORS = {
  'Applied':              '#6B7280',
  'Under Review':         '#C2410C',
  'Shortlisted':          '#15803D',
  'Interview Scheduled':  '#4338CA',
  'Offered':              '#059669',
  'Rejected':             '#DC2626',
};

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [tab, setTab]   = useState('applications');
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedApp, setSelectedApp]   = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [interviewForm, setInterviewForm] = useState({ type: 'Video', scheduledAt: '', link: '', notes: '' });

  useEffect(() => {
    Promise.all([
      jobAPI.getMyJobs(),
      applicationAPI.getEmployerApps({}),
    ]).then(([jobsRes, appsRes]) => {
      setJobs(jobsRes.data.jobs);
      setApps(appsRes.data.applications);
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const loadApplications = async (jobId = '', status = '') => {
    try {
      const params = {};
      if (jobId)  params.jobId  = jobId;
      if (status && status !== 'All') params.status = status;
      const { data } = await applicationAPI.getEmployerApps(params);
      setApps(data.applications);
    } catch { toast.error('Failed to load'); }
  };

  const updateStatus = async (appId, status) => {
    setUpdatingStatus(true);
    try {
      const payload = { status };
      if (status === 'Interview Scheduled' && interviewForm.scheduledAt) {
        payload.interview = interviewForm;
      }
      await applicationAPI.updateStatus(appId, payload);
      setApps(p => p.map(a => a._id === appId ? { ...a, status } : a));
      if (selectedApp?._id === appId) setSelectedApp(p => ({ ...p, status }));
      toast.success(`Status updated to ${status}`);
    } catch { toast.error('Failed to update status'); }
    finally { setUpdatingStatus(false); }
  };

  const toggleJob = async (jobId) => {
    try {
      const job = jobs.find(j => j._id === jobId);
      const newStatus = job.status === 'active' ? 'closed' : 'active';
      await jobAPI.update(jobId, { status: newStatus });
      setJobs(p => p.map(j => j._id === jobId ? { ...j, status: newStatus } : j));
      toast.success(`Job ${newStatus === 'active' ? 'reopened' : 'closed'}`);
    } catch { toast.error('Failed'); }
  };

  // Stats
  const totalApplicants = apps.length;
  const shortlisted = apps.filter(a => a.status === 'Shortlisted').length;
  const interviews  = apps.filter(a => a.status === 'Interview Scheduled').length;
  const newToday    = apps.filter(a => new Date(a.createdAt) > new Date(Date.now() - 86400000)).length;

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const filteredApps = apps.filter(a =>
    (selectedJobId ? a.job?._id === selectedJobId : true) &&
    (statusFilter !== 'All' ? a.status === statusFilter : true)
  );

  return (
    <div className="page">
      <div className="page-content">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 28, marginBottom: 4 }}>Employer Dashboard</h1>
            <p style={{ color: '#666', fontSize: 14 }}>Welcome back, {user?.companyName || user?.name}</p>
          </div>
          <Link to="/employer/post-job" className="btn btn-primary">+ Post New Job</Link>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Total Applicants', value: totalApplicants, icon: '👥', color: '#635BFF' },
            { label: 'Shortlisted',      value: shortlisted,     icon: '⭐', color: '#F59E0B' },
            { label: 'Interviews',       value: interviews,      icon: '📅', color: '#22C55E' },
            { label: 'New Today',        value: newToday,        icon: '🆕', color: '#EF4444' },
          ].map(s => (
            <div key={s.label} className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'white', padding: 6, borderRadius: 12, border: '1.5px solid #E8E6E1', width: 'fit-content' }}>
          {['applications', 'jobs'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, background: tab === t ? '#1A1A1A' : 'transparent', color: tab === t ? 'white' : '#666', transition: 'all 0.15s' }}>
              {t === 'applications' ? '📋 Applications' : '💼 My Jobs'}
            </button>
          ))}
        </div>

        {/* Applications Tab */}
        {tab === 'applications' && (
          <div style={{ display: 'flex', gap: 20 }}>
            {/* List */}
            <div style={{ flex: selectedApp ? '0 0 420px' : 1 }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <select className="form-input" style={{ flex: 1 }} value={selectedJobId}
                  onChange={e => { setSelectedJobId(e.target.value); loadApplications(e.target.value, statusFilter); }}>
                  <option value="">All Jobs</option>
                  {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
                </select>
                <select className="form-input" style={{ width: 160 }} value={statusFilter}
                  onChange={e => { setStatusFilter(e.target.value); loadApplications(selectedJobId, e.target.value); }}>
                  <option>All</option>
                  {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                  <option>Applied</option>
                </select>
              </div>

              <p style={{ fontSize: 13, color: '#888', marginBottom: 12 }}>{filteredApps.length} applicants</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredApps.map(app => {
                  const ap = app.applicant;
                  return (
                    <div key={app._id} onClick={() => setSelectedApp(selectedApp?._id === app._id ? null : app)}
                      className="card" style={{ cursor: 'pointer', border: `1.5px solid ${selectedApp?._id === app._id ? '#635BFF' : '#E8E6E1'}`, transition: 'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.boxShadow = ''}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                          <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#635BFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
                            {ap?.avatar ? <img src={ap.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : ap?.name?.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{ap?.name}</div>
                            <div style={{ fontSize: 12, color: '#666' }}>{ap?.headline || ap?.email}</div>
                          </div>
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: STATUS_COLORS[app.status] || '#888', background: '#F7F6F3', padding: '3px 9px', borderRadius: 20 }}>
                          {app.status}
                        </span>
                      </div>
                      <div style={{ marginTop: 10, fontSize: 12, color: '#999', display: 'flex', gap: 12 }}>
                        <span>📋 {app.job?.title}</span>
                        <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                        {app.matchScore && <span>🤖 {app.matchScore}% match</span>}
                      </div>
                    </div>
                  );
                })}
                {filteredApps.length === 0 && (
                  <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>No applications found</div>
                )}
              </div>
            </div>

            {/* Detail Panel */}
            {selectedApp && (
              <div style={{ flex: 1, position: 'sticky', top: 80, height: 'fit-content' }}>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                    <h2 style={{ fontSize: 18 }}>{selectedApp.applicant?.name}</h2>
                    <button onClick={() => setSelectedApp(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>×</button>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <p style={{ fontSize: 13, color: '#666' }}>{selectedApp.applicant?.email} · {selectedApp.applicant?.phone}</p>
                    <p style={{ fontSize: 13, color: '#666' }}>{selectedApp.applicant?.location}</p>
                    {selectedApp.applicant?.headline && <p style={{ fontSize: 13, fontStyle: 'italic', marginTop: 6 }}>{selectedApp.applicant.headline}</p>}
                  </div>

                  {selectedApp.applicant?.skills?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                      {selectedApp.applicant.skills.map(s => (
                        <span key={s} style={{ background: '#EEF2FF', color: '#4338CA', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{s}</span>
                      ))}
                    </div>
                  )}

                  {selectedApp.coverLetter && (
                    <div style={{ marginBottom: 16 }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: '#999', textTransform: 'uppercase', marginBottom: 8 }}>Cover Letter</p>
                      <p style={{ fontSize: 13, color: '#444', lineHeight: 1.7, maxHeight: 120, overflow: 'auto' }}>{selectedApp.coverLetter}</p>
                    </div>
                  )}

                  {selectedApp.applicant?.resume?.url && (
                    <a href={selectedApp.applicant.resume.url} target="_blank" rel="noopener noreferrer"
                      className="btn btn-outline btn-sm btn-block" style={{ marginBottom: 16 }}>
                      📄 Download Resume
                    </a>
                  )}

                  <div style={{ borderTop: '1px solid #F0EEE9', paddingTop: 16 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Update Status</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {STATUS_OPTIONS.map(s => (
                        <button key={s} onClick={() => updateStatus(selectedApp._id, s)} disabled={updatingStatus}
                          style={{ padding: '8px 14px', borderRadius: 8, border: `1.5px solid ${selectedApp.status === s ? STATUS_COLORS[s] : '#E8E6E1'}`, background: selectedApp.status === s ? STATUS_COLORS[s] + '15' : 'white', color: selectedApp.status === s ? STATUS_COLORS[s] : '#555', fontWeight: selectedApp.status === s ? 700 : 500, cursor: 'pointer', fontSize: 13, textAlign: 'left', transition: 'all 0.15s' }}>
                          {s === 'Shortlisted' ? '⭐ ' : s === 'Interview Scheduled' ? '📅 ' : s === 'Offered' ? '🎉 ' : s === 'Rejected' ? '❌ ' : '👀 '}{s}
                        </button>
                      ))}
                    </div>

                    {/* Interview form */}
                    {selectedApp.status === 'Interview Scheduled' || true ? null : null}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Jobs Tab */}
        {tab === 'jobs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {jobs.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>💼</div>
                <h3 style={{ marginBottom: 8 }}>No jobs posted yet</h3>
                <Link to="/employer/post-job" className="btn btn-primary" style={{ display: 'inline-flex' }}>Post Your First Job</Link>
              </div>
            ) : jobs.map(job => (
              <div key={job._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: 16, marginBottom: 4 }}>{job.title}</h3>
                    <p style={{ fontSize: 13, color: '#666' }}>{job.location} · {job.jobType}</p>
                    <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: 13, color: '#888' }}>
                      <span>👥 {job.applicantsCount || 0} applicants</span>
                      <span>👁 {job.views || 0} views</span>
                      <span>📅 {new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ background: job.status === 'active' ? '#F0FDF4' : '#FEF2F2', color: job.status === 'active' ? '#15803D' : '#DC2626', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                      {job.status}
                    </span>
                    <button onClick={() => toggleJob(job._id)} className="btn btn-outline btn-sm">
                      {job.status === 'active' ? 'Close' : 'Reopen'}
                    </button>
                    <Link to={`/employer/post-job/${job._id}`} className="btn btn-ghost btn-sm">Edit</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
