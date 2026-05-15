import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

// ─── Music tracks ───────────────────────────────────────────────────────────
const TRACKS = [
  { label: 'Calm Piano',  url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',  emoji: '🎹' },
  { label: 'Soft Melody', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',  emoji: '🎸' },
  { label: 'Ambient',     url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', emoji: '🌊' },
];

// ─── Breathing steps ──────────────────────────────────────────────────────────
const BREATH_STEPS = [
  { label: 'Inhale',  duration: 4, color: '#10d9b2', bg: 'rgba(16,217,178,0.15)', scale: 1.4 },
  { label: 'Hold',    duration: 4, color: '#38bdf8', bg: 'rgba(56,189,248,0.15)', scale: 1.4 },
  { label: 'Exhale',  duration: 4, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', scale: 1.0 },
];

// ─── Chatbot quick messages ───────────────────────────────────────────────────
const CHATBOT_QUICK = ['I feel anxious 😰', 'I need motivation 💪', 'Help me relax 🧘', 'I feel sad 😔'];

export default function MoodBooster() {
  const navigate = useNavigate();

  // ─── Active panel state ──────────────────────────────────────────────────────
  const [activePanel, setActivePanel] = useState(null); // 'music' | 'chat' | 'breathe' | 'walk'

  // ─── Shared toggle ───────────────────────────────────────────────────────────
  const togglePanel = (panel) => setActivePanel(prev => prev === panel ? null : panel);

  return (
    <div style={{ marginTop: '2rem' }}>
      <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>💡 Boost Your Mood Now</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
        Interactive tools to lift your spirits right now
      </p>

      {/* ─── 4 Action Cards ─────────────────────────────────────────────────── */}
      <div className="boost-grid">
        {[
          { id: 'music',   emoji: '🎵', label: 'Listen to Music',        sub: 'Play calming audio' },
          { id: 'chat',    emoji: '💬', label: 'Talk to AI Chatbot',      sub: 'Get instant support' },
          { id: 'breathe', emoji: '🧘', label: 'Breathing Exercise',      sub: 'Inhale · Hold · Exhale' },
          { id: 'walk',    emoji: '🚶', label: 'Take a Short Walk',        sub: '5–10 min activity' },
        ].map(({ id, emoji, label, sub }) => (
          <button
            key={id}
            className={`boost-card ${activePanel === id ? 'boost-card-active' : ''}`}
            onClick={() => togglePanel(id)}
          >
            <span className="boost-emoji">{emoji}</span>
            <span className="boost-label">{label}</span>
            <span className="boost-sub">{sub}</span>
          </button>
        ))}
      </div>

      {/* ─── Panels ─────────────────────────────────────────────────────────── */}
      {activePanel === 'music'   && <MusicPlayer />}
      {activePanel === 'chat'    && <ChatPanel navigate={navigate} />}
      {activePanel === 'breathe' && <BreathingPanel />}
      {activePanel === 'walk'    && <WalkPanel />}

      <style>{`
        .boost-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        @media (min-width: 600px) {
          .boost-grid { grid-template-columns: repeat(4, 1fr); }
        }
        .boost-card {
          display: flex; flex-direction: column; align-items: center; gap: 0.4rem;
          padding: 1.2rem 0.75rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.25s ease;
          font-family: 'Inter', sans-serif;
        }
        .boost-card:hover {
          background: rgba(124,58,237,0.12);
          border-color: var(--purple-light);
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(124,58,237,0.2);
        }
        .boost-card:active { transform: scale(0.96); }
        .boost-card-active {
          background: rgba(124,58,237,0.18) !important;
          border-color: var(--purple-primary) !important;
          box-shadow: 0 0 0 2px rgba(124,58,237,0.35) !important;
        }
        .boost-emoji { font-size: 1.8rem; }
        .boost-label { font-size: 0.82rem; font-weight: 700; color: var(--text-primary); text-align: center; }
        .boost-sub   { font-size: 0.7rem; color: var(--text-muted); text-align: center; }
      `}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   🎵  MUSIC PLAYER
═══════════════════════════════════════════════════════════════════ */
function MusicPlayer() {
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying]   = useState(false);
  const [volume, setVolume]     = useState(0.5);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  const track = TRACKS[trackIdx];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.loop   = true;
    const onTime = () => setProgress(audio.currentTime);
    const onLoad = () => setDuration(audio.duration);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onLoad);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onLoad);
    };
  }, [trackIdx]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (playing) { audio.pause(); setPlaying(false); }
    else { audio.play().catch(() => {}); setPlaying(true); }
  };

  const changeTrack = (idx) => {
    const audio = audioRef.current;
    audio.pause(); setPlaying(false); setProgress(0);
    setTrackIdx(idx);
    setTimeout(() => { audio.load(); audio.play().catch(() => {}); setPlaying(true); }, 100);
  };

  const seek = (e) => {
    const audio = audioRef.current;
    const val = parseFloat(e.target.value);
    audio.currentTime = val;
    setProgress(val);
  };

  const fmt = (s) => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

  return (
    <div className="panel-card fade-in">
      <audio ref={audioRef} src={track.url} preload="auto" />
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <span style={{ fontSize: '2rem' }}>🎵</span>
        <div>
          <div style={{ fontWeight: 700 }}>{track.emoji} {track.label}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Calming background music · Loop on</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>🔈</span>
          <input type="range" min="0" max="1" step="0.05" value={volume}
            onChange={e => setVolume(parseFloat(e.target.value))}
            style={{ width: '70px', accentColor: 'var(--purple-primary)' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>🔊</span>
        </div>
      </div>

      {/* Track selector */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {TRACKS.map((t, i) => (
          <button key={i}
            onClick={() => changeTrack(i)}
            className={`badge ${trackIdx === i ? 'badge-purple' : ''}`}
            style={{ cursor: 'pointer', border: '1px solid var(--border)', opacity: trackIdx === i ? 1 : 0.6 }}>
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {/* Progress */}
      <div style={{ marginBottom: '1rem' }}>
        <input type="range" min="0" max={duration || 1} step="0.5" value={progress}
          onChange={seek}
          style={{ width: '100%', accentColor: 'var(--mint)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          <span>{fmt(progress)}</span><span>{duration ? fmt(duration) : '–:––'}</span>
        </div>
      </div>

      {/* Play/Pause button */}
      <button className="btn btn-mint" onClick={togglePlay}
        style={{ fontSize: '1.1rem', padding: '0.7rem 2.5rem', display: 'block', margin: '0 auto' }}>
        {playing ? '⏸ Pause' : '▶️ Play Music'}
      </button>

      <style>{`.panel-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(124,58,237,0.3); border-radius: var(--radius-lg); padding: 1.5rem; margin-bottom: 1rem; animation: fadeIn 0.3s ease; }`}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   💬  CHATBOT PANEL
═══════════════════════════════════════════════════════════════════ */
function ChatPanel({ navigate }) {
  const [msgs, setMsgs]     = useState([{ role:'bot', text:'Hi! 👋 I\'m here to help. How are you feeling right now?' }]);
  const [input, setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    setMsgs(prev => [...prev, { role:'user', text: msg }]);
    setLoading(true);
    try {
      const res = await api.post('/api/chatbot', { message: msg });
      setMsgs(prev => [...prev, { role:'bot', text: res.data.response }]);
    } catch {
      setMsgs(prev => [...prev, { role:'bot', text: "I'm having trouble connecting. Please ensure the backend is running." }]);
    }
    setLoading(false);
  };

  return (
    <div className="panel-card fade-in">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
        <div style={{ fontWeight:700 }}>💬 Quick Chat</div>
        <button className="btn btn-mint btn-sm" onClick={() => navigate('/chatbot')}>Open Full Chat →</button>
      </div>

      {/* Quick prompts */}
      <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap', marginBottom:'0.75rem' }}>
        {CHATBOT_QUICK.map(q => (
          <button key={q} className="badge badge-purple" style={{ cursor:'pointer' }} onClick={() => send(q)}>{q}</button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ height:'220px', overflowY:'auto', background:'rgba(0,0,0,0.15)', borderRadius:'var(--radius-md)', padding:'0.75rem', marginBottom:'0.75rem' }}>
        {msgs.map((m,i) => (
          <div key={i} style={{ display:'flex', justifyContent: m.role==='user' ? 'flex-end':'flex-start', marginBottom:'0.6rem' }}>
            <div style={{
              maxWidth:'78%', padding:'0.6rem 0.9rem', borderRadius:'14px', fontSize:'0.85rem',
              background: m.role==='user' ? 'linear-gradient(135deg,var(--purple-primary),var(--purple-light))' : 'rgba(255,255,255,0.07)',
              border: m.role==='bot' ? '1px solid var(--border)' : 'none',
            }}>{m.text}</div>
          </div>
        ))}
        {loading && (
          <div style={{ display:'flex', gap:'4px', padding:'0.6rem' }}>
            {[0,1,2].map(i => <span key={i} style={{ width:7, height:7, background:'var(--purple-light)', borderRadius:'50%', display:'inline-block', animation:`bounce 1.2s ${i*0.2}s infinite` }} />)}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ display:'flex', gap:'0.5rem' }}>
        <input className="form-input" style={{ flex:1 }} placeholder="Type here…" value={input}
          onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==='Enter' && send()} />
        <button className="btn btn-primary btn-sm" onClick={() => send()} disabled={loading || !input.trim()}>Send</button>
      </div>
      <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)} }`}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   🧘  BREATHING EXERCISE
═══════════════════════════════════════════════════════════════════ */
function BreathingPanel() {
  const [running, setRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [cycles, setCycles]   = useState(0);
  const timerRef = useRef(null);

  const step = BREATH_STEPS[stepIdx];

  const start = () => { setRunning(true); setElapsed(0); setStepIdx(0); setCycles(0); };
  const stop  = () => { clearInterval(timerRef.current); setRunning(false); setElapsed(0); setStepIdx(0); };

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setElapsed(prev => {
        const next = prev + 0.1;
        if (next >= step.duration) {
          setStepIdx(si => {
            const nextStep = (si + 1) % BREATH_STEPS.length;
            if (nextStep === 0) setCycles(c => c + 1);
            return nextStep;
          });
          return 0;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(timerRef.current);
  }, [running, stepIdx, step.duration]);

  const progress = running ? (elapsed / step.duration) * 100 : 0;

  return (
    <div className="panel-card fade-in" style={{ textAlign:'center' }}>
      <div style={{ fontWeight:700, marginBottom:'0.25rem' }}>🧘 Box Breathing</div>
      <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginBottom:'1.5rem' }}>Inhale 4s · Hold 4s · Exhale 4s</div>

      {/* Animated circle */}
      <div style={{ display:'flex', justifyContent:'center', marginBottom:'1.5rem' }}>
        <div style={{
          width:'160px', height:'160px', borderRadius:'50%',
          background: running ? step.bg : 'rgba(255,255,255,0.05)',
          border: `4px solid ${running ? step.color : 'var(--border)'}`,
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
          transition:'all 0.5s ease',
          transform: running ? `scale(${step.scale})` : 'scale(1)',
          boxShadow: running ? `0 0 40px ${step.color}60` : 'none',
        }}>
          <div style={{ fontSize:'2rem' }}>{running ? step.label === 'Inhale' ? '🌬️' : step.label === 'Hold' ? '⏸️' : '💨' : '🧘'}</div>
          <div style={{ fontWeight:800, fontSize:'1.1rem', color: running ? step.color : 'var(--text-muted)' }}>
            {running ? step.label : 'Ready'}
          </div>
          {running && (
            <div style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--text-primary)' }}>
              {Math.ceil(step.duration - elapsed)}
            </div>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {running && (
        <div style={{ marginBottom:'1rem' }}>
          <div className="progress-bar" style={{ height:'6px', marginBottom:'0.5rem' }}>
            <div style={{ height:'100%', width:`${progress}%`, background:step.color, borderRadius:'999px', transition:'width 0.1s linear' }} />
          </div>
          <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>🔄 Cycles completed: <strong style={{ color:'var(--text-primary)' }}>{cycles}</strong></div>
        </div>
      )}

      <button className={`btn ${running ? 'btn-outline' : 'btn-mint'}`}
        style={{ padding:'0.75rem 2.5rem', fontSize:'1rem' }}
        onClick={running ? stop : start}>
        {running ? '⏹ Stop' : '▶️ Start Breathing'}
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   🚶  WALK MOTIVATION
═══════════════════════════════════════════════════════════════════ */
function WalkPanel() {
  const [timerRunning, setTimerRunning] = useState(false);
  const [seconds, setSeconds]           = useState(0);
  const intervalRef = useRef(null);

  const start = () => { setTimerRunning(true); setSeconds(0); };
  const stop  = () => { clearInterval(intervalRef.current); setTimerRunning(false); };
  const reset = () => { stop(); setSeconds(0); };

  useEffect(() => {
    if (!timerRunning) return;
    intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(intervalRef.current);
  }, [timerRunning]);

  const fmtTime = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const TIPS = [
    '🌳 Walk in a park or green space if possible',
    '📵 Leave your phone behind or put it on silent',
    '🌬️ Breathe deeply as you walk — in through nose, out through mouth',
    '👟 Walk at a comfortable, steady pace',
    '🌅 Notice 5 things around you as you walk — practice mindfulness',
  ];

  return (
    <div className="panel-card fade-in" style={{ textAlign:'center' }}>
      <div style={{ fontSize:'3rem', marginBottom:'0.5rem' }}>🚶</div>
      <h3 style={{ marginBottom:'0.25rem', color:'var(--mint)' }}>Take a 5–10 Min Walk!</h3>
      <p style={{ color:'var(--text-secondary)', marginBottom:'1.5rem', fontSize:'0.9rem' }}>
        A short walk can reduce stress hormones by up to <strong style={{ color:'var(--text-primary)' }}>25%</strong>
      </p>

      {/* Timer */}
      <div style={{
        fontSize:'3.5rem', fontWeight:800, fontFamily:'Space Grotesk',
        color: seconds >= 300 ? 'var(--mint)' : 'var(--text-primary)',
        marginBottom:'1rem', letterSpacing:'-2px'
      }}>
        {fmtTime(seconds)}
      </div>

      {seconds >= 300 && (
        <div className="badge badge-mint" style={{ marginBottom:'1rem', fontSize:'0.85rem' }}>
          🎉 Great job! You've walked 5 minutes!
        </div>
      )}

      <div style={{ display:'flex', gap:'0.75rem', justifyContent:'center', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        {!timerRunning
          ? <button className="btn btn-mint" style={{ padding:'0.7rem 2rem' }} onClick={start}>▶️ Start Walk Timer</button>
          : <button className="btn btn-outline" style={{ padding:'0.7rem 2rem' }} onClick={stop}>⏸ Pause</button>
        }
        {seconds > 0 && <button className="btn btn-ghost" style={{ padding:'0.7rem 1.5rem' }} onClick={reset}>🔄 Reset</button>}
      </div>

      {/* Tips */}
      <div style={{ background:'rgba(16,217,178,0.07)', border:'1px solid rgba(16,217,178,0.25)', borderRadius:'var(--radius-md)', padding:'1rem 1.25rem', textAlign:'left' }}>
        <div style={{ fontWeight:600, marginBottom:'0.75rem', fontSize:'0.9rem' }}>💡 Walk Tips</div>
        <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:'0.5rem' }}>
          {TIPS.map(t => <li key={t} style={{ fontSize:'0.82rem', color:'var(--text-secondary)' }}>{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
