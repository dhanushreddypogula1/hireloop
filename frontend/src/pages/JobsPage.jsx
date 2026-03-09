import { useState, useEffect, useCallback } from 'react';
import { jobAPI } from '../services/api';
import JobCard from '../components/common/JobCard';
import toast from 'react-hot-toast';

const JOB_TYPES   = ['All', 'Full-time', 'Part-time', 'Remote', 'Internship', 'Contract'];
const EXPERIENCE  = ['All', 'Entry Level', 'Mid Level', 'Senior', 'Lead'];

export default function JobsPage() {
  const [jobs,    setJobs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [saved,   setSaved]   = useState(new Set());

  const [filters, setFilters] = useState({
    q: '', location: '', jobType: 'All', experience: 'All',
    salaryMin: '', remote: false,
  });
  const [search, setSearch] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.q)          params.q          = filters.q;
      if (filters.location)   params.location   = filters.location;
      if (filters.jobType !== 'All')   params.jobType   = filters.jobType;
      if (filters.experience !== 'All') params.experience = filters.experience;
      if (filters.salaryMin)  params.salaryMin  = filters.salaryMin;
      if (filters.remote)     params.remote     = true;
      const { data } = await jobAPI.search(params);
      setJobs(data.jobs);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const setFilter = (key, val) => { setFilters(p => ({ ...p, [key]: val })); setPage(1); };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilter('q', search);
  };

  const toggleSave = (id) => {
    setSaved(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  return (
    <div className="page">
      {/* Search Header */}
      <div style={{ background: 'white', borderBottom: '1.5px solid #E8E6E1', padding: '24px' }}>
        <div className="container">
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, maxWidth: 700 }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, background: '#F7F6F3', borderRadius: 10, padding: '0 16px', border: '1.5px solid #E8E6E1' }}>
              <span>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Job title, skill, or company..."
                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 15, width: '100%', padding: '12px 0' }} />
            </div>
            <input className="form-input" placeholder="Location" value={filters.location}
              onChange={e => setFilter('location', e.target.value)}
              style={{ width: 180, borderRadius: 10 }} />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>
      </div>

      <div className="page-content" style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
        {/* Sidebar Filters */}
        <div style={{ width: 220, flexShrink: 0, position: 'sticky', top: 80 }}>
          <div className="card">
            <h3 style={{ fontSize: 15, marginBottom: 18 }}>Filters</h3>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#999', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>Job Type</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {JOB_TYPES.map(t => (
                  <button key={t} onClick={() => setFilter('jobType', t)}
                    style={{ textAlign: 'left', padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, background: filters.jobType === t ? '#1A1A1A' : 'transparent', color: filters.jobType === t ? 'white' : '#555', transition: 'all 0.15s' }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#999', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>Experience</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {EXPERIENCE.map(e => (
                  <button key={e} onClick={() => setFilter('experience', e)}
                    style={{ textAlign: 'left', padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, background: filters.experience === e ? '#1A1A1A' : 'transparent', color: filters.experience === e ? 'white' : '#555', transition: 'all 0.15s' }}>
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#999', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>Salary (min $k/yr)</div>
              <input className="form-input" type="number" placeholder="e.g. 80000" value={filters.salaryMin}
                onChange={e => setFilter('salaryMin', e.target.value)} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                <input type="checkbox" checked={filters.remote} onChange={e => setFilter('remote', e.target.checked)} />
                Remote only
              </label>
            </div>

            <button onClick={() => { setFilters({ q: '', location: '', jobType: 'All', experience: 'All', salaryMin: '', remote: false }); setSearch(''); }}
              className="btn btn-ghost btn-sm btn-block" style={{ marginTop: 16 }}>
              Clear Filters
            </button>
          </div>
        </div>

        {/* Job Listings */}
        <div style={{ flex: 1 }}>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: 14, color: '#666' }}>
              <strong style={{ color: '#1A1A1A' }}>{total}</strong> jobs found
            </p>
            <select className="form-input" style={{ width: 160 }}>
              <option>Most Recent</option>
              <option>Best Match</option>
              <option>Highest Salary</option>
            </select>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
              <div className="spinner" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <h3 style={{ marginBottom: 8 }}>No jobs found</h3>
              <p style={{ color: '#666', fontSize: 14 }}>Try adjusting your search or filters</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {jobs.map(job => (
                <JobCard key={job._id} job={job} isSaved={saved.has(job._id)} onSave={toggleSave} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {total > 12 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 28 }}>
              <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Previous</button>
              <span style={{ padding: '6px 14px', fontSize: 14, color: '#666' }}>Page {page}</span>
              <button className="btn btn-outline btn-sm" disabled={jobs.length < 12} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
