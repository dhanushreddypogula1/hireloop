// AIMatchPage.jsx
import { useState } from 'react';
import { aiAPI } from '../services/api';
import JobCard from '../components/common/JobCard';
import toast from 'react-hot-toast';

export function AIMatchPage() {
  const [matches, setMatches]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [done, setDone]         = useState(false);

  const findMatches = async () => {
    setLoading(true);
    setDone(false);
    try {
      const { data } = await aiAPI.matchJobs();
      setMatches(data.matches);
      setDone(true);
      if (data.matches.length === 0) toast('No strong matches found yet. Complete your profile for better results!', { icon: '💡' });
    } catch {
      toast.error('AI matching failed. Please check your GEMINI_API_KEY in backend .env');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-content" style={{ maxWidth: 800 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🤖</div>
          <h1 style={{ fontSize: 36, marginBottom: 12 }}>AI Job Matching</h1>
          <p style={{ color: '#666', fontSize: 16, maxWidth: 500, margin: '0 auto 24px' }}>
            Our AI analyzes your skills, experience, and preferences to find the best-fit jobs for you.
          </p>
          <button onClick={findMatches} className="btn btn-accent btn-lg" disabled={loading} style={{ minWidth: 200 }}>
            {loading ? (
              <><span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', marginRight: 8 }} />Finding matches...</>
            ) : '✨ Find My Best Matches'}
          </button>
          <p style={{ fontSize: 12, color: '#999', marginTop: 10 }}>Requires OpenAI API key and profile completion</p>
        </div>

        {done && matches.length > 0 && (
          <div className="fade-up">
            <h2 style={{ fontSize: 20, marginBottom: 16 }}>🎯 Your Top Matches</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {matches.map(job => <JobCard key={job._id} job={job} showMatchScore />)}
            </div>
          </div>
        )}

        {done && matches.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <h3>No strong matches found</h3>
            <p style={{ color: '#666', marginTop: 8 }}>
              Add more skills and complete your profile for better AI matching results.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ChatbotPage.jsx
export function ChatbotPage() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm Hiro, your AI career assistant 👋 I can help you with resume tips, interview prep, salary negotiation, and career advice. What would you like help with today?" }
  ]);
  const [input, setInput]   = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input };
    setMessages(p => [...p, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const { data } = await aiAPI.chat({ message: input, history });
      setMessages(p => [...p, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages(p => [...p, { role: 'assistant', content: "Sorry, I'm having trouble connecting. Please check your GEMINI_API_KEY in the backend .env file." }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = ['Help me improve my resume', 'How to prepare for a technical interview?', 'What salary should I ask for?', 'Review my career progression'];

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ maxWidth: 700, width: '100%', margin: '0 auto', flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, #635BFF, #9B8FF7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🤖</div>
          <div>
            <h1 style={{ fontSize: 22 }}>Hiro — AI Career Assistant</h1>
            <p style={{ fontSize: 13, color: '#22C55E', fontWeight: 600 }}>● Online</p>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 20, minHeight: 400, maxHeight: '60vh' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '80%', padding: '12px 16px', borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: msg.role === 'user' ? '#1A1A1A' : 'white',
                color: msg.role === 'user' ? 'white' : '#1A1A1A',
                border: msg.role !== 'user' ? '1.5px solid #E8E6E1' : 'none',
                fontSize: 14, lineHeight: 1.6,
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ background: 'white', border: '1.5px solid #E8E6E1', borderRadius: '18px 18px 18px 4px', padding: '14px 18px' }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[0,1,2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#999', animation: 'pulse 1.4s ease-in-out infinite', animationDelay: `${i * 0.2}s` }} />)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggestions */}
        {messages.length === 1 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {suggestions.map(s => (
              <button key={s} onClick={() => setInput(s)}
                style={{ padding: '8px 14px', borderRadius: 20, border: '1.5px solid #E8E6E1', background: 'white', fontSize: 13, cursor: 'pointer', color: '#555', transition: 'all 0.15s' }}
                onMouseEnter={e => { e.target.style.borderColor = '#635BFF'; e.target.style.color = '#635BFF'; }}
                onMouseLeave={e => { e.target.style.borderColor = '#E8E6E1'; e.target.style.color = '#555'; }}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ display: 'flex', gap: 10, padding: '16px 0 24px', position: 'sticky', bottom: 0, background: '#F7F6F3' }}>
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Ask Hiro anything about your career..."
            className="form-input" style={{ flex: 1, borderRadius: 24, padding: '12px 20px' }} />
          <button onClick={sendMessage} disabled={loading || !input.trim()} className="btn btn-primary"
            style={{ borderRadius: '50%', width: 48, height: 48, padding: 0, fontSize: 20 }}>
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

export default AIMatchPage;