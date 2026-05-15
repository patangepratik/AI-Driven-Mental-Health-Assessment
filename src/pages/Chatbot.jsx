import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2 } from 'lucide-react';
import api from '../utils/api';

const QUICK_PROMPTS = [
  "I feel anxious today 😰",
  "How can I cope with stress?",
  "I've been feeling really sad",
  "I can't sleep at night",
  "Give me coping strategies",
  "I need professional help"
];

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hello! 👋 I'm MindGuard, your AI mental health companion. I'm here to listen, support, and guide you. How are you feeling today? 💙", time: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg, time: new Date() }]);
    setLoading(true);
    try {
      const res = await api.post('/api/chatbot', { message: msg });
      const botText = res.data.response;
      setMessages(prev => [...prev, { role: 'bot', text: botText, intent: res.data.intent, time: new Date() }]);
      // TTS
      if (ttsEnabled && 'speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(botText.replace(/[*🔴🟡✅💙🌿📞⚠️🌟]/g, ''));
        utter.rate = 0.9;
        utter.pitch = 1.0;
        window.speechSynthesis.speak(utter);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'bot', text: "I'm having trouble connecting right now. Please ensure the backend server is running at http://localhost:5000", time: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice not supported in this browser. Try Chrome.');
      return;
    }
    if (voiceActive) {
      recognitionRef.current?.stop();
      setVoiceActive(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInput(text);
      setTimeout(() => sendMessage(text), 300);
    };
    recognition.onend = () => setVoiceActive(false);
    recognition.start();
    recognitionRef.current = recognition;
    setVoiceActive(true);
  };

  const INTENT_BADGES = {
    emergency: { label: '🆘 Crisis', color: 'var(--danger)' },
    depression: { label: '💙 Depression', color: '#f472b6' },
    anxiety: { label: '💛 Anxiety', color: 'var(--warning)' },
    stress: { label: '🔵 Stress', color: 'var(--secondary)' },
    coping: { label: '🌿 Coping', color: 'var(--accent)' },
  };

  return (
    <div className="page-container" style={{ maxWidth: '800px', position: 'relative', zIndex: 1 }}>
      <div className="bg-orb bg-orb-1" />
      <div className="page-header">
        <h1>AI Support Chat</h1>
        <p>NLP-powered emotional support, available 24/7 💙</p>
      </div>

      {/* Quick prompts */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        {QUICK_PROMPTS.map(p => (
          <button key={p} className="badge badge-purple" style={{ cursor: 'pointer', border: '1px solid rgba(99,102,241,0.3)' }}
            onClick={() => sendMessage(p)}>{p}</button>
        ))}
      </div>

      {/* Chat window */}
      <div className="chat-window glass-card" style={{ marginBottom: '1rem', padding: '1.25rem', height: '420px', overflowY: 'auto' }}>
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`} style={{ marginBottom: '1rem' }}>
            <div className={`bubble ${msg.role}`}>
              {msg.role === 'bot' && <span className="bot-avatar">🧠</span>}
              <div className="bubble-content">
                <div className="bubble-text" style={{ whiteSpace: 'pre-line' }}
                  dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.35rem', flexWrap: 'wrap', gap: '0.35rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {msg.time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.intent && INTENT_BADGES[msg.intent] && (
                    <span style={{ fontSize: '0.65rem', background: `${INTENT_BADGES[msg.intent].color}20`, color: INTENT_BADGES[msg.intent].color, padding: '0.15rem 0.45rem', borderRadius: '999px', border: `1px solid ${INTENT_BADGES[msg.intent].color}40` }}>
                      {INTENT_BADGES[msg.intent].label}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="message bot">
            <div className="bubble bot">
              <span className="bot-avatar">🧠</span>
              <div className="typing-dots"><span/><span/><span/></div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="glass-card" style={{ padding: '0.875rem 1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <button className={`btn btn-sm ${voiceActive ? 'btn-outline' : 'btn-ghost'}`}
          style={{ padding: '0.6rem', color: voiceActive ? 'var(--danger)' : 'var(--text-muted)' }}
          onClick={toggleVoice} title="Voice input">
          {voiceActive ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
        <button className="btn btn-ghost btn-sm" style={{ padding: '0.6rem', color: ttsEnabled ? 'var(--accent)' : 'var(--text-muted)' }}
          onClick={() => setTtsEnabled(!ttsEnabled)} title="Toggle voice response">
          <Volume2 size={18} />
        </button>
        <input
          type="text"
          className="form-input"
          style={{ flex: 1 }}
          placeholder={voiceActive ? '🎤 Listening...' : 'Type a message or speak…'}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          disabled={loading}
        />
        <button className="btn btn-primary btn-sm" style={{ padding: '0.6rem 1rem' }}
          onClick={() => sendMessage()} disabled={loading || !input.trim()}>
          <Send size={16} />
        </button>
      </div>

      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.75rem' }}>
        🔒 Conversations are private. Not a substitute for professional care.
      </p>

      <style>{`
        .chat-window { scrollbar-width: thin; }
        .message { display: flex; }
        .message.user { justify-content: flex-end; }
        .message.bot { justify-content: flex-start; }
        .bubble { display: flex; gap: 0.6rem; align-items: flex-start; max-width: 82%; }
        .bubble.user { flex-direction: row-reverse; }
        .bot-avatar { font-size: 1.3rem; flex-shrink: 0; margin-top: 0.1rem; }
        .bubble-content { padding: 0.85rem 1rem; border-radius: 16px; }
        .bubble.bot .bubble-content { background: var(--bg-card); border: 1px solid var(--border); border-top-left-radius: 4px; }
        .bubble.user .bubble-content { background: var(--primary); border-top-right-radius: 4px; }
        .bubble-text { font-size: 0.875rem; color: var(--text-primary); line-height: 1.6; }
        .typing-dots { display: flex; gap: 4px; padding: 0.85rem 1rem; background: var(--bg-card); border: 1px solid var(--border); border-radius: 16px; border-top-left-radius: 4px; }
        .typing-dots span { width: 7px; height: 7px; background: var(--primary-light); border-radius: 50%; animation: bounce 1.3s ease infinite; }
        .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
        .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
      `}</style>
    </div>
  );
}
