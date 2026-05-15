import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const EMOTIONAL_MSGS = {
  Minimal:          { emoji: '🌟', headline: "You're doing wonderfully! 🌟", body: "Your mental wellness is strong! Keep nurturing yourself — consistent self-care is the secret. Share your light with someone today 😊", affirmation: "Keep being the wonderful human you are! 💚" },
  Mild:             { emoji: '💙', headline: "You're stronger than you know 💙", body: "A little low is okay — even the mightiest trees sway in the wind. Try one small act of self-care today. You deserve it, truly.", affirmation: "Every small step matters. Keep going! 🌿" },
  Moderate:         { emoji: '🌸', headline: "Hey, someone cares about you ❤️", body: "Don't be sad… You did something brave by taking this test today. You are loved more than you know. Let's take one step forward together 🤗", affirmation: "You are stronger than your hardest day. 💙" },
  'Moderately Severe': { emoji: '💜', headline: "You matter so much 💜", body: "You're going through something real, and that takes courage to acknowledge. Please reach out — to a friend, a counselor, or our AI chatbot. You don't have to carry this alone.", affirmation: "The bravest thing is asking for help. 🦋" },
  Severe:           { emoji: '🤗', headline: "You are not alone — ever 🤗", body: "This result matters, and so do you. Professional support can change everything. You've already taken the first brave step. We're right here with you.", affirmation: "Reaching out is an act of courage. We're proud of you. 💙" },
};

const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things?",
  "Feeling down, depressed, or hopeless?",
  "Trouble falling or staying asleep, or sleeping too much?",
  "Feeling tired or having little energy?",
  "Poor appetite or overeating?",
  "Feeling bad about yourself — or that you are a failure or have let yourself or your family down?",
  "Trouble concentrating on things, such as reading the newspaper or watching television?",
  "Moving or speaking so slowly that others could have noticed? Or the opposite — being so fidgety that you've been moving more than usual?",
  "Thoughts that you would be better off dead, or thoughts of hurting yourself?"
];

const OPTIONS = ["Not at all", "Several days", "More than half the days", "Nearly every day"];

const SEVERITY_INFO = [
  { max: 4,  level: "Minimal",           color: "#10d9b2", emoji: "✅", desc: "Your depression symptoms are minimal. Maintain healthy habits!" },
  { max: 9,  level: "Mild",              color: "#38bdf8", emoji: "🔵", desc: "Mild depression detected. Consider lifestyle improvements and monitoring." },
  { max: 14, level: "Moderate",          color: "#f59e0b", emoji: "🟡", desc: "Moderate depression. Speaking to a counselor is recommended." },
  { max: 19, level: "Moderately Severe", color: "#f97316", emoji: "🟠", desc: "Moderately severe depression. Please consult a mental health professional." },
  { max: 27, level: "Severe",            color: "#ef4444", emoji: "🔴", desc: "Severe depression. Immediate professional help is strongly recommended." },
];

function getSeverity(score) {
  return SEVERITY_INFO.find(s => score <= s.max) || SEVERITY_INFO[SEVERITY_INFO.length - 1];
}

export default function DepressionTest() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState(Array(9).fill(null));
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const total = answers.reduce((s, a) => s + (a ?? 0), 0);
  const answered = answers.filter(a => a !== null).length;
  const progress = (answered / 9) * 100;

  const handleSelect = (qIdx, val) => {
    const copy = [...answers];
    copy[qIdx] = val;
    setAnswers(copy);
  };

  const handleSubmit = () => {
    if (answered < 9) return;
    const severity = getSeverity(total);
    const prediction = total >= 10 ? 'Depression' : 'Normal';
    setResult({ score: total, severity, prediction });

    api.post('/api/assessment/save', {
      type: 'PHQ-9', score: total, severity: severity.level,
      prediction, symptoms: [], coping_tips: []
    }).catch(() => {});

    // Store in LSTM Digital Twin
    const moodScore = parseFloat(Math.max(1, Math.min(10, 10 - (total / 27) * 9)).toFixed(1));
    api.post('/api/lstm/store', {
      mood_score: moodScore, mood_label: severity.level,
      symptoms: [], prediction, phq9_score: total, gad7_score: 0
    }).catch(() => {});
  };

  return (
    <div className="page-container fade-in" style={{ maxWidth: '760px', position: 'relative', zIndex: 1 }}>
      <div className="bg-orb bg-orb-1" />

      <div className="page-header">
        <div className="badge badge-danger" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>PHQ-9 Assessment</div>
        <h1>Depression Screening</h1>
        <p>Clinically validated • Takes ~2 minutes • Completely confidential</p>
      </div>

      {!result ? (
        <>
          {/* Progress */}
          <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1.25rem 1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Progress</span>
              <span style={{ fontWeight: 700, color: 'var(--purple-light)' }}>{answered}/9 answered</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            Over the last 2 weeks, how often have you been bothered by any of the following problems?
          </p>

          {PHQ9_QUESTIONS.map((q, qi) => (
            <div key={qi} className="question-card">
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                <span style={{ background: 'rgba(124,58,237,0.2)', color: 'var(--purple-light)', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>{qi + 1}</span>
                <p className="question-text" style={{ marginBottom: 0 }}>{q}</p>
              </div>
              <div className="option-grid">
                {OPTIONS.map((opt, oi) => (
                  <button key={oi} className={`option-btn ${answers[qi] === oi ? 'selected' : ''}`} onClick={() => handleSelect(qi, oi)}>
                    <span style={{ color: answers[qi] === oi ? 'var(--purple-light)' : 'var(--text-muted)', fontWeight: 700, marginRight: '0.4rem' }}>{oi}</span>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button
            className="btn btn-primary btn-full btn-lg"
            style={{ marginTop: '1rem' }}
            onClick={handleSubmit}
            disabled={answered < 9}
          >
            {answered < 9 ? `Answer ${9 - answered} more question${9 - answered !== 1 ? 's' : ''}` : '🧠 Get My Results'}
          </button>
        </>
      ) : (
        /* ─── Result ───────────────────────────────────── */
        <div className="fade-in">
          <div className="glass-card result-card" style={{ textAlign: 'center', padding: '3rem 2rem', marginBottom: '1.5rem', borderColor: result.severity.color + '50' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{result.severity.emoji}</div>
            <h2 style={{ fontSize: '2.5rem', color: result.severity.color, fontFamily: 'Space Grotesk', marginBottom: '0.5rem' }}>
              {result.severity.level}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '1.5rem' }}>{result.severity.desc}</p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
              <span className="badge badge-purple">PHQ-9 Score: {result.score}/27</span>
              <span className="badge" style={{ background: `${result.severity.color}20`, color: result.severity.color, border: `1px solid ${result.severity.color}40` }}>
                {result.severity.level} Depression
              </span>
            </div>

            {/* Severity Scale */}
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', height: '12px', marginBottom: '0.5rem' }}>
                {SEVERITY_INFO.map((s, i) => (
                  <div key={i} style={{ flex: 1, background: result.severity.level === s.level ? s.color : `${s.color}40` }} />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                <span>Minimal (0–4)</span><span>Mild (5–9)</span><span>Moderate (10–14)</span><span>Mod. Severe (15–19)</span><span>Severe (20+)</span>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>💡 What's Next?</h3>
            {result.score >= 10 ? (
              <ul style={{ color: 'var(--text-secondary)', lineHeight: 2, paddingLeft: '1.25rem' }}>
                <li>Talk to a mental health professional — check our <strong style={{ color: 'var(--primary-light)' }}>Doctors</strong> page</li>
                <li>Try the AI Chatbot for immediate emotional support</li>
                <li>Take the GAD-7 anxiety test for a full picture</li>
                <li>Log your mood daily to track progress</li>
              </ul>
            ) : (
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                Your score suggests minimal depression. Keep maintaining healthy habits: regular exercise,
                good sleep, social connections, and check in weekly with our mood tracker.
              </p>
            )}
          </div>

          {/* Emotional Intelligence Card */}
          {EMOTIONAL_MSGS[result.severity.level] && (() => {
            const em = EMOTIONAL_MSGS[result.severity.level];
            return (
              <div style={{
                background: `linear-gradient(135deg, rgba(99,102,241,0.08), var(--bg-card))`,
                border: `1px solid ${result.severity.color}40`,
                borderRadius: 16, padding: '2rem', marginBottom: '1.5rem', textAlign: 'center'
              }}>
                <div style={{ fontSize: '3.5rem', marginBottom: '0.75rem' }}>{em.emoji}</div>
                <h2 style={{ fontSize: '1.3rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>{em.headline}</h2>
                <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.8, maxWidth: 500, margin: '0 auto 1rem' }}>"{em.body}"</p>
                <div style={{
                  display: 'inline-block', padding: '0.4rem 1.25rem',
                  background: `${result.severity.color}15`, borderRadius: 99,
                  color: result.severity.color, fontWeight: 600, fontSize: '0.875rem', marginBottom: '1rem'
                }}>
                  {em.affirmation}
                </div>
              </div>
            );
          })()}

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={() => { setAnswers(Array(9).fill(null)); setResult(null); }}>
              🔄 Retake Test
            </button>
            <button className="btn btn-primary" onClick={() => navigate('/symptoms')}>
              Check Symptoms →
            </button>
            <button className="btn btn-mint" onClick={() => navigate('/doctors')}>
              Find Doctors →
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/future-mood')}>
              🔮 Future Prediction
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
