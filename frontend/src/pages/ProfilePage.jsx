import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [tab, setTab]           = useState('profile');
  const [saving, setSaving]     = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const [profile, setProfile] = useState({
    name:          user?.name || '',
    phone:         user?.phone || '',
    location:      user?.location || '',
    bio:           user?.bio || '',
    headline:      user?.headline || '',
    skills:        user?.skills?.join(', ') || '',
    portfolioUrl:  user?.portfolioUrl || '',
    linkedinUrl:   user?.linkedinUrl || '',
    githubUrl:     user?.githubUrl || '',
    expectedSalary:user?.expectedSalary || '',
    jobType:       user?.jobType || 'Any',
    openToWork:    user?.openToWork ?? true,
    companyName:   user?.companyName || '',
    companyWebsite:user?.companyWebsite || '',
    companySize:   user?.companySize || '',
    industry:      user?.industry || '',
    companyDesc:   user?.companyDesc || '',
  });

  const [education, setEducation]   = useState(user?.education || []);
  const [experience, setExperience] = useState(user?.experience || []);

  const setP = (k) => (e) => setProfile(p => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(profile);
      updateUser(data.user);
      toast.success('Profile saved!');
    } catch { toast.error('Failed to save profile'); }
    finally { setSaving(false); }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);
    try {
      const { data } = await userAPI.uploadResume(formData);
      updateUser({ resume: data.resume });
      toast.success('Resume uploaded! 🎉');
    } catch { toast.error('Upload failed. Check Cloudinary config.'); }
    finally { setUploading(false); }
  };

  const addEducation = () => setEducation(p => [...p, { degree: '', institution: '', field: '', startYear: '', endYear: '' }]);
  const updateEd = (i, k, v) => setEducation(p => p.map((e, idx) => idx === i ? { ...e, [k]: v } : e));
  const saveEducation = async () => {
    try { await userAPI.updateEducation({ education }); toast.success('Education saved!'); }
    catch { toast.error('Failed'); }
  };

  const addExp = () => setExperience(p => [...p, { title: '', company: '', location: '', description: '', current: false }]);
  const updateExp = (i, k, v) => setExperience(p => p.map((e, idx) => idx === i ? { ...e, [k]: v } : e));
  const saveExperience = async () => {
    try { await userAPI.updateExperience({ experience }); toast.success('Experience saved!'); }
    catch { toast.error('Failed'); }
  };

  const tabs = [
    { id: 'profile',    label: '👤 Profile' },
    { id: 'resume',     label: '📄 Resume' },
    { id: 'education',  label: '🎓 Education', hide: user?.role !== 'jobseeker' },
    { id: 'experience', label: '💼 Experience', hide: user?.role !== 'jobseeker' },
  ].filter(t => !t.hide);

  return (
    <div className="page">
      <div className="page-content" style={{ maxWidth: 820 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#635BFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 28 }}>
            {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : user?.name?.charAt(0)}
          </div>
          <div>
            <h1 style={{ fontSize: 26 }}>{user?.name}</h1>
            <p style={{ color: '#666', fontSize: 14 }}>{user?.headline || user?.companyName || user?.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'white', padding: 6, borderRadius: 12, border: '1.5px solid #E8E6E1', width: 'fit-content' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, transition: 'all 0.15s', background: tab === t.id ? '#1A1A1A' : 'transparent', color: tab === t.id ? 'white' : '#666' }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {tab === 'profile' && (
          <div className="card fade-in">
            <div className="grid-2" style={{ marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={profile.name} onChange={setP('name')} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={profile.phone} onChange={setP('phone')} placeholder="+1 (555) 000-0000" />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-input" value={profile.location} onChange={setP('location')} placeholder="San Francisco, CA" />
              </div>
            </div>

            {user?.role === 'jobseeker' && (
              <>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Professional Headline</label>
                  <input className="form-input" value={profile.headline} onChange={setP('headline')} placeholder="Full Stack Developer | 3 YOE | React & Node.js" />
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Bio</label>
                  <textarea className="form-input form-textarea" value={profile.bio} onChange={setP('bio')} placeholder="Tell employers about yourself..." />
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Skills (comma separated)</label>
                  <input className="form-input" value={profile.skills} onChange={setP('skills')} placeholder="React, Node.js, TypeScript, MongoDB..." />
                </div>
                <div className="grid-2" style={{ marginBottom: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Portfolio URL</label>
                    <input className="form-input" value={profile.portfolioUrl} onChange={setP('portfolioUrl')} placeholder="https://yoursite.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">LinkedIn</label>
                    <input className="form-input" value={profile.linkedinUrl} onChange={setP('linkedinUrl')} placeholder="https://linkedin.com/in/..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">GitHub</label>
                    <input className="form-input" value={profile.githubUrl} onChange={setP('githubUrl')} placeholder="https://github.com/..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expected Salary</label>
                    <input className="form-input" value={profile.expectedSalary} onChange={setP('expectedSalary')} placeholder="$80,000 – $100,000" />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <input type="checkbox" id="openToWork" checked={profile.openToWork} onChange={setP('openToWork')} />
                  <label htmlFor="openToWork" style={{ fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>Open to work opportunities</label>
                </div>
              </>
            )}

            {user?.role === 'employer' && (
              <>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Company Name</label>
                  <input className="form-input" value={profile.companyName} onChange={setP('companyName')} />
                </div>
                <div className="grid-2" style={{ marginBottom: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Company Website</label>
                    <input className="form-input" value={profile.companyWebsite} onChange={setP('companyWebsite')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Industry</label>
                    <input className="form-input" value={profile.industry} onChange={setP('industry')} />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Company Description</label>
                  <textarea className="form-input form-textarea" value={profile.companyDesc} onChange={setP('companyDesc')} />
                </div>
              </>
            )}

            <button onClick={saveProfile} className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        )}

        {/* Resume Tab */}
        {tab === 'resume' && (
          <div className="card fade-in">
            <h2 style={{ fontSize: 20, marginBottom: 20 }}>Resume / CV</h2>

            {user?.resume?.url ? (
              <div style={{ background: '#F0FDF4', border: '1.5px solid #BBF7D0', borderRadius: 12, padding: 20, marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 700, color: '#15803D', marginBottom: 4 }}>✅ Resume uploaded</p>
                    <p style={{ fontSize: 13, color: '#666' }}>
                      Uploaded: {user.resume.uploadedAt ? new Date(user.resume.uploadedAt).toLocaleDateString() : 'Recently'}
                    </p>
                  </div>
                  <a href={user.resume.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                    View Resume
                  </a>
                </div>
              </div>
            ) : (
              <div style={{ background: '#FFF7ED', border: '1.5px dashed #FED7AA', borderRadius: 12, padding: 24, marginBottom: 20, textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>📄</div>
                <p style={{ fontWeight: 600, color: '#92400E' }}>No resume uploaded yet</p>
                <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>Upload a PDF or Word document to apply to jobs</p>
              </div>
            )}

            <div>
              <p style={{ fontSize: 13, color: '#666', marginBottom: 12 }}>Upload new resume (PDF, DOC, DOCX — max 5MB)</p>
              <input type="file" ref={fileRef} onChange={handleResumeUpload} accept=".pdf,.doc,.docx" style={{ display: 'none' }} />
              <button onClick={() => fileRef.current?.click()} className="btn btn-primary" disabled={uploading}>
                {uploading ? 'Uploading...' : '⬆️ Upload Resume'}
              </button>
              <p style={{ fontSize: 12, color: '#999', marginTop: 10 }}>
                💡 Requires Cloudinary setup. See .env.example for configuration.
              </p>
            </div>
          </div>
        )}

        {/* Education Tab */}
        {tab === 'education' && (
          <div className="fade-in">
            {education.map((ed, i) => (
              <div key={i} className="card" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <h3 style={{ fontSize: 16 }}>Education #{i + 1}</h3>
                  <button onClick={() => setEducation(p => p.filter((_, idx) => idx !== i))} className="btn btn-danger btn-sm">Remove</button>
                </div>
                <div className="grid-2">
                  <div className="form-group"><label className="form-label">Degree</label>
                    <input className="form-input" value={ed.degree} onChange={e => updateEd(i, 'degree', e.target.value)} placeholder="B.S. Computer Science" /></div>
                  <div className="form-group"><label className="form-label">Institution</label>
                    <input className="form-input" value={ed.institution} onChange={e => updateEd(i, 'institution', e.target.value)} placeholder="MIT" /></div>
                  <div className="form-group"><label className="form-label">Field of Study</label>
                    <input className="form-input" value={ed.field} onChange={e => updateEd(i, 'field', e.target.value)} /></div>
                  <div className="form-group"><label className="form-label">Graduation Year</label>
                    <input className="form-input" type="number" value={ed.endYear} onChange={e => updateEd(i, 'endYear', e.target.value)} placeholder="2023" /></div>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={addEducation} className="btn btn-outline">+ Add Education</button>
              <button onClick={saveEducation} className="btn btn-primary">Save Education</button>
            </div>
          </div>
        )}

        {/* Experience Tab */}
        {tab === 'experience' && (
          <div className="fade-in">
            {experience.map((exp, i) => (
              <div key={i} className="card" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <h3 style={{ fontSize: 16 }}>Experience #{i + 1}</h3>
                  <button onClick={() => setExperience(p => p.filter((_, idx) => idx !== i))} className="btn btn-danger btn-sm">Remove</button>
                </div>
                <div className="grid-2">
                  <div className="form-group"><label className="form-label">Job Title</label>
                    <input className="form-input" value={exp.title} onChange={e => updateExp(i, 'title', e.target.value)} placeholder="Frontend Engineer" /></div>
                  <div className="form-group"><label className="form-label">Company</label>
                    <input className="form-input" value={exp.company} onChange={e => updateExp(i, 'company', e.target.value)} /></div>
                  <div className="form-group"><label className="form-label">Location</label>
                    <input className="form-input" value={exp.location} onChange={e => updateExp(i, 'location', e.target.value)} /></div>
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#555' }}>
                      <input type="checkbox" checked={exp.current} onChange={e => updateExp(i, 'current', e.target.checked)} />
                      Currently working here
                    </label>
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: 10 }}><label className="form-label">Description</label>
                  <textarea className="form-input form-textarea" rows={3} value={exp.description} onChange={e => updateExp(i, 'description', e.target.value)} /></div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={addExp} className="btn btn-outline">+ Add Experience</button>
              <button onClick={saveExperience} className="btn btn-primary">Save Experience</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
