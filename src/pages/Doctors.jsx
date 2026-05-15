import { useState, useEffect } from 'react';
import { Stethoscope, Phone, MapPin, Star, Filter } from 'lucide-react';
import api from '../utils/api';
import { useSearchParams } from 'react-router-dom';

const CONDITIONS = ['All', 'Depression', 'Anxiety', 'Stress', 'Normal'];
const CONDITION_COLORS = { Depression: '#f472b6', Anxiety: '#f59e0b', Stress: '#38bdf8', Normal: '#10d9b2', All: 'var(--purple-light)' };

export default function Doctors() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(searchParams.get('condition') || 'All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const condition = filter === 'All' ? '' : filter;
    api.get(`/api/doctors${condition ? `?condition=${condition}` : ''}`).then(res => {
      setDoctors(res.data.doctors || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [filter]);

  const filtered = doctors.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.location?.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container fade-in" style={{ position: 'relative', zIndex: 1 }}>
      <div className="bg-orb bg-orb-2" />
      <div className="page-header">
        <div className="badge badge-purple" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>
          <Stethoscope size={13} /> Doctor Recommendations
        </div>
        <h1>Find Your Specialist</h1>
        <p>Qualified mental health professionals across India — recommended based on your condition</p>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1.25rem 1.75rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Filter size={15} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="form-input"
              style={{ paddingLeft: '2.5rem' }}
              placeholder="Search by name, city, specialization…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {CONDITIONS.map(c => (
              <button key={c}
                className="badge"
                style={{
                  cursor: 'pointer',
                  background: filter === c ? `${CONDITION_COLORS[c]}30` : 'rgba(255,255,255,0.04)',
                  color: filter === c ? CONDITION_COLORS[c] : 'var(--text-secondary)',
                  border: `1px solid ${filter === c ? CONDITION_COLORS[c] + '60' : 'var(--border)'}`,
                  transition: 'var(--transition)'
                }}
                onClick={() => setFilter(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : (
        <>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
            Showing {filtered.length} doctor{filtered.length !== 1 ? 's' : ''}
          </p>
          <div className="grid-2">
            {filtered.map((doc, i) => (
              <div key={i} className="glass-card doctor-card fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: `linear-gradient(135deg, ${CONDITION_COLORS[doc.condition] || 'var(--purple-primary)'}, rgba(0,0,0,0.3))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                      {doc.specialization?.includes('Psych') ? '🧠' : doc.specialization?.includes('Therapist') ? '💬' : '🏥'}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1rem', marginBottom: '0.15rem' }}>{doc.name}</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{doc.specialization}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: '#fbbf24', fontSize: '0.85rem', fontWeight: 600 }}>
                    <Star size={13} fill="currentColor" /> {doc.rating}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    <MapPin size={14} style={{ flexShrink: 0, color: 'var(--mint)', marginTop: '2px' }} />
                    {doc.location}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    <Phone size={14} style={{ flexShrink: 0, color: 'var(--purple-light)', marginTop: '2px' }} />
                    {doc.phone}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="badge" style={{ background: `${CONDITION_COLORS[doc.condition] || 'var(--purple-primary)'}20`, color: CONDITION_COLORS[doc.condition] || 'var(--purple-light)', border: `1px solid ${(CONDITION_COLORS[doc.condition] || 'var(--purple-primary)')}40`, fontSize: '0.7rem' }}>
                      {doc.condition}
                    </span>
                  </div>
                  <a href={`tel:${doc.phone}`} className="btn btn-mint btn-sm">
                    <Phone size={13} /> Call
                  </a>
                </div>

                {doc.available_days && (
                  <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.875rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📅 Available:</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{doc.available_days}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
              <Stethoscope size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>No doctors found for the selected filters.</p>
            </div>
          )}
        </>
      )}

      {/* Crisis Helplines */}
      <div className="glass-card" style={{ marginTop: '2rem', borderColor: 'rgba(239,68,68,0.3)' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>🆘 Crisis Helplines (India)</h3>
        <div className="grid-3">
          {[
            { name: 'iCall', number: '9152987821', desc: 'TISS Mental Health' },
            { name: 'Vandrevala Foundation', number: '1860-2662-345', desc: '24/7 Helpline' },
            { name: 'NIMHANS', number: '080-46110007', desc: 'National Institute' },
          ].map(h => (
            <div key={h.name} style={{ padding: '1rem', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{h.name}</div>
              <a href={`tel:${h.number}`} style={{ color: 'var(--danger)', font: 'bold 1rem Inter', textDecoration: 'none' }}>{h.number}</a>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{h.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
