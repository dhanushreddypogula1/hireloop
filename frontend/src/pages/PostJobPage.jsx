import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SECTIONS = ['basic', 'details', 'requirements', 'preview'];

export default function PostJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = Boolean(id);
  const [step, setStep]       = useState(0);
  const [saving, setSaving]   = useState(false);

  const [form, setForm] = useState({
    title: '', company: user?.companyName || '', location: '', isRemote: false,
    jobType: 'Full-time', experience: 'Mid Level', industry: '',
    description: '', responsibilities: '', qualifications: '', niceToHave: '',
    skills: '', salaryMin: '', salaryMax: '', showSalary: true,
    salaryPeriod: 'Year', applicationDeadline: '',
  });

  useEffect(() => {
    if (isEdit) {
      jobAPI.getOne(id).then(({ data }) => {
        const j = data.job;
        setForm({
          title: j.title, company: j.company, location: j.location, isRemote: j.isRemote,
          jobType: j.jobType, experience: j.experience, industry: j.industry || '',
          description: j.description,
          responsibilities: j.responsibilities?.join('\n') || '',
          qualifications:   j.qualifications?.join('\n')   || '',
          niceToHave:       j.niceToHave?.join('\n')       || '',
          skills:           j.skills?.join(', ')           || '',
          salaryMin:        j.salaryMin  || '',
          salaryMax:        j.salaryMax  || '',
          showSalary:       j.showSalary ?? true,
          salaryPeriod:     j.salaryPeriod || 'Year',
          applicationDeadline: j.applicationDeadline ? j.applicationDeadline.split('T')[0] : '',
        });
      }).catch(() => toast.error('Failed to load job'));
    }
  }, [id, isEdit]);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        skills:           form.skills.split(',').map(s => s.trim()).filter(Boolean),
        responsibilities: form.responsibilities.split('\n').filter(Boolean),
        qualifications:   form.qualifications.split('\n').filter(Boolean),
        niceToHave:       form.niceToHave.split('\n').filter(Boolean),
        salaryMin:        Number(form.salaryMin) || undefined,
        salaryMax:        Number(form.salaryMax) || undefined,
      };

      if (isEdit) {
        await jobAPI.update(id, payload);
        toast.success('Job updated!');
      } else {
        await jobAPI.create(payload);
        toast.success('Job posted! 🎉');
      }
      navigate('/employer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const tabs = ['Basic Info', 'Details', 'Requirements', 'Preview'];

  return (
    <div className="page">
      <div className="page-content" style={{ maxWidth: 720 }}>
        <h1 style={{ fontSize: 28, marginBottom: 28 }}>{isEdit ? 'Edit Job' : 'Post a New Job'}</h1>

        {/* Progress Steps */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 32 }}>
          {tabs.map((t, i) => (
            <div key={t} style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <button onClick={() => setStep(i)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', padding: '8px 4px' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: i === step ? '#1A1A1A' : i < step ? '#22C55E' : '#E8E6E1', color: i <= step ? 'white' : '#888', transition: 'all 0.2s' }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: 13, fontWeight: i === step ? 600 : 400, color: i === step ? '#1A1A1A' : '#888' }}>{t}</span>
              </button>
              {i < tabs.length - 1 && <div style={{ flex: 1, height: 2, background: i < step ? '#22C55E' : '#E8E6E1', margin: '0 8px', transition: 'background 0.3s' }} />}
            </div>
          ))}
        </div>

        <div className="card fade-in">
          {/* Step 0: Basic */}
          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ fontSize: 20, marginBottom: 4 }}>Basic Information</h2>
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input className="form-input" value={form.title} onChange={set('title')} placeholder="e.g. Senior React Developer" required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Company *</label>
                  <input className="form-input" value={form.company} onChange={set('company')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Industry</label>
                  <input className="form-input" value={form.industry} onChange={set('industry')} placeholder="e.g. Fintech, Healthcare" />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input className="form-input" value={form.location} onChange={set('location')} placeholder="San Francisco, CA" disabled={form.isRemote} />
                </div>
                <div className="form-group">
                  <label className="form-label">Job Type *</label>
                  <select className="form-input" value={form.jobType} onChange={set('jobType')}>
                    {['Full-time','Part-time','Remote','Internship','Contract'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Experience Level</label>
                  <select className="form-input" value={form.experience} onChange={set('experience')}>
                    {['Entry Level','Mid Level','Senior','Lead','Manager','Any'].map(e => <option key={e}>{e}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Application Deadline</label>
                  <input className="form-input" type="date" value={form.applicationDeadline} onChange={set('applicationDeadline')} />
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                <input type="checkbox" checked={form.isRemote} onChange={set('isRemote')} />
                This is a remote position
              </label>
            </div>
          )}

          {/* Step 1: Details */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ fontSize: 20, marginBottom: 4 }}>Job Details</h2>
              <div className="form-group">
                <label className="form-label">Job Description *</label>
                <textarea className="form-input form-textarea" rows={8} value={form.description} onChange={set('description')}
                  placeholder="Describe the role, your team, and what makes this opportunity exciting..." />
              </div>
              <div>
                <h3 style={{ fontSize: 15, marginBottom: 12 }}>Salary</h3>
                <div className="grid-2" style={{ marginBottom: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Min Salary (USD)</label>
                    <input className="form-input" type="number" value={form.salaryMin} onChange={set('salaryMin')} placeholder="80000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Salary (USD)</label>
                    <input className="form-input" type="number" value={form.salaryMax} onChange={set('salaryMax')} placeholder="120000" />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Period</label>
                    <select className="form-input" value={form.salaryPeriod} onChange={set('salaryPeriod')}>
                      {['Hour','Month','Year'].map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14, alignSelf: 'center' }}>
                    <input type="checkbox" checked={form.showSalary} onChange={set('showSalary')} />
                    Show salary publicly
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Requirements */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ fontSize: 20, marginBottom: 4 }}>Requirements</h2>
              <div className="form-group">
                <label className="form-label">Required Skills (comma-separated)</label>
                <input className="form-input" value={form.skills} onChange={set('skills')} placeholder="React, Node.js, TypeScript, AWS" />
              </div>
              <div className="form-group">
                <label className="form-label">Responsibilities (one per line)</label>
                <textarea className="form-input form-textarea" rows={5} value={form.responsibilities} onChange={set('responsibilities')}
                  placeholder="Lead frontend architecture&#10;Mentor junior engineers&#10;Ship high-quality code" />
              </div>
              <div className="form-group">
                <label className="form-label">Qualifications / Requirements (one per line)</label>
                <textarea className="form-input form-textarea" rows={4} value={form.qualifications} onChange={set('qualifications')}
                  placeholder="5+ years React experience&#10;Strong TypeScript skills&#10;BS in Computer Science or equivalent" />
              </div>
              <div className="form-group">
                <label className="form-label">Nice to Have (one per line)</label>
                <textarea className="form-input form-textarea" rows={3} value={form.niceToHave} onChange={set('niceToHave')}
                  placeholder="Experience with GraphQL&#10;Open source contributions" />
              </div>
            </div>
          )}

          {/* Step 3: Preview */}
          {step === 3 && (
            <div>
              <h2 style={{ fontSize: 20, marginBottom: 20 }}>Preview Your Job Post</h2>
              <div style={{ background: '#F7F6F3', borderRadius: 12, padding: 24 }}>
                <h3 style={{ fontSize: 22, marginBottom: 4 }}>{form.title || 'Job Title'}</h3>
                <p style={{ color: '#666', marginBottom: 12 }}>{form.company} · {form.isRemote ? 'Remote' : form.location}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                  {[form.jobType, form.experience].map((t, i) => t && (
                    <span key={i} style={{ background: '#EEF2FF', color: '#4338CA', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{t}</span>
                  ))}
                  {form.salaryMin && form.showSalary && (
                    <span style={{ background: '#F0FDF4', color: '#15803D', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                      ${Math.round(form.salaryMin/1000)}k–${Math.round(form.salaryMax/1000)}k
                    </span>
                  )}
                </div>
                {form.skills && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {form.skills.split(',').map(s => s.trim()).filter(Boolean).map(s => (
                      <span key={s} style={{ background: '#F7F6F3', border: '1px solid #E8E6E1', padding: '3px 10px', borderRadius: 20, fontSize: 12 }}>{s}</span>
                    ))}
                  </div>
                )}
                <p style={{ color: '#444', lineHeight: 1.7, fontSize: 14 }}>{form.description}</p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, paddingTop: 20, borderTop: '1px solid #F0EEE9' }}>
            <button onClick={() => setStep(p => p - 1)} className="btn btn-outline" disabled={step === 0}>← Back</button>
            {step < 3 ? (
              <button onClick={() => setStep(p => p + 1)} className="btn btn-primary" disabled={step === 0 && !form.title}>
                Continue →
              </button>
            ) : (
              <button onClick={handleSubmit} className="btn btn-accent btn-lg" disabled={saving}>
                {saving ? 'Posting...' : isEdit ? '💾 Save Changes' : '🚀 Post Job'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
