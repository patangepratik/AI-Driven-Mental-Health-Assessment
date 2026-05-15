import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Activity, MessageSquare, Music, ChevronRight, Stethoscope, ClipboardList, BarChart2 } from 'lucide-react';

const CALMING_TRACKS = [
  { name: 'Peaceful Rain', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', emoji: '🌧️' },
  { name: 'Forest Ambience', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', emoji: '🌿' },
  { name: 'Gentle Waves', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', emoji: '🌊' },
];

const FEATURES = [
  { icon: ClipboardList, title: 'PHQ-9 & GAD-7', desc: 'Clinically validated depression & anxiety assessments', color: 'var(--purple-light)', link: '/assessment' },
  { icon: Activity, title: 'ML Prediction', desc: 'AI analyzes your symptoms using Random Forest & Logistic Regression', color: 'var(--mint)', link: '/symptoms' },
  { icon: MessageSquare, title: 'AI Chatbot', desc: 'Empathetic NLP chatbot for emotional support 24/7', color: 'var(--blue-accent)', link: '/chatbot' },
  { icon: Stethoscope, title: 'Doctor Finder', desc: 'Find qualified mental health professionals near you', color: 'var(--pink-accent)', link: '/doctors' },
  { icon: BarChart2, title: 'Mood Tracking', desc: 'Monitor your emotional wellbeing over time', color: 'var(--warning)', link: '/mood-test' },
  { icon: Music, title: 'Mood Music', desc: 'Calming music automatically enhances your mood', color: 'var(--success)', link: '#music' },
];

export default function Home() {
  const { user } = useAuth();
  const audioRef = useRef(null);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.3);
  const hasAutoPlayed = useRef(false);

  // Auto-play calming music on login (unique feature)
  useEffect(() => {
    if (hasAutoPlayed.current) return;
    hasAutoPlayed.current = true;

    const timer = setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.volume = volume;
        audioRef.current.play().then(() => {
          setMusicPlaying(true);
        }).catch(() => {
          // Browser may block autoplay; show play button
        });
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (musicPlaying) {
      audioRef.current.pause();
      setMusicPlaying(false);
    } else {
      audioRef.current.volume = volume;
      audioRef.current.play();
      setMusicPlaying(true);
    }
  };

  const changeTrack = (idx) => {
    setCurrentTrack(idx);
    if (audioRef.current) {
      audioRef.current.src = CALMING_TRACKS[idx].url;
      audioRef.current.volume = volume;
      if (musicPlaying) audioRef.current.play();
    }
  };

  const handleVolume = (e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  };

  return (
    <div className="home-page">
      {/* Hidden audio element */}
      <audio ref={audioRef} src={CALMING_TRACKS[0].url} loop preload="none" />

      {/* ─── Hero ─────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-content fade-in">
          <div className="hero-badge badge badge-purple">
            <Brain size={13} /> AI-Powered Mental Health Platform
          </div>
          <h1 className="hero-title">
            Take Control of Your<br />
            <span className="gradient-text">Mental Wellness</span>
          </h1>
          <p className="hero-desc">
            Early detection, emotional support, and professional guidance — all in one place.
            Trusted by thousands on their journey to better mental health.
          </p>
          <div className="hero-actions">
            <Link to="/assessment" className="btn btn-primary btn-lg">
              Start Assessment <ChevronRight size={18} />
            </Link>
            <Link to="/chatbot" className="btn btn-outline btn-lg">
              <MessageSquare size={18} /> Talk to AI
            </Link>
          </div>
          <div className="hero-stats">
            {[['4 Tests', 'PHQ-9, GAD-7 & more'], ['ML AI', 'Random Forest + LR'], ['25+', 'Symptoms analyzed'], ['15+', 'Doctors available']].map(([val, label]) => (
              <div key={val} className="stat-item">
                <span className="stat-val">{val}</span>
                <span className="stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Mood Music Player (Unique Feature) ──────────── */}
      <section className="page-container" id="music">
        <div className="glass-card music-player fade-in">
          <div className="music-header">
            <div>
              <h2>🎵 AI Mood Enhancement</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Calming music automatically plays to enhance your mood and reduce anxiety
              </p>
            </div>
            <span className="badge badge-mint">Unique Feature</span>
          </div>
          <div className="track-list">
            {CALMING_TRACKS.map((track, idx) => (
              <button
                key={idx}
                className={`track-btn ${currentTrack === idx ? 'active' : ''}`}
                onClick={() => changeTrack(idx)}
              >
                <span>{track.emoji}</span>
                <span>{track.name}</span>
                {currentTrack === idx && musicPlaying && <span className="playing-dot" />}
              </button>
            ))}
          </div>
          <div className="music-controls">
            <button className={`btn ${musicPlaying ? 'btn-outline' : 'btn-mint'}`} onClick={toggleMusic}>
              {musicPlaying ? '⏸ Pause Music' : '▶ Play Calming Music'}
            </button>
            <div className="volume-control">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>🔊</span>
              <input type="range" min="0" max="1" step="0.05" value={volume} onChange={handleVolume} className="volume-slider" />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features Grid ────────────────────────────────── */}
      <section className="page-container">
        <div className="page-header">
          <h2>Everything You Need</h2>
          <p>A comprehensive toolkit for your mental wellness journey</p>
        </div>
        <div className="grid-3">
          {FEATURES.map(({ icon: Icon, title, desc, color, link }) => (
            <Link to={link} key={title} className="feature-card glass-card" style={{ textDecoration: 'none' }}>
              <div className="feature-icon" style={{ background: `${color}18`, color }}>
                <Icon size={22} />
              </div>
              <h3 className="feature-title">{title}</h3>
              <p className="feature-desc">{desc}</p>
              <span className="feature-link" style={{ color }}>Explore →</span>
            </Link>
          ))}
        </div>
      </section>

      <style>{`
        .home-page { position: relative; overflow: hidden; }
        .hero { min-height: 78vh; display: flex; align-items: center; justify-content: center; padding: 4rem 1.5rem 2rem; text-align: center; position: relative; z-index: 1; }
        .hero-content { max-width: 660px; }
        .hero-badge { margin-bottom: 1.25rem; display: inline-flex; }
        .hero-title { font-size: clamp(1.9rem, 5vw, 3.2rem); font-weight: 700; line-height: 1.2; margin-bottom: 1rem; }
        .gradient-text { color: var(--primary-light); }
        .hero-desc { font-size: 1rem; color: var(--text-secondary); max-width: 500px; margin: 0 auto 1.75rem; line-height: 1.75; }
        .hero-actions { display: flex; gap: 0.85rem; justify-content: center; flex-wrap: wrap; margin-bottom: 2.5rem; }
        .hero-stats { display: flex; gap: 2rem; justify-content: center; flex-wrap: wrap; padding-top: 1.5rem; border-top: 1px solid var(--border); }
        .stat-item { text-align: center; }
        .stat-val { display: block; font-size: 1.25rem; font-weight: 700; color: var(--primary-light); font-family: 'Poppins', sans-serif; }
        .stat-label { font-size: 0.73rem; color: var(--text-muted); }
        .music-player { position: relative; z-index: 1; margin-bottom: 0; }
        .music-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.25rem; gap: 1rem; }
        .music-header h2 { font-size: 1.15rem; }
        .track-list { display: flex; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 1rem; }
        .track-btn { display: flex; align-items: center; gap: 0.45rem; padding: 0.45rem 0.85rem; background: var(--bg-secondary); border: 1px solid rgba(255,255,255,0.07); border-radius: 999px; color: var(--text-secondary); font-size: 0.83rem; cursor: pointer; font-family: 'Inter', sans-serif; transition: var(--transition); }
        .track-btn:hover { border-color: var(--accent); color: var(--accent); }
        .track-btn.active { background: rgba(20,184,166,0.12); border-color: var(--accent); color: var(--accent); font-weight: 600; }
        .playing-dot { width: 7px; height: 7px; background: var(--accent); border-radius: 50%; }
        .music-controls { display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap; }
        .volume-control { display: flex; align-items: center; gap: 0.75rem; flex: 1; }
        .volume-slider { flex: 1; accent-color: var(--accent); cursor: pointer; }
        .feature-card { cursor: pointer; text-decoration: none !important; }
        .feature-icon { width: 44px; height: 44px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; margin-bottom: 0.85rem; }
        .feature-title { font-size: 0.975rem; margin-bottom: 0.4rem; color: var(--text-primary); }
        .feature-desc { font-size: 0.835rem; color: var(--text-secondary); line-height: 1.55; margin-bottom: 0.85rem; }
        .feature-link { font-size: 0.82rem; font-weight: 600; }
      `}</style>
    </div>
  );
}
