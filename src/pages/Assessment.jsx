import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Activity, ChevronRight, Brain } from 'lucide-react';
import api from '../utils/api';

const ASSESSMENTS = [
  {
    title: 'PHQ-9 Depression Test',
    subtitle: 'Patient Health Questionnaire',
    desc: '9 questions · 0–27 scale · Clinically validated for depression screening',
    emoji: '🧠',
    color: '#f472b6',
    link: '/depression-test',
    badge: 'Depression'
  },
  {
    title: 'GAD-7 Anxiety Test',
    subtitle: 'Generalized Anxiety Disorder Scale',
    desc: '7 questions · 0–21 scale · Gold standard for anxiety assessment',
    emoji: '💛',
    color: 'var(--warning)',
    link: '/anxiety-test',
    badge: 'Anxiety'
  },
  {
    title: 'Mood Check-In',
    subtitle: 'Quick Emotional State Survey',
    desc: '5 questions · Track your daily mood · AI-generated insights',
    emoji: '😊',
    color: 'var(--secondary)',
    link: '/mood-test',
    badge: 'Mood'
  },
  {
    title: 'Symptom Analysis',
    subtitle: 'ML-Based Symptom Checker',
    desc: '25 symptoms · Random Forest + Logistic Regression · Instant AI prediction',
    emoji: '🔬',
    color: 'var(--accent)',
    link: '/symptoms',
    badge: 'ML Powered'
  }
];

export default function Assessment() {
  return (
    <div className="page-container fade-in" style={{ position: 'relative', zIndex: 1 }}>
      <div className="bg-orb bg-orb-1" />
      <div className="page-header">
        <div className="badge badge-purple" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>
          <ClipboardList size={13} /> Comprehensive Assessments
        </div>
        <h1>Mental Health Assessments</h1>
        <p>Take clinically validated tests and get AI-powered insights into your mental wellbeing</p>
      </div>

      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {ASSESSMENTS.map(({ title, subtitle, desc, emoji, color, link, badge }) => (
          <Link key={link} to={link} className="assessment-card glass-card" style={{ textDecoration: 'none', cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '2.5rem' }}>{emoji}</div>
              <span className="badge" style={{ background: `${color}20`, color, border: `1px solid ${color}40`, fontSize: '0.7rem' }}>{badge}</span>
            </div>
            <h3 style={{ marginBottom: '0.25rem', fontSize: '1.1rem' }}>{title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '0.75rem' }}>{subtitle}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>{desc}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color, fontWeight: 600, fontSize: '0.9rem' }}>
              Start Test <ChevronRight size={15} />
            </div>
          </Link>
        ))}
      </div>

      {/* Info box */}
      <div className="glass-card" style={{ borderColor: 'rgba(14,165,233,0.25)' }}>
        <h3 style={{ marginBottom: '0.75rem' }}>ℹ️ About These Assessments</h3>
        <div className="grid-2" style={{ gap: '1rem' }}>
          {[
            { icon: '🔒', title: 'Private & Confidential', desc: 'Your responses are stored securely and never shared.' },
            { icon: '⚕️', title: 'Clinically Validated', desc: 'PHQ-9 and GAD-7 are recognized globally by mental health professionals.' },
            { icon: '🤖', title: 'AI-Powered Insights', desc: 'Machine learning models analyze patterns for accurate predictions.' },
            { icon: '🩺', title: 'Not a Diagnosis', desc: 'Results are for screening only. Always consult a professional for diagnosis.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} style={{ display: 'flex', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>{icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.15rem' }}>{title}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`.assessment-card:hover { border-color: var(--border-hover) !important; transform: translateY(-2px); }`}</style>
    </div>
  );
}
