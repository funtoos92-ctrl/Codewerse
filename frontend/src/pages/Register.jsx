import React, { useState, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { AlertCircle } from 'lucide-react';
const AuthCanvas = lazy(() => import('../components/three/AuthCanvas'));

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return; }
    if (formData.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(formData.email, formData.password, formData.name);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', background: '#fff', border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: 10, padding: '11px 14px', color: '#1e293b', fontSize: 14, outline: 'none',
    boxSizing: 'border-box', transition: 'border-color .2s', fontFamily: 'inherit',
  };
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 6 };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme === 'dark' ? 'linear-gradient(135deg,#0d1117 0%,#161b27 100%)' : 'linear-gradient(135deg, #f0f4ff 0%, #e8eeff 50%, #f5f0ff 100%)', position: 'relative', overflow: 'hidden', padding: '24px 16px', fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      <Suspense fallback={null}><AuthCanvas /></Suspense>

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', boxShadow: '0 0 28px rgba(99,102,241,.6)', fontSize: 22 }}>⟨/⟩</div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: '#1e293b', letterSpacing: '-0.5px' }}>Create Account</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 6 }}>Start your journey with <span style={{ color: '#4f46e5', fontWeight: 700 }}>CodeMentor</span></p>
        </div>

        {/* Form card */}
        <div style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.92)', border: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(99,102,241,0.18)', borderRadius: 20, padding: '28px 24px', backdropFilter: 'blur(20px)', boxShadow: theme === 'dark' ? '0 24px 80px rgba(0,0,0,0.5)' : '0 20px 60px rgba(99,102,241,0.15)' }}>
          {error && (
            <div style={{ marginBottom: 14, padding: '10px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, display: 'flex', gap: 8 }}>
              <AlertCircle style={{ width: 16, height: 16, color: '#f87171', flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 13, color: '#fca5a5' }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="John Doe"
                style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = 'rgba(99,102,241,0.2)'} />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="you@example.com"
                style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = 'rgba(99,102,241,0.2)'} />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <input type="password" name="password" required value={formData.password} onChange={handleChange} placeholder="••••••••" minLength={6}
                style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>At least 6 characters</p>
            </div>
            <div>
              <label style={labelStyle}>Confirm Password</label>
              <input type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••"
                style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
            </div>
            <button type="submit" disabled={loading}
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', color: '#fff', padding: '13px', borderRadius: 12, fontWeight: 700, fontSize: 15, cursor: 'pointer', boxShadow: '0 0 28px rgba(99,102,241,.45)', transition: 'all .25s', opacity: loading ? 0.7 : 1, marginTop: 4 }}>
              {loading ? 'Creating account...' : 'Create Account 🚀'}
            </button>
          </form>

          <div style={{ marginTop: 18, textAlign: 'center' }}>
            <p style={{ fontSize: 13, color: '#64748b' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#6366f1', fontWeight: 700, textDecoration: 'none' }}>Sign in</Link>
            </p>
          </div>
        </div>

        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
          🔒 Secure · 🌐 Global community · ⚡ AI-powered
        </div>
      </div>
    </div>
  );
};

export default Register;
