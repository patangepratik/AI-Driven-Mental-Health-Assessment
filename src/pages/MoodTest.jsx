import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import MoodBooster from '../components/MoodBooster';

const MOOD_QUESTIONS = [
  { q: "How are you feeling right now?", options: ["😄 Great", "🙂 Good", "😐 Neutral", "😔 Low", "😢 Very low"] },
  { q: "How is your energy level today?", options: ["⚡ Very high", "🔋 Good", "💤 Average", "😴 Tired", "😫 Exhausted"] },
  { q: "How are your social connections feeling?", options: ["🤗 Very connected", "😊 Connected", "🤷 Neutral", "😶 Distant", "😞 Isolated"] },
  { q: "How are you handling stress today?", options: ["💪 Very well", "✌️ Okay", "😤 Struggling", "😰 Hard time", "🆘 Overwhelmed"] },
  { q: "Overall, how would you rate your mental wellbeing?", options: ["⭐⭐⭐⭐⭐ Excellent", "⭐⭐⭐⭐ Good", "⭐⭐⭐ Okay", "⭐⭐ Poor", "⭐ Very poor"] },
];

const MOOD_RESULTS = [
  { maxScore: 5,  label: "Thriving",    color: "#34d399", emoji: "🌟", msg: "You're in a fantastic mental space! Keep up those healthy habits." },
  { maxScore: 10, label: "Good",        color: "#60a5fa", emoji: "😊", msg: "You're doing well overall. A few small boosts and you'll feel even better." },
  { maxScore: 15, label: "Neutral",     color: "#94a3b8", emoji: "😐", msg: "You're managing, but there's room to improve. Try some self-care today." },
  { maxScore: 20, label: "Low",         color: "#fbbf24", emoji: "💛", msg: "You could use some support today. Try chatting with our AI or a friend." },
  { maxScore: 25, label: "Struggling",  color: "#f87171", emoji: "💙", msg: "You seem to be having a tough time. Please reach out — you're not alone." },
];

function getMoodResult(score) {
  return MOOD_RESULTS.find(r => score <= r.maxScore) || MOOD_RESULTS[MOOD_RESULTS.length - 1];
}

export default function MoodTest() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState(Array(5).fill(null));
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const answered = answers.filter(a => a !== null).length;
  const score = answers.reduce((s, a) => s + (a ?? 0), 0);

  const handleSelect = (qi, val) => {
    const copy = [...answers];
    copy[qi] = val;
    setAnswers(copy);
  };

  const handleSubmit = async () => {
    if (answered < 5) return;
    const r = getMoodResult(score);
    setResult({ score, result: r });
    setSaving(true);
    try {
      await api.post('/api/mood', {
        mood_score: Math.round((1 - score / 25) * 10),
        mood_label: r.label,
        notes: ''
      });
    } catch (e) {}
    setSaving(false);
  };

  return (
    <div className="page-container fade-in" style={{ maxWidth: '720px', position: 'relative', zIndex: 1 }}>
      <div className="bg-orb bg-orb-1" />
      <div className="page-header">
        <div className="badge badge-blue" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>Quick Check-in</div>
        <h1>Mood Test</h1>
        <p>5 quick questions to understand your emotional state right now</p>
      </div>

      {!result ? (
        <>
          <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1.25rem 1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Progress</span>
              <span style={{ fontWeight: 700, color: 'var(--secondary)' }}>{answered}/5</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${(answered / 5) * 100}%`, background: 'linear-gradient(90deg, var(--secondary), var(--accent))' }} />
            </div>
          </div>

          {MOOD_QUESTIONS.map(({ q, options }, qi) => (
            <div key={qi} className="question-card">
              <p className="question-text">Q{qi + 1}. {q}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {options.map((opt, oi) => (
                  <button key={oi}
                    className={`option-btn ${answers[qi] === oi ? 'selected' : ''}`}
                    style={answers[qi] === oi ? { borderColor: 'var(--secondary)', color: 'var(--secondary)' } : {}}
                    onClick={() => handleSelect(qi, oi)}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button
            className="btn btn-full btn-lg"
            style={{ marginTop: '1rem', background: 'var(--primary)', color: 'white' }}
            onClick={handleSubmit} disabled={answered < 5 || saving}>
            {answered < 5 ? `${5 - answered} more to go` : '✨ See My Mood'}
          </button>
        </>
      ) : (
        <div className="fade-in">
          <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 2rem', marginBottom: '1.5rem', borderColor: result.result.color + '60' }}>
            <div style={{ fontSize: '5rem', marginBottom: '1rem', lineHeight: 1 }}>{result.result.emoji}</div>
            <h2 style={{ fontSize: '2.5rem', color: result.result.color, marginBottom: '0.5rem' }}>{result.result.label}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '400px', margin: '0 auto 1.5rem' }}>{result.result.msg}</p>
            <span className="badge badge-blue">Mood Score: {Math.round((1 - result.score / 25) * 10)}/10</span>
          </div>

          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <MoodBooster />
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={() => { setAnswers(Array(5).fill(null)); setResult(null); }}>🔄 Log Again</button>
            <button className="btn btn-primary" onClick={() => navigate('/chatbot')}>💬 Talk to AI</button>
          </div>
        </div>
      )}
    </div>
  );
}
