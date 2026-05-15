import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, CartesianGrid
} from 'recharts';

// ─── Sparkle animation component ───────────────────────────────────────────────
function Sparkle({ color = '#818cf8' }) {
  return (
    <span style={{
      display: 'inline-block', width: 8, height: 8,
      borderRadius: '50%', background: color,
      animation: 'pulse 1.5s ease-in-out infinite'
    }} />
  );
}

// ─── Insight Badge ──────────────────────────────────────────────────────────────
function InsightBadge({ type, text }) {
  const styles = {
    positive: { bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', color: '#34d399' },
    neutral:  { bg: 'rgba(14,165,233,0.1)', border: 'rgba(14,165,233,0.3)', color: '#38bdf8' },
    concern:  { bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', color: '#fbbf24' },
    achievement: { bg: 'rgba(168,85,247,0.1)', border: 'rgba(168,85,247,0.3)', color: '#c084fc' },
  };
  const s = styles[type] || styles.neutral;
  return (
    <div style={{
      background: s.bg, border: `1px solid ${s.border}`,
      borderRadius: 10, padding: '0.75rem 1rem', fontSize: '0.875rem',
      color: s.color, display: 'flex', gap: '0.5rem', alignItems: 'flex-start'
    }}>
      <span style={{ flexShrink: 0 }}>
        {type === 'achievement' ? '🏆' : type === 'positive' ? '✅' : type === 'concern' ? '⚠️' : 'ℹ️'}
      </span>
      {text}
    </div>
  );
}

// ─── Mood Score to color ────────────────────────────────────────────────────────
function moodColor(score) {
  if (score >= 7.5) return '#34d399';
  if (score >= 5.5) return '#60a5fa';
  if (score >= 4.0) return '#fbbf24';
  return '#f87171';
}

// ─── Custom Tooltip for Charts ──────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const score = payload[0]?.value;
  return (
    <div style={{
      background: '#1e293b', border: '1px solid rgba(99,102,241,0.3)',
      borderRadius: 10, padding: '0.75rem 1rem', fontSize: '0.82rem'
    }}>
      <div style={{ color: '#94a3b8', marginBottom: 4 }}>{label}</div>
      <div style={{ color: moodColor(score), fontWeight: 700, fontSize: '1rem' }}>
        {score}/10
      </div>
    </div>
  );
}

export default function FutureMood() {
  const navigate = useNavigate();
  const [prediction, setPrediction] = useState(null);
  const [insights, setInsights]     = useState(null);
  const [history, setHistory]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [storing, setStoring]       = useState(false);
  const [activeTab, setActiveTab]   = useState('prediction');
  const [storeForm, setStoreForm]   = useState({
    mood_score: 5, mood_label: 'Neutral', prediction: 'Normal'
  });
  const [storeMsg, setStoreMsg]     = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [predRes, insRes, histRes] = await Promise.all([
        api.get('/api/lstm/predict').catch(() => null),
        api.get('/api/lstm/insights').catch(() => null),
        api.get('/api/lstm/history').catch(() => null),
      ]);
      if (predRes) setPrediction(predRes.data);
      if (insRes)  setInsights(insRes.data);
      if (histRes) setHistory(histRes.data.history || []);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleStore = async (e) => {
    e.preventDefault();
    setStoring(true);
    try {
      await api.post('/api/lstm/store', storeForm);
      setStoreMsg('✅ Today\'s data saved! Your Digital Twin is learning...');
      setTimeout(() => { setStoreMsg(''); loadData(); }, 2000);
    } catch (err) {
      setStoreMsg('❌ Could not save. Make sure backend is running.');
    }
    setStoring(false);
  };

  // Chart data for 7-day forecast
  const forecastData = prediction?.next_7_days?.map(d => ({
    day: d.day,
    score: d.predicted_score,
    label: d.predicted_label
  })) || [];

  // History chart data
  const historyChartData = [...history].reverse().map((h, i) => ({
    day: h.date?.slice(5) || `Day ${i+1}`,
    score: parseFloat(h.mood_score) || 5
  }));

  const TABS = [
    { id: 'prediction', label: '🔮 Future Prediction' },
    { id: 'insights',   label: '💡 Insights' },
    { id: 'history',    label: '📊 History' },
    { id: 'log',        label: '📝 Log Today' },
  ];

  return (
    <div className="page-container fade-in" style={{ maxWidth: 960, position: 'relative', zIndex: 1 }}>
      {/* ─── Header ──────────────────────────────────────────────────── */}
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div className="badge badge-purple" style={{ marginBottom: '0.75rem', display: 'inline-flex', gap: '0.4rem' }}>
          <Sparkle /> Emotional Digital Twin
        </div>
        <h1>Future Mood <span style={{ color: 'var(--primary-light)' }}>Prediction</span></h1>
        <p>Deep learning analyzes your emotional patterns to predict future states — proactive, not reactive</p>
      </div>

      {/* ─── Model Status Banner ─────────────────────────────────────── */}
      {!loading && prediction && (
        <div style={{
          background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: 10, padding: '0.7rem 1rem', marginBottom: '1.5rem',
          display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.82rem'
        }}>
          <span>🤖</span>
          <span style={{ color: 'var(--text-secondary)' }}>
            Model: <strong style={{ color: 'var(--primary-light)' }}>{prediction.model_type || 'Pattern Analysis'}</strong>
            &nbsp;·&nbsp; Data Points: <strong style={{ color: 'var(--primary-light)' }}>{prediction.data_points_used || 0}</strong>
            &nbsp;·&nbsp; Confidence: <strong style={{ color: 'var(--primary-light)' }}>{prediction.confidence || 0}%</strong>
          </span>
          {(!prediction.data_points_used || prediction.data_points_used < 7) && (
            <span style={{ marginLeft: 'auto', color: '#fbbf24', fontSize: '0.78rem' }}>
              ⚡ Log daily to improve accuracy!
            </span>
          )}
        </div>
      )}

      {/* ─── Tabs ────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {TABS.map(t => (
          <button key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              padding: '0.55rem 1.1rem', borderRadius: 8, border: 'none',
              background: activeTab === t.id ? 'var(--primary)' : 'var(--bg-card)',
              color: activeTab === t.id ? 'white' : 'var(--text-secondary)',
              fontWeight: activeTab === t.id ? 700 : 500,
              cursor: 'pointer', fontSize: '0.85rem', transition: 'all 0.2s',
              fontFamily: 'Inter, sans-serif'
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="spinner" />
          <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Analyzing your emotional patterns...</p>
        </div>
      ) : (
        <>
          {/* ─── TAB: Future Prediction ──────────────────────────────── */}
          {activeTab === 'prediction' && prediction && (
            <div className="fade-in">
              {/* Main Prediction Card */}
              <div className="glass-card" style={{
                marginBottom: '1.5rem',
                background: `linear-gradient(135deg, var(--bg-card), rgba(99,102,241,0.05))`,
                borderColor: `${moodColor(prediction.predicted_mood_score)}40`
              }}>
                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {/* Big Score */}
                  <div style={{ textAlign: 'center', minWidth: 140 }}>
                    <div style={{
                      fontSize: '4rem', fontWeight: 900,
                      color: moodColor(prediction.predicted_mood_score),
                      fontFamily: 'Poppins, sans-serif', lineHeight: 1
                    }}>
                      {prediction.predicted_mood_score}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>out of 10</div>
                    <div style={{
                      marginTop: '0.5rem', padding: '0.3rem 1rem',
                      background: `${moodColor(prediction.predicted_mood_score)}20`,
                      borderRadius: 99, color: moodColor(prediction.predicted_mood_score),
                      fontWeight: 700, fontSize: '0.85rem', display: 'inline-block'
                    }}>
                      {prediction.predicted_label}
                    </div>
                  </div>

                  {/* Details */}
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Prediction for <strong style={{ color: 'var(--text-primary)' }}>{prediction.prediction_for}</strong>
                    </div>

                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                      {[
                        { label: 'Stress Risk', val: `${prediction.stress_probability}%`, color: prediction.stress_probability > 50 ? '#f87171' : '#34d399' },
                        { label: 'Trend', val: prediction.trend, color: prediction.trend === 'improving' ? '#34d399' : prediction.trend === 'declining' ? '#f87171' : '#94a3b8' },
                        { label: 'Confidence', val: `${prediction.confidence}%`, color: 'var(--primary-light)' },
                      ].map(({ label, val, color }) => (
                        <div key={label}>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{label}</div>
                          <div style={{ color, fontWeight: 700, fontSize: '0.95rem' }}>{val}</div>
                        </div>
                      ))}
                    </div>

                    {/* Message */}
                    <div style={{
                      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 8, padding: '0.85rem', fontSize: '0.875rem',
                      color: 'var(--text-secondary)', lineHeight: 1.6
                    }}>
                      {prediction.message}
                    </div>
                  </div>
                </div>
              </div>

              {/* 7-Day Forecast Chart */}
              {forecastData.length > 0 && (
                <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ marginBottom: '1.25rem' }}>📈 7-Day Mood Forecast</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={forecastData}>
                      <defs>
                        <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="day" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 10]} stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="score" stroke="#818cf8" strokeWidth={2.5}
                        fill="url(#moodGrad)" dot={{ fill: '#818cf8', r: 4 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    {forecastData.map((d, i) => (
                      <div key={i} style={{
                        flex: 1, minWidth: 60, textAlign: 'center',
                        padding: '0.5rem', background: `${moodColor(d.score)}12`,
                        borderRadius: 8, border: `1px solid ${moodColor(d.score)}30`
                      }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{d.day}</div>
                        <div style={{ fontWeight: 700, color: moodColor(d.score), fontSize: '0.9rem' }}>{d.score}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: 2 }}>{d.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {prediction.suggestions?.length > 0 && (
                <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ marginBottom: '1rem' }}>🎯 Proactive Suggestions for Tomorrow</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {prediction.suggestions.map((s, i) => (
                      <div key={i} style={{
                        display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                        padding: '0.75rem', background: 'rgba(255,255,255,0.02)',
                        borderRadius: 8, border: '1px solid var(--border)',
                        fontSize: '0.875rem', color: 'var(--text-secondary)'
                      }}>
                        <span style={{ color: 'var(--primary-light)', fontWeight: 700 }}>{i + 1}.</span>
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Log Today CTA */}
              <div style={{ textAlign: 'center', padding: '1rem' }}>
                <button className="btn btn-primary" onClick={() => setActiveTab('log')} style={{ marginRight: '0.75rem' }}>
                  📝 Log Today's Mood
                </button>
                <button className="btn btn-outline" onClick={loadData}>🔄 Refresh Prediction</button>
              </div>
            </div>
          )}

          {/* ─── TAB: Insights ───────────────────────────────────────── */}
          {activeTab === 'insights' && insights && (
            <div className="fade-in">
              {/* Stats Row */}
              <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
                {[
                  { label: 'Avg Mood', val: insights.average_score ? `${insights.average_score}/10` : 'N/A', color: insights.average_score >= 7 ? '#34d399' : insights.average_score >= 5 ? '#60a5fa' : '#f87171' },
                  { label: 'Day Streak', val: `${insights.streak || 0} 🔥`, color: '#f59e0b' },
                  { label: 'Trend', val: insights.trend || 'N/A', color: insights.trend === 'improving' ? '#34d399' : insights.trend === 'declining' ? '#f87171' : '#94a3b8' },
                  { label: 'Common State', val: insights.most_common_state || 'N/A', color: 'var(--primary-light)' },
                ].map(({ label, val, color }) => (
                  <div key={label} className="glass-card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color, fontFamily: 'Poppins, sans-serif' }}>{val}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Insights List */}
              <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>🧠 Your Emotional Insights</h3>
                {insights.insights?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                    {insights.insights.map((ins, i) => (
                      <InsightBadge key={i} type={ins.type} text={ins.text} />
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {insights.message || 'Log more data to unlock insights!'}
                  </p>
                )}
              </div>

              {/* Best & Worst Day */}
              {(insights.best_day || insights.worst_day) && (
                <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
                  {insights.best_day && (
                    <div className="glass-card" style={{ borderColor: 'rgba(52,211,153,0.3)' }}>
                      <div style={{ color: '#34d399', fontWeight: 700, marginBottom: '0.5rem' }}>🌟 Best Day</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{insights.best_day.date}</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#34d399' }}>{insights.best_day.mood_score}/10</div>
                      <div className="badge badge-mint" style={{ marginTop: '0.5rem' }}>{insights.best_day.mood_label}</div>
                    </div>
                  )}
                  {insights.worst_day && (
                    <div className="glass-card" style={{ borderColor: 'rgba(248,113,113,0.3)' }}>
                      <div style={{ color: '#f87171', fontWeight: 700, marginBottom: '0.5rem' }}>💙 Challenging Day</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{insights.worst_day.date}</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f87171' }}>{insights.worst_day.mood_score}/10</div>
                      <div className="badge badge-danger" style={{ marginTop: '0.5rem' }}>{insights.worst_day.mood_label}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ─── TAB: History ────────────────────────────────────────── */}
          {activeTab === 'history' && (
            <div className="fade-in">
              {historyChartData.length > 0 ? (
                <>
                  <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1.25rem' }}>📅 Mood History (Past 30 Days)</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={historyChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="day" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                        <YAxis domain={[0, 10]} stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Line type="monotone" dataKey="score" stroke="var(--mint)" strokeWidth={2.5}
                          dot={{ fill: 'var(--mint)', r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="glass-card">
                    <h3 style={{ marginBottom: '1rem' }}>📋 Daily Log</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 400, overflowY: 'auto' }}>
                      {history.map((h, i) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: '1rem',
                          padding: '0.75rem', background: 'rgba(255,255,255,0.02)',
                          borderRadius: 8, border: '1px solid var(--border)'
                        }}>
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', minWidth: 90 }}>{h.date}</div>
                          <div style={{ fontWeight: 700, color: moodColor(h.mood_score), minWidth: 50 }}>{h.mood_score}/10</div>
                          <div className="badge badge-blue" style={{ fontSize: '0.72rem' }}>{h.mood_label}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>{h.prediction}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
                  <h3 style={{ marginBottom: '0.5rem' }}>No history yet</h3>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    Start logging your daily mood to see patterns and predictions!
                  </p>
                  <button className="btn btn-primary" onClick={() => setActiveTab('log')}>📝 Log Today</button>
                </div>
              )}
            </div>
          )}

          {/* ─── TAB: Log Today ──────────────────────────────────────── */}
          {activeTab === 'log' && (
            <div className="fade-in">
              <div className="glass-card" style={{ maxWidth: 500, margin: '0 auto' }}>
                <h3 style={{ marginBottom: '0.5rem' }}>📝 Log Today's Emotional State</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                  Feed your Digital Twin daily to improve prediction accuracy 🤖
                </p>

                <form onSubmit={handleStore}>
                  <div className="form-group">
                    <label className="form-label">Mood Score (1 = Struggling, 10 = Thriving)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <input type="range" min="1" max="10" step="0.5"
                        value={storeForm.mood_score}
                        onChange={e => setStoreForm(f => ({ ...f, mood_score: parseFloat(e.target.value) }))}
                        style={{ flex: 1, accentColor: moodColor(storeForm.mood_score) }} />
                      <div style={{
                        minWidth: 48, height: 48, borderRadius: 99, display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        background: `${moodColor(storeForm.mood_score)}20`,
                        color: moodColor(storeForm.mood_score), fontWeight: 800, fontSize: '1.1rem'
                      }}>
                        {storeForm.mood_score}
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Mood Label</label>
                    <select className="form-input"
                      value={storeForm.mood_label}
                      onChange={e => setStoreForm(f => ({ ...f, mood_label: e.target.value }))}>
                      {['Thriving', 'Good', 'Neutral', 'Low', 'Struggling'].map(l => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Current Mental State</label>
                    <select className="form-input"
                      value={storeForm.prediction}
                      onChange={e => setStoreForm(f => ({ ...f, prediction: e.target.value }))}>
                      {['Normal', 'Stress', 'Anxiety', 'Depression'].map(l => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>

                  {storeMsg && (
                    <div className={`alert ${storeMsg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>
                      {storeMsg}
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary btn-full" disabled={storing}>
                    {storing ? '⏳ Saving...' : '💾 Save Today\'s Data'}
                  </button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    🌅 Come back tomorrow for updated predictions!
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
        select.form-input { cursor: pointer; }
      `}</style>
    </div>
  );
}
