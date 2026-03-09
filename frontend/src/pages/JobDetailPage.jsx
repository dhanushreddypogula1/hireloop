import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { jobAPI, applicationAPI, aiAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user, isJobseeker } = useAuth();
  const navigate = useNavigate();
  const [job, setJob]             = useState(null);
  const [loading, setLoading]     = useState(true);
  const [showApply, setShowApply] = useState(false);
  const [applying, setApplying]   = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [applied, setApplied]     = useState(false);

  useEffect(() => {
    jobAPI.getOne(id)
      .then(({ data }) => setJob(data.job))
      .catch(() => toast.error('Job not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const generateCoverLetter = async () => {
    setAiGenerating(true);
    try {
      const { data } = await aiAPI.coverLetter({
        jobTitle: job.title, companyName: job.company,
        jobDescription: job.description,
        userProfile: { name: user?.name, skills: user?.skills, headline: user?.headline },
      });
      setCoverLetter(data.coverLetter);
      toast.success('Cover letter generated! ✨');
    } catch {
      toast.error('AI generation failed. Please check your GEMINI_API_KEY in backend .env');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleApply = async () => {
    if (!user) { navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } }); return; }
    if (!user.resume?.url) { toast.error('Please upload your resume first in your profile'); return; }
    setApplying(true);
    try {
      await applicationAPI.apply({ jobId: id, coverLetter });
      setApplied(true);
      setShowApply(false);
      toast.success('Application submitted! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!job)    return <div className="page page-content"><h2>Job not found</h2></div>;

  const salary = job.salaryMin
    ? `$${Math.round(job.salaryMin/1000)}k – $${Math.round(job.salaryMax/1000)}k / ${job.salaryPeriod}`
    : 'Not disclosed';

  return (
    <div className="page">
      <div className="page-content" style={{ maxWidth: 900 }}>
        <Link to="/jobs" style={{ color: '#635BFF', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 24 }}>← Back to Jobs</Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'flex-start' }}>
          {/* Main Content */}
          <div>
            {/* Header */}
            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ width: 64, height: 64, borderRadius: 14, background: '#635BFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 26, fontFamily: "'Fraunces',serif", flexShrink: 0 }}>
                  {job.company?.charAt(0)}
                </div>
                <div>
                  <h1 style={{ fontSize: 24, marginBottom: 4 }}>{job.title}</h1>
                  <p style={{ color: '#666', fontSize: 15 }}>{job.company} · {job.location}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {[job.jobType, job.experience, `💰 ${salary}`, `👥 ${job.applicantsCount} applicants`].map((tag, i) => (
                  <span key={i} style={{ background: '#F7F6F3', padding: '5px 12px', borderRadius: 20, fontSize: 13, fontWeight: 500, color: '#555' }}>{tag}</span>
                ))}
              </div>

              {job.skills?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {job.skills.map(s => (
                    <span key={s} style={{ background: '#EEF2FF', color: '#4338CA', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{s}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, marginBottom: 16 }}>Job Description</h2>
              <p style={{ color: '#444', lineHeight: 1.8, whiteSpace: 'pre-line' }}>{job.description}</p>

              {job.responsibilities?.length > 0 && (
                <>
                  <h3 style={{ fontSize: 16, marginTop: 24, marginBottom: 12 }}>Responsibilities</h3>
                  <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {job.responsibilities.map((r, i) => <li key={i} style={{ color: '#444', lineHeight: 1.6 }}>{r}</li>)}
                  </ul>
                </>
              )}

              {job.qualifications?.length > 0 && (
                <>
                  <h3 style={{ fontSize: 16, marginTop: 24, marginBottom: 12 }}>Requirements</h3>
                  <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {job.qualifications.map((q, i) => <li key={i} style={{ color: '#444', lineHeight: 1.6 }}>{q}</li>)}
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ position: 'sticky', top: 80 }}>
            <div className="card" style={{ marginBottom: 12 }}>
              {applied ? (
                <div style={{ textAlign: 'center', padding: '8px 0' }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
                  <p style={{ fontWeight: 700, color: '#15803D' }}>Application Submitted!</p>
                  <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>We'll notify you of any updates.</p>
                  <Link to="/applications" className="btn btn-outline btn-sm btn-block" style={{ marginTop: 14 }}>View My Applications</Link>
                </div>
              ) : (
                <>
                  <button onClick={() => isJobseeker ? setShowApply(true) : navigate('/login')}
                    className="btn btn-primary btn-block btn-lg" style={{ marginBottom: 10 }}>
                    {isJobseeker ? 'Apply Now' : 'Sign in to Apply'}
                  </button>
                  {isJobseeker && (
                    <button className="btn btn-outline btn-block btn-sm">☆ Save Job</button>
                  )}
                </>
              )}
            </div>

            <div className="card">
              <h3 style={{ fontSize: 15, marginBottom: 14 }}>Job Details</h3>
              {[
                { label: 'Company', value: job.company },
                { label: 'Location', value: job.location },
                { label: 'Type', value: job.jobType },
                { label: 'Experience', value: job.experience },
                { label: 'Salary', value: salary },
                { label: 'Industry', value: job.industry || 'N/A' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F0EEE9', fontSize: 13 }}>
                  <span style={{ color: '#888' }}>{label}</span>
                  <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: 140 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApply && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: 20 }}>
          <div className="card fade-up" style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontSize: 22 }}>Apply for {job.title}</h2>
              <button onClick={() => setShowApply(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#888' }}>×</button>
            </div>

            {user?.resume?.url ? (
              <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#15803D' }}>
                ✅ Resume on file: will be submitted automatically
              </div>
            ) : (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#DC2626' }}>
                ⚠️ No resume found. <Link to="/profile" style={{ fontWeight: 600 }}>Upload one first →</Link>
              </div>
            )}

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label className="form-label">Cover Letter (optional)</label>
                <button onClick={generateCoverLetter} disabled={aiGenerating}
                  className="btn btn-accent btn-sm" style={{ fontSize: 11 }}>
                  {aiGenerating ? '✨ Generating...' : '🤖 AI Generate'}
                </button>
              </div>
              <textarea className="form-input form-textarea" rows={8}
                placeholder="Write a compelling cover letter or use AI to generate one..."
                value={coverLetter} onChange={e => setCoverLetter(e.target.value)}
                style={{ minHeight: 200 }} />
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={handleApply} className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={applying || !user?.resume?.url}>
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
              <button onClick={() => setShowApply(false)} className="btn btn-outline btn-lg">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}