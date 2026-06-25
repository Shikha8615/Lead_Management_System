import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

const API = process.env.REACT_APP_API_URL || '';

// ─── Icons (inline SVG) ───────────────────────────────────────────────────────
const Icons = {
  users: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  mail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
  eye: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  link: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  bot: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg>,
  chart: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  refresh: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className={`stat-card stat-card--${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

// ─── Lead Form ────────────────────────────────────────────────────────────────
function LeadForm({ onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', requirement: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      onSuccess(data);
      setForm({ name: '', email: '', phone: '', company: '', requirement: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card form-card">
      <div className="card-header">
        <h2>Submit Your Inquiry</h2>
        <p>Fill in your details and we'll get back to you shortly.</p>
      </div>
      <form onSubmit={handleSubmit} className="lead-form">
        <div className="form-row">
          <div className="form-group">
            <label>Full Name *</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Rahul Sharma" required />
          </div>
          <div className="form-group">
            <label>Email Address *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="rahul@gmail.com" required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Phone Number *</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" required />
          </div>
          <div className="form-group">
            <label>Company Name <span className="optional">(optional)</span></label>
            <input name="company" value={form.company} onChange={handleChange} placeholder="ABC Pvt Ltd" />
          </div>
        </div>
        <div className="form-group">
          <label>Requirement / Message *</label>
          <textarea name="requirement" value={form.requirement} onChange={handleChange}
            placeholder="Describe what you need... e.g., I need an AI chatbot for my website" rows={4} required />
        </div>
        {error && <div className="error-msg">{error}</div>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : null}
          {loading ? 'Submitting...' : 'Submit Inquiry'}
        </button>
      </form>
    </div>
  );
}

// ─── Success Toast ────────────────────────────────────────────────────────────
function SuccessToast({ data, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [onClose]);

  const ai = data?.lead?.aiClassification;

  return (
    <div className="toast toast--success">
      <div className="toast-icon">{Icons.check}</div>
      <div className="toast-body">
        <strong>Lead captured! Email sent to {data?.lead?.email}</strong>
        {ai && (
          <div className="toast-ai">
            {Icons.bot}
            <span>AI: {ai.category} · Priority: <b>{ai.priority}</b></span>
          </div>
        )}
      </div>
      <button className="toast-close" onClick={onClose}>×</button>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/analytics`);
      const data = await res.json();
      setAnalytics(data);
    } catch {
      // Use demo data if backend not connected
      setAnalytics({
        totalLeads: 0, totalEmailsSent: 0, totalOpened: 0,
        totalClicked: 0, openRate: 0, clickRate: 0, recentLeads: [],
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  if (loading) return <div className="loading">Loading analytics...</div>;

  const a = analytics;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Analytics Dashboard</h2>
        <button className="btn-refresh" onClick={fetchAnalytics}>{Icons.refresh} Refresh</button>
      </div>

      <div className="stats-grid">
        <StatCard icon={Icons.users} label="Total Leads" value={a.totalLeads} color="purple" />
        <StatCard icon={Icons.mail} label="Emails Sent" value={a.totalEmailsSent} color="blue" />
        <StatCard icon={Icons.eye} label="Emails Opened" value={a.totalOpened}
          sub={`${a.openRate}% Open Rate`} color="green" />
        <StatCard icon={Icons.link} label="Links Clicked" value={a.totalClicked}
          sub={`${a.clickRate}% Click Rate`} color="amber" />
      </div>

      {/* Progress bars */}
      {a.totalEmailsSent > 0 && (
        <div className="card metrics-card">
          <h3>Engagement Funnel</h3>
          <div className="funnel">
            <FunnelBar label="Sent" value={a.totalEmailsSent} max={a.totalEmailsSent} color="#6366f1" />
            <FunnelBar label="Opened" value={a.totalOpened} max={a.totalEmailsSent} color="#10b981" />
            <FunnelBar label="Clicked" value={a.totalClicked} max={a.totalEmailsSent} color="#f59e0b" />
          </div>
        </div>
      )}

      {/* Recent Leads Table */}
      <div className="card table-card">
        <h3>Recent Leads</h3>
        {a.recentLeads.length === 0 ? (
          <div className="empty">No leads yet. Submit the form to get started!</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>AI Category</th>
                  <th>Priority</th>
                  <th>Email Status</th>
                  <th>Opened</th>
                  <th>Clicked</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {a.recentLeads.map(lead => (
                  <tr key={lead.id}>
                    <td><strong>{lead.name}</strong></td>
                    <td className="td-email">{lead.email}</td>
                    <td>{lead.company || '—'}</td>
                    <td>
                      {lead.aiClassification?.category
                        ? <span className="badge badge-cat">{lead.aiClassification.category}</span>
                        : '—'}
                    </td>
                    <td>
                      {lead.aiClassification?.priority
                        ? <span className={`badge badge-${lead.aiClassification.priority.toLowerCase()}`}>
                            {lead.aiClassification.priority}
                          </span>
                        : '—'}
                    </td>
                    <td>
                      <span className={`badge ${lead.emailStatus?.status === 'sent' ? 'badge-sent' : 'badge-sim'}`}>
                        {lead.emailStatus?.status === 'sent' ? 'Sent' : 'Simulated'}
                      </span>
                    </td>
                    <td>{lead.emailStatus?.opened
                      ? <span className="badge badge-green">Yes</span>
                      : <span className="badge badge-gray">No</span>}</td>
                    <td>{lead.emailStatus?.clicked
                      ? <span className="badge badge-amber">Yes</span>
                      : <span className="badge badge-gray">No</span>}</td>
                    <td className="td-date">{new Date(lead.submittedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function FunnelBar({ label, value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="funnel-row">
      <div className="funnel-label">{label}</div>
      <div className="funnel-bar-wrap">
        <div className="funnel-bar" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="funnel-val">{value} <span>({pct.toFixed(0)}%)</span></div>
    </div>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    { n: '01', title: 'Lead Submits Form', desc: 'User fills name, email, phone, company, and requirement.' },
    { n: '02', title: 'Data Stored', desc: 'Lead saved to database with a unique ID and timestamp.' },
    { n: '03', title: 'AI Classification', desc: 'Claude AI classifies the requirement into category & priority.' },
    { n: '04', title: 'Email Sent', desc: 'Personalized email dispatched with a tracking pixel and trackable link.' },
    { n: '05', title: 'Open Tracked', desc: 'When the email is opened, the pixel fires and records the event.' },
    { n: '06', title: 'Click Tracked', desc: 'Link clicks are logged before redirecting to the destination.' },
  ];
  return (
    <div className="card how-card">
      <h2>How It Works</h2>
      <div className="steps">
        {steps.map(s => (
          <div key={s.n} className="step">
            <div className="step-num">{s.n}</div>
            <div>
              <div className="step-title">{s.title}</div>
              <div className="step-desc">{s.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('form');
  const [toast, setToast] = useState(null);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="logo">
            {Icons.mail}
            <span>LeadFlow</span>
          </div>
          <nav className="tabs">
            {[['form', 'Lead Form'], ['dashboard', 'Dashboard'], ['how', 'How It Works']].map(([id, label]) => (
              <button key={id} className={`tab ${tab === id ? 'tab--active' : ''}`} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Hero */}
      {tab === 'form' && (
        <div className="hero">
          <div className="hero-badge">{Icons.bot} AI-Powered Lead Intelligence</div>
          <h1>Automated Lead Management<br /><span className="hero-accent">& Email Tracking</span></h1>
          <p>Submit a lead and watch the full pipeline in action — storage, AI classification, email sending, open & click tracking.</p>
        </div>
      )}

      {/* Toast */}
      {toast && <SuccessToast data={toast} onClose={() => setToast(null)} />}

      {/* Main Content */}
      <main className="main">
        {tab === 'form' && (
          <>
            <LeadForm onSuccess={data => { setToast(data); setTab('dashboard'); }} />
          </>
        )}
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'how' && <HowItWorks />}
      </main>

      <footer className="footer">
        Built with Node.js · Express · Nodemailer · React · Claude AI
      </footer>
    </div>
  );
}
