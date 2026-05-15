import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { ClipboardList, Activity, MessageSquare, BarChart2, TrendingUp, Award, Calendar, Brain, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const PREDICTION_COLORS = { Depression: '#f87171', Anxiety: '#fbbf24', Stress: '#60a5fa', Normal: '#34d399' };

// ─── Mini Digital Twin Widget ───────────────────────────────────────────────────
function DigitalTwinWidget() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/lstm/predict').catch(() => null),
      api.get('/api/lstm/insights').catch(() => null),
    ]).then(([pred, ins]) => {
      setData({ prediction: pred?.data, insights: ins?.data });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const pred = data?.prediction;
  const ins  = data?.insights;

  const moodColor = (score) => {
    if (!score) return 'var(--primary-light)';
    if (score >= 7.5) return '#34d399';
    if (score >= 5.5) return '#60a5fa';
    if (score >= 4.0) return '#fbbf24';
    return '#f87171';
  };

  return (
    <div className="glass-card" style={{
      background: 'linear-gradient(135deg, var(--bg-card), rgba(99,102,241,0.05))',
      borderColor: 'rgba(99,102,241,0.25)',
      position: 'relative', overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8, background: 'rgba(99,102,241,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Brain size={16} color="var(--primary-light)" />
          </div>
          <div>
            <h3 style={{ fontSize: '0.9rem', margin: 0 }}>Emotional Digital Twin</h3>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>AI Future Mood Prediction</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34d399', display: 'inline-block', animation: 'ping 1.5s infinite' }} />
          <span style={{ fontSize: '0.7rem', color: '#34d399' }}>LIVE</span>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          🤖 Loading predictions...
        </div>
      ) : pred && pred.data_points_used > 0 ? (
        <>
          {/* Tomorrow's Prediction */}
          <div style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: 10,
            padding: '1rem', marginBottom: '0.75rem', textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
              Tomorrow ({pred.prediction_for})
            </div>
            <div style={{
              fontSize: '2rem', fontWeight: 900, color: moodColor(pred.predicted_mood_score),
              fontFamily: 'Poppins, sans-serif', lineHeight: 1
            }}>
              {pred.predicted_mood_score}
            </div>
            <div style={{
              fontSize: '0.8rem', fontWeight: 600, color: moodColor(pred.predicted_mood_score),
              marginTop: '0.25rem'
            }}>
              {pred.predicted_label}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Stress Risk: {pred.stress_probability}% · Confidence: {pred.confidence}%
            </div>
          </div>

          {/* Mini 7-day chart */}
          {pred.next_7_days?.length > 0 && (
            <div style={{ height: 70, marginBottom: '0.75rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={pred.next_7_days.map(d => ({ day: d.day, score: d.predicted_score }))}>
                  <defs>
                    <linearGradient id="dtGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="score" stroke="#818cf8" strokeWidth={2} fill="url(#dtGrad)" dot={false} />
                  <XAxis dataKey="day" hide />
                  <YAxis domain={[0, 10]} hide />
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', fontSize: '0.75rem' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Insight message */}
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '0.75rem', fontStyle: 'italic' }}>
            {pred.message?.slice(0, 120)}{pred.message?.length > 120 ? '...' : ''}
          </div>

          {ins?.streak > 0 && (
            <div style={{ fontSize: '0.75rem', color: '#f59e0b', marginBottom: '0.75rem' }}>
              🔥 {ins.streak}-day logging streak!
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '0.75rem', marginBottom: '0.75rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔮</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            Start logging daily to activate your Digital Twin!
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            {pred?.data_points_used || 0} of 7 days logged
          </div>
        </div>
      )}

      <button
        className="btn btn-primary btn-full btn-sm"
        style={{ fontSize: '0.82rem' }}
        onClick={() => navigate('/future-mood')}
      >
        🔮 Open Digital Twin
      </button>

      <style>{`
        @keyframes ping { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/dashboard/stats').then(res => {
      setStats(res.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const moodData = stats?.recent_moods?.slice().reverse().map((m, i) => ({
    day: `Day ${i + 1}`,
    score: m.mood_score,
  })) || [];

  const latestPrediction = stats?.latest_assessment?.prediction;

  const QUICK_LINKS = [
    { to: '/assessment',  label: 'Take Assessment',    icon: ClipboardList, color: 'var(--primary-light)' },
    { to: '/symptoms',    label: 'Symptom Check',      icon: Activity,      color: 'var(--accent)' },
    { to: '/chatbot',     label: 'AI Support Chat',    icon: MessageSquare, color: 'var(--secondary)' },
    { to: '/mood-test',   label: 'Log Mood',           icon: BarChart2,     color: 'var(--warning)' },
    { to: '/future-mood', label: 'Future Prediction',  icon: Brain,         color: 'var(--primary-light)' },
    { to: '/doctors',     label: 'Find Doctors',       icon: Zap,           color: '#f472b6' },
  ];

  return (
    <div className="page-container fade-in" style={{ position: 'relative', zIndex: 1 }}>
      {/* Welcome */}
      <div className="dash-welcome glass-card" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>
            Welcome back, <span style={{ color: 'var(--primary-light)' }}>{user?.name?.split(' ')[0]} 👋</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {latestPrediction && (
            <span className="badge" style={{ background: `${PREDICTION_COLORS[latestPrediction]}20`, color: PREDICTION_COLORS[latestPrediction], border: `1px solid ${PREDICTION_COLORS[latestPrediction]}40` }}>
              Latest: {latestPrediction}
            </span>
          )}
          <span className="badge badge-mint">🔥 Active</span>
          <span className="badge badge-purple">🤖 AI Twin</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Assessments', val: loading ? '…' : (stats?.total_assessments ?? 0), icon: Award, color: 'var(--primary-light)' },
          { label: 'Avg Mood', val: loading ? '…' : (stats?.average_mood ? `${stats.average_mood}/10` : 'N/A'), icon: TrendingUp, color: 'var(--accent)' },
          { label: 'Status', val: latestPrediction || 'N/A', icon: ClipboardList, color: PREDICTION_COLORS[latestPrediction] || 'var(--secondary)' },
          { label: 'Member Since', val: user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : 'Today', icon: Calendar, color: 'var(--warning)' },
        ].map(({ label, val, icon: Icon, color }) => (
          <div key={label} className="glass-card stat-card">
            <div className="stat-icon" style={{ background: `${color}20`, color }}>
              <Icon size={20} />
            </div>
            <div className="stat-number" style={{ color }}>{val}</div>
            <div className="stat-label-text">{label}</div>
          </div>
        ))}
      </div>

      {/* Main Content: Mood Chart + Digital Twin + Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: '1.25rem' }}>📈 Mood Trend (Last 7 Days)</h3>
          {moodData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={moodData}>
                <XAxis dataKey="day" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 10]} stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                <Line type="monotone" dataKey="score" stroke="var(--mint)" strokeWidth={2.5} dot={{ fill: 'var(--mint)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <BarChart2 size={40} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
              <p>No mood data yet. Complete a mood test to see your trend.</p>
              <Link to="/mood-test" className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }}>Log Your Mood</Link>
            </div>
          )}
        </div>

        {/* Right column: Digital Twin widget */}
        <DigitalTwinWidget />
      </div>

      {/* Quick Actions grid */}
      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1.25rem' }}>⚡ Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
          {QUICK_LINKS.map(({ to, label, icon: Icon, color }) => (
            <Link key={to} to={to} className="quick-action" style={{ '--q-color': color }}>
              <Icon size={16} style={{ color }} />
              <span style={{ fontSize: '0.85rem' }}>{label}</span>
              <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>→</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Latest Result */}
      {stats?.latest_assessment && (
        <div className="glass-card">
          <h3 style={{ marginBottom: '1rem' }}>🧠 Latest Assessment Result</h3>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: PREDICTION_COLORS[latestPrediction] }}>
                {latestPrediction}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Severity: <strong style={{ color: 'var(--text-primary)' }}>{stats.latest_assessment.severity}</strong>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>PHQ-9 Score</div>
              <div className="progress-bar" style={{ marginBottom: '0.75rem' }}>
                <div className="progress-fill" style={{ width: `${Math.min((stats.latest_assessment.score / 27) * 100, 100)}%` }} />
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Score: {stats.latest_assessment.score}/27</div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/assessment" className="btn btn-outline btn-sm">Retake</Link>
              <Link to="/future-mood" className="btn btn-primary btn-sm">🔮 Predict</Link>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .dash-welcome { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .stat-card { text-align: center; }
        .stat-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin: 0 auto 0.65rem; }
        .stat-number { font-size: 1.3rem; font-weight: 700; font-family: 'Poppins', sans-serif; }
        .stat-label-text { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.2rem; }
        .quick-action { display: flex; align-items: center; gap: 0.75rem; padding: 0.7rem 1rem; background: var(--bg-secondary); border: 1px solid rgba(255,255,255,0.07); border-radius: var(--radius-md); text-decoration: none; color: var(--text-primary); font-size: 0.875rem; font-weight: 500; transition: var(--transition); }
        .quick-action:hover { background: rgba(99,102,241,0.08); border-color: var(--border-hover); }
        @media (max-width: 900px) { div[style*="grid-template-columns: 1fr 340px"] { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
