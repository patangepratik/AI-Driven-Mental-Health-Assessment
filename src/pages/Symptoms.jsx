import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Activity } from 'lucide-react';
import MoodBooster from '../components/MoodBooster';

const ALL_SYMPTOMS = [
  { id: "sadness",              label: "Sadness",                emoji: "😢" },
  { id: "insomnia",             label: "Insomnia",               emoji: "🌙" },
  { id: "fatigue",              label: "Fatigue",                emoji: "😴" },
  { id: "overthinking",         label: "Overthinking",           emoji: "🌀" },
  { id: "panic_attacks",        label: "Panic Attacks",          emoji: "💓" },
  { id: "mood_swings",          label: "Mood Swings",            emoji: "🎭" },
  { id: "irritability",         label: "Irritability",           emoji: "😠" },
  { id: "hopelessness",         label: "Hopelessness",           emoji: "🌑" },
  { id: "concentration_issues", label: "Concentration Issues",   emoji: "🧩" },
  { id: "social_withdrawal",    label: "Social Withdrawal",      emoji: "🚪" },
  { id: "appetite_changes",     label: "Appetite Changes",       emoji: "🍽️" },
  { id: "worthlessness",        label: "Worthlessness",          emoji: "💔" },
  { id: "loss_of_interest",     label: "Loss of Interest",       emoji: "🎭" },
  { id: "restlessness",         label: "Restlessness",           emoji: "🏃" },
  { id: "palpitations",         label: "Palpitations",           emoji: "💗" },
  { id: "sweating",             label: "Sweating",               emoji: "💧" },
  { id: "trembling",            label: "Trembling",              emoji: "〰️" },
  { id: "shortness_of_breath",  label: "Shortness of Breath",    emoji: "💨" },
  { id: "dizziness",            label: "Dizziness",              emoji: "😵" },
  { id: "muscle_tension",       label: "Muscle Tension",         emoji: "💪" },
  { id: "avoidance",            label: "Avoidance",              emoji: "🚫" },
  { id: "nightmares",           label: "Nightmares",             emoji: "👻" },
  { id: "low_self_esteem",      label: "Low Self-Esteem",        emoji: "📉" },
  { id: "emotional_numbness",   label: "Emotional Numbness",     emoji: "🫥" },
  { id: "suicidal_thoughts",    label: "Suicidal Thoughts",      emoji: "⚠️", critical: true },
];

const PREDICTION_COLORS = { Depression: '#f472b6', Anxiety: '#f59e0b', Stress: '#38bdf8', Normal: '#10d9b2' };

// ─── Emotional Intelligence Card ───────────────────────────────────────────────
function EmotionalCard({ emotionalMessage, revisitMessage, prediction }) {
  const [revisitSaved, setRevisitSaved] = useState(false);

  const handleRevisit = () => {
    setRevisitSaved(true);
    // Store a reminder in localStorage
    localStorage.setItem('mindguard_revisit', JSON.stringify({
      date: new Date().toISOString(),
      prediction,
      message: revisitMessage
    }));
  };

  if (!emotionalMessage) return null;

  const glowColors = {
    Depression: 'rgba(244,114,182,0.15)',
    Anxiety: 'rgba(245,158,11,0.12)',
    Stress: 'rgba(56,189,248,0.12)',
    Normal: 'rgba(16,217,178,0.12)'
  };

  return (
    <div style={{
      background: `linear-gradient(135deg, ${glowColors[prediction] || 'rgba(99,102,241,0.1)'}, var(--bg-card))`,
      border: `1px solid ${PREDICTION_COLORS[prediction] || 'var(--primary)'}40`,
      borderRadius: 16,
      padding: '2rem',
      marginBottom: '1.5rem',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative emoji */}
      <div style={{ fontSize: '4rem', marginBottom: '0.75rem', lineHeight: 1 }}>
        {emotionalMessage.emoji}
      </div>

      {/* Headline */}
      <h2 style={{
        fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)',
        marginBottom: '1rem', lineHeight: 1.3
      }}>
        {emotionalMessage.headline}
      </h2>

      {/* Body message */}
      <p style={{
        color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.8,
        maxWidth: '600px', margin: '0 auto 1.25rem', fontStyle: 'italic'
      }}>
        "{emotionalMessage.body}"
      </p>

      {/* Affirmation */}
      <div style={{
        display: 'inline-block', padding: '0.5rem 1.5rem',
        background: `${PREDICTION_COLORS[prediction] || 'var(--primary)'}15`,
        border: `1px solid ${PREDICTION_COLORS[prediction] || 'var(--primary)'}30`,
        borderRadius: 99, color: PREDICTION_COLORS[prediction] || 'var(--primary-light)',
        fontWeight: 600, fontSize: '0.9rem', marginBottom: '1.5rem'
      }}>
        {emotionalMessage.affirmation}
      </div>

      {/* Come Back Tomorrow button */}
      <div>
        {!revisitSaved ? (
          <button
            className="btn"
            onClick={handleRevisit}
            style={{
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
              color: 'white', padding: '0.75rem 2rem', fontSize: '0.95rem',
              borderRadius: 99, border: 'none', cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
              transition: 'all 0.3s'
            }}>
            🌅 Come back tomorrow
          </button>
        ) : (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            color: '#34d399', fontWeight: 600, fontSize: '0.9rem',
            background: 'rgba(52,211,153,0.1)', padding: '0.6rem 1.5rem',
            borderRadius: 99, border: '1px solid rgba(52,211,153,0.25)'
          }}>
            ✅ See you tomorrow! {revisitMessage?.split('.')[0]}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Symptoms() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);
  const [phq9, setPhq9] = useState(0);
  const [gad7, setGad7] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggle = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const handlePredict = async () => {
    if (selected.length === 0) { setError('Please select at least one symptom.'); return; }
    setLoading(true); setError('');
    try {
      const res = await api.post('/api/predict', { symptoms: selected, phq9_score: phq9, gad7_score: gad7 });
      setResult(res.data);
      // Save to history
      api.post('/api/assessment/save', {
        type: 'Symptom Check',
        score: phq9 + gad7,
        severity: res.data.severity,
        prediction: res.data.prediction,
        symptoms: selected,
        coping_tips: res.data.coping_tips
      }).catch(() => {});
      // Also store in LSTM data for Digital Twin
      const moodMap = { Normal: 8, Stress: 4, Anxiety: 4, Depression: 2 };
      api.post('/api/lstm/store', {
        mood_score: moodMap[res.data.prediction] || 5,
        mood_label: res.data.prediction === 'Normal' ? 'Good' : res.data.severity || 'Neutral',
        symptoms: selected,
        prediction: res.data.prediction,
        phq9_score: phq9,
        gad7_score: gad7
      }).catch(() => {});
    } catch (e) {
      setError(e.response?.data?.error || 'Prediction failed. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const color = result ? (PREDICTION_COLORS[result.prediction] || 'var(--accent)') : 'var(--accent)';

  return (
    <div className="page-container fade-in" style={{ position: 'relative', zIndex: 1 }}>
      <div className="bg-orb bg-orb-1" />
      <div className="page-header">
        <div className="badge badge-mint" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>
          <Activity size={13} /> ML-Powered Analysis
        </div>
        <h1>Symptom Checker</h1>
        <p>Select your symptoms and our AI will analyze and predict your mental health condition</p>
      </div>

      {!result ? (
        <>
          {/* Critical warning */}
          {selected.includes('suicidal_thoughts') && (
            <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
              ⚠️ If you're having thoughts of suicide, please call iCall: <strong>9152987821</strong> immediately. You are not alone. 💙
            </div>
          )}

          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h3>Select All Symptoms You're Experiencing</h3>
              {selected.length > 0 && (
                <span className="badge badge-mint">{selected.length} selected</span>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {ALL_SYMPTOMS.map(({ id, label, emoji, critical }) => (
                <button
                  key={id}
                  className={`symptom-chip ${selected.includes(id) ? 'active' : ''}`}
                  style={critical && selected.includes(id) ? { borderColor: 'var(--danger)', color: 'var(--danger)' } : {}}
                  onClick={() => toggle(id)}
                >
                  {emoji} {label}
                </button>
              ))}
            </div>
          </div>

          {/* Score inputs */}
          <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
            <div className="glass-card">
              <h4 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>PHQ-9 Score (if taken)</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <input type="range" min="0" max="27" value={phq9} onChange={e => setPhq9(+e.target.value)}
                  style={{ flex: 1, accentColor: 'var(--primary)' }} />
                <span style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--primary-light)', minWidth: '42px', textAlign: 'center' }}>{phq9}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>0 = Not taken / No depression  |  27 = Severe</div>
            </div>
            <div className="glass-card">
              <h4 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>GAD-7 Score (if taken)</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <input type="range" min="0" max="21" value={gad7} onChange={e => setGad7(+e.target.value)}
                  style={{ flex: 1, accentColor: 'var(--warning)' }} />
                <span style={{ fontWeight: 700, fontSize: '1.4rem', color: 'var(--warning)', minWidth: '42px', textAlign: 'center' }}>{gad7}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>0 = Not taken / No anxiety  |  21 = Severe</div>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button className="btn btn-mint btn-full btn-lg" onClick={handlePredict} disabled={loading || selected.length === 0}>
            {loading ? '🔄 Analyzing with AI...' : `🧠 Analyze ${selected.length > 0 ? `${selected.length} Symptoms` : 'Symptoms'}`}
          </button>
        </>
      ) : (
        /* ─── Result with Emotional Intelligence Layer ─────── */
        <div className="fade-in">
          {/* Clinical Result Card */}
          <div className="glass-card" style={{ textAlign: 'center', padding: '2.5rem 2rem', marginBottom: '1.5rem', borderColor: color + '50' }}>
            <h2 style={{ fontSize: '2.5rem', color, fontFamily: 'Poppins', marginBottom: '0.5rem' }}>
              {result.prediction}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Severity: <strong style={{ color }}>{result.severity}</strong> &nbsp;•&nbsp; Confidence: <strong style={{ color: 'var(--text-primary)' }}>{result.confidence}%</strong>
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              <span className="badge badge-mint">{result.symptoms_count} symptoms</span>
              <span className="badge badge-purple">PHQ-9: {result.phq9_score}</span>
              <span className="badge badge-warning">GAD-7: {result.gad7_score}</span>
            </div>
            <div className="glass-card" style={{ display: 'inline-flex', gap: '2rem', padding: '1rem 2rem', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Random Forest</div>
                <div style={{ fontWeight: 700, color: PREDICTION_COLORS[result.model_comparison?.random_forest] }}>{result.model_comparison?.random_forest}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Logistic Regression</div>
                <div style={{ fontWeight: 700, color: PREDICTION_COLORS[result.model_comparison?.logistic_regression] }}>{result.model_comparison?.logistic_regression}</div>
              </div>
            </div>
          </div>

          {/* 🆕 Emotional Intelligence Layer */}
          <EmotionalCard
            emotionalMessage={result.emotional_message}
            revisitMessage={result.daily_revisit_message}
            prediction={result.prediction}
          />

          {result.coping_tips?.length > 0 && (
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>💡 Personalized Coping Tips</h3>
              <ul style={{ color: 'var(--text-secondary)', lineHeight: 2.2, paddingLeft: '1.25rem' }}>
                {result.coping_tips.map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </div>
          )}

          {/* 🆕 Mood Booster Section */}
          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <MoodBooster />
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={() => setResult(null)}>🔄 Check Again</button>
            <button className="btn btn-primary" onClick={() => navigate('/chatbot')}>💬 Chat with AI</button>
            <button className="btn btn-mint" onClick={() => navigate(`/doctors?condition=${result.prediction}`)}>Find Doctors</button>
            <button className="btn btn-outline" onClick={() => navigate('/future-mood')}>🔮 See Future Prediction</button>
          </div>
        </div>
      )}
    </div>
  );
}
