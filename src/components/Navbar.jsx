import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Home, ClipboardList, Activity, MessageSquare, Stethoscope, BarChart2, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/dashboard',   label: 'Dashboard',  icon: Home },
  { to: '/assessment',  label: 'Assessment', icon: ClipboardList },
  { to: '/symptoms',    label: 'Symptoms',   icon: Activity },
  { to: '/mood-test',   label: 'Mood Test',  icon: BarChart2 },
  { to: '/future-mood', label: '🔮 AI Twin', icon: Brain },
  { to: '/chatbot',     label: 'AI Chat',    icon: MessageSquare },
  { to: '/doctors',     label: 'Doctors',    icon: Stethoscope },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-brand">
          <Brain size={26} className="brand-icon" />
          <span>Mind<span className="brand-accent">Guard</span></span>
        </Link>

        {/* Desktop links */}
        <div className="navbar-links">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`nav-link ${location.pathname === to ? 'active' : ''}`}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </div>

        {/* Right */}
        <div className="navbar-right">
          {user && (
            <span className="user-name">👤 {user.name.split(' ')[0]}</span>
          )}
          <button className="btn btn-ghost btn-sm logout-btn" onClick={handleLogout}>
            <LogOut size={15} /> Logout
          </button>
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`mobile-nav-link ${location.pathname === to ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={16} /> {label}
            </Link>
          ))}
          <button className="btn btn-ghost btn-sm logout-btn" onClick={handleLogout}>
            <LogOut size={15} /> Logout
          </button>
        </div>
      )}
    </nav>
  );
}
