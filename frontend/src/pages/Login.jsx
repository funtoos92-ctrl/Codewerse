import React, { useState, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Code2, AlertCircle } from 'lucide-react';
const AuthCanvas = lazy(() => import('../components/three/AuthCanvas'));

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginWith2FA } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [require2FA, setRequire2FA] = useState(false);
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!require2FA) {
        const res = await login(email, password);
        if (res.require2FA) { setRequire2FA(true); setUserId(res.userId); setLoading(false); return; }
        navigate('/dashboard');
      } else {
        await loginWith2FA(userId, otp);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme === 'dark' ? 'linear-gradient(135deg,#0d1117 0%,#161b27 100%)' : 'linear-gradient(135deg, #f0f4ff 0%, #e8eeff 50%, #f5f0ff 100%)', position: 'relative', overflow: 'hidden', padding: '0 16px', fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      {/* 3D Background */}
      <Suspense fallback={null}><AuthCanvas /></Suspense>

      {/* Glassmorphism card */}
      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', boxShadow: '0 0 28px rgba(99,102,241,.6)', fontSize: 22 }}>⟨/⟩</div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: theme === 'dark' ? '#e2e8f0' : '#1e293b', letterSpacing: '-0.5px' }}>Welcome Back</h1>
          <p style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: 14, marginTop: 6 }}>Sign in to <span style={{ color: '#6366f1', fontWeight: 700 }}>CodeMentor</span></p>
        </div>

        {/* Form card */}
        <div style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.92)', border: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(99,102,241,0.18)', borderRadius: 20, padding: '32px 28px', backdropFilter: 'blur(20px)', boxShadow: theme === 'dark' ? '0 24px 80px rgba(0,0,0,0.5)' : '0 20px 60px rgba(99,102,241,0.15)' }}>
          {error && (
            <div style={{ marginBottom: 16, padding: '10px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <AlertCircle style={{ width: 16, height: 16, color: '#f87171', flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 13, color: '#fca5a5' }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 6 }}>Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                style={{ width: '100%', background: '#fff', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10, padding: '11px 14px', color: '#1e293b', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s' }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = 'rgba(99,102,241,0.2)'} />
            </div>

            {!require2FA ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>Password</label>
                  <Link to="/forgot-password" style={{ fontSize: 12, color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>Forgot?</Link>
                </div>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" minLength={6}
                  style={{ width: '100%', background: '#fff', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10, padding: '11px 14px', color: '#1e293b', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s' }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = 'rgba(99,102,241,0.2)'} />
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#e8eaf6', marginBottom: 6 }}>Two-Factor Authentication</label>
                <p style={{ fontSize: 12, color: '#8892b0', marginBottom: 10 }}>Enter the 6-digit code sent to your email.</p>
                <input type="text" required value={otp} onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))} placeholder="000000" maxLength={6}
                  style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '11px 14px', color: '#e8eaf6', fontSize: 22, fontWeight: 900, letterSpacing: '0.5em', textAlign: 'center', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            )}

            <button type="submit" disabled={loading || (require2FA && otp.length !== 6)}
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', color: '#fff', padding: '13px', borderRadius: 12, fontWeight: 700, fontSize: 15, cursor: 'pointer', boxShadow: '0 0 28px rgba(99,102,241,.45)', transition: 'all .25s', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <p style={{ fontSize: 13, color: '#64748b' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#6366f1', fontWeight: 700, textDecoration: 'none' }}>Sign up</Link>
            </p>
          </div>
        </div>

        <div style={{ marginTop: 20, textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
          🔒 Secure · 🤖 AI-Powered · ⚡ Instant Feedback
        </div>
      </div>
    </div>
  );
};

export default Login;
