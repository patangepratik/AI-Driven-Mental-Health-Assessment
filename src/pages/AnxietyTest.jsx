import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const GAD7_QUESTIONS = [
  "Feeling nervous, anxious, or on edge?",
  "Not being able to stop or control worrying?",
  "Worrying too much about different things?",
  "Trouble relaxing?",
  "Being so restless that it is hard to sit still?",
  "Becoming easily annoyed or irritable?",
  "Feeling afraid, as if something awful might happen?"
];

const OPTIONS = ["Not at all", "Several days", "More than half the days", "Nearly every day"];

const SEVERITY_INFO = [
  { max: 4,  level: "Minimal",  color: "#10d9b2", emoji: "✅", desc: "Minimal anxiety. Your stress levels appear manageable." },
  { max: 9,  level: "Mild",     color: "#38bdf8", emoji: "🔵", desc: "Mild anxiety. Mindfulness and breathing exercises can help." },
  { max: 14, level: "Moderate", color: "#f59e0b", emoji: "🟡", desc: "Moderate anxiety. Consider speaking with a counselor." },
  { max: 21, level: "Severe",   color: "#ef4444", emoji: "🔴", desc: "Severe anxiety. Professional help is strongly recommended." },
];

function getSeverity(score) {
  return SEVERITY_INFO.find(s => score <= s.max) || SEVERITY_INFO[SEVERITY_INFO.length - 1];
}

export default function AnxietyTest() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState(Array(7).fill(null));
  const [result, setResult] = useState(null);

  const answered = answers.filter(a => a !== null).length;
  const total = answers.reduce((s, a) => s + (a ?? 0), 0);

  const handleSelect = (qi, val) => {
    const copy = [...answers];
    copy[qi] = val;
    setAnswers(copy);
  };

  const handleSubmit = () => {
    if (answered < 7) return;
    const severity = getSeverity(total);
    setResult({ score: total, severity });
    api.post('/api/assessment/save', {
      type: 'GAD-7', score: total, severity: severity.level,
      prediction: total >= 10 ? 'Anxiety' : 'Normal', symptoms: [], coping_tips: []
    }).catch(() => {});
  };

  return (
    <div className="page-container fade-in" style={{ maxWidth: '760px', position: 'relative', zIndex: 1 }}>
      <div className="bg-orb bg-orb-1" />
      <div className="page-header">
        <div className="badge badge-warning" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>GAD-7 Assessment</div>
        <h1>Anxiety Screening</h1>
        <p>Clinically validated Generalized Anxiety Disorder assessment • ~2 minutes</p>
      </div>

      {!result ? (
        <>
          <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1.25rem 1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Progress</span>
              <span style={{ fontWeight: 700, color: 'var(--warning)' }}>{answered}/7 answered</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${(answered / 7) * 100}%`, background: 'linear-gradient(90deg, var(--warning), var(--blue-accent))' }} />
            </div>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            Over the last 2 weeks, how often have you been bothered by the following?
          </p>

          {GAD7_QUESTIONS.map((q, qi) => (
            <div key={qi} className="question-card">
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                <span style={{ background: 'rgba(245,158,11,0.2)', color: 'var(--warning)', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>{qi + 1}</span>
                <p className="question-text" style={{ marginBottom: 0 }}>{q}</p>
              </div>
              <div className="option-grid">
                {OPTIONS.map((opt, oi) => (
                  <button key={oi} className={`option-btn ${answers[qi] === oi ? 'selected' : ''}`}
                    style={answers[qi] === oi ? { borderColor: 'var(--warning)', color: 'var(--warning)' } : {}}
                    onClick={() => handleSelect(qi, oi)}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 700, marginRight: '0.4rem' }}>{oi}</span>{opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button className="btn btn-full btn-lg" style={{ marginTop: '1rem', background: 'linear-gradient(135deg, var(--warning), #f97316)', color: '#0a0a12' }}
            onClick={handleSubmit} disabled={answered < 7}>
            {answered < 7 ? `Answer ${7 - answered} more` : '🧠 See Results'}
          </button>
        </>
      ) : (
        <div className="fade-in">
          <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 2rem', marginBottom: '1.5rem', borderColor: result.severity.color + '50' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{result.severity.emoji}</div>
            <h2 style={{ fontSize: '2.5rem', color: result.severity.color, fontFamily: 'Space Grotesk', marginBottom: '0.5rem' }}>{result.severity.level}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{result.severity.desc}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
              <span className="badge badge-warning">GAD-7 Score: {result.score}/21</span>
              <span className="badge" style={{ background: `${result.severity.color}20`, color: result.severity.color, border: `1px solid ${result.severity.color}40` }}>{result.severity.level} Anxiety</span>
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', height: '12px', marginBottom: '0.5rem' }}>
                {SEVERITY_INFO.map((s, i) => (
                  <div key={i} style={{ flex: 1, background: result.severity.level === s.level ? s.color : `${s.color}40` }} />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                <span>Minimal (0–4)</span><span>Mild (5–9)</span><span>Moderate (10–14)</span><span>Severe (15+)</span>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>🧘 Anxiety Coping Strategies</h3>
            <ul style={{ color: 'var(--text-secondary)', lineHeight: 2, paddingLeft: '1.25rem' }}>
              <li>Practice the <strong style={{ color: 'var(--text-primary)' }}>4-7-8 breathing technique</strong> daily</li>
              <li>Try <strong style={{ color: 'var(--text-primary)' }}>grounding</strong>: name 5 things you see, 4 you feel, 3 you hear</li>
              <li>Limit caffeine and sugar — they amplify anxiety symptoms</li>
              <li>Regular aerobic exercise reduces anxiety by up to 50%</li>
              {result.score >= 10 && <li>Consider <strong style={{ color: 'var(--purple-light)' }}>Cognitive Behavioural Therapy (CBT)</strong> with a professional</li>}
            </ul>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={() => { setAnswers(Array(7).fill(null)); setResult(null); }}>🔄 Retake</button>
            <button className="btn btn-primary" onClick={() => navigate('/chatbot')}>💬 Talk to AI</button>
            <button className="btn btn-mint" onClick={() => navigate('/doctors')}>Find Doctors →</button>
          </div>
        </div>
      )}
    </div>
  );
}
