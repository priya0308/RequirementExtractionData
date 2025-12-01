// File: src/Login.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Iziellogo from '../image/Iziellogo.png';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showPwdSignup, setShowPwdSignup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [mode, setMode] = useState('login'); // login | signup | forgot | otp | reset
  const [otp, setOtp] = useState('');
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);

  const navigate = useNavigate();

  const formatSeconds = (total) => {
    const s = Math.max(0, Math.floor(total || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  // 🔹 Validation
  const validateLogin = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
    if (!pwd.trim()) e.pwd = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateSignup = () => {
    const e = {};
    if (!fullName.trim()) e.fullName = 'Full name is required';
    if (!email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
    if (!mobileNo.trim()) e.mobileNo = 'Mobile number is required';
    if (!pwd.trim()) e.pwd = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // 🔹 Login submit
  const onLoginSubmit = async (ev) => {
    ev.preventDefault();
    if (!validateLogin()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: pwd.trim() })
      });
      const contentType = res.headers.get('content-type') || '';
      const payload = contentType.includes('application/json') ? await res.json() : await res.text();
      if (res.ok) {
        const token = typeof payload === 'string' ? '' : payload.token;
        if (token) localStorage.setItem('token', token);
        if (onLogin) onLogin({ email: email.trim() });
        navigate('/Extractor');
      } else {
        const msg = typeof payload === 'string' ? payload : (payload.error || 'Login failed ❌');
        alert(msg);
      }
    } catch (err) {
      alert('Error: ' + err.message);
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // 🔹 Signup submit
  const onSignupSubmit = async (ev) => {
    ev.preventDefault();
    if (!validateSignup()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          mobileNo: mobileNo.trim(), // 🔹 Added
          rawPassword: pwd.trim()
        })
      });
      const contentType = res.headers.get('content-type') || '';
      const payload = contentType.includes('application/json') ? await res.json() : await res.text();
      if (res.ok) {
        const token = typeof payload === 'string' ? '' : payload.token;
        if (token) localStorage.setItem('token', token);
        if (onLogin) onLogin({ email: email.trim() });
        navigate('/Extractor');
      } else {
        const msg = typeof payload === 'string' ? payload : (payload.error || 'Signup failed ❌');
        alert(msg);
      }
    } catch (err) {
      alert('Error: ' + err.message);
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // 🔹 Forgot password
  const onForgotSubmit = async (ev) => {
    ev.preventDefault();
    if (!email.trim()) { setErrors({ email: 'Email is required' }); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/auth/forgot/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      const ct = res.headers.get('content-type') || '';
      const payload = ct.includes('application/json') ? await res.json() : await res.text();
      if (!res.ok) throw new Error(typeof payload === 'string' ? payload : (payload.error || 'Failed'));
      setMode('otp');
      setOtp('');
      setOtpExpiresIn(120); // 2 minutes
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Countdown for OTP
  useEffect(() => {
    if (mode !== 'otp') return;
    if (otpExpiresIn <= 0) return;
    const t = setTimeout(() => setOtpExpiresIn(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [mode, otpExpiresIn]);

  const onOtpVerify = async (ev) => {
    ev.preventDefault();
    if (!otp.trim()) { alert('Enter OTP'); return; }
    if (otpExpiresIn <= 0) { alert('OTP expired'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/auth/forgot/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() })
      });
      const ct = res.headers.get('content-type') || '';
      const payload = ct.includes('application/json') ? await res.json() : await res.text();
      if (!res.ok || (typeof payload !== 'string' && payload.valid === false)) {
        const msg = typeof payload === 'string' ? payload : (payload.error || 'Invalid OTP');
        throw new Error(msg);
      }
      setMode('reset');
      setPwd('');
      setErrors({});
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const onResetSubmit = async (ev) => {
    ev.preventDefault();
    if (!pwd.trim()) { setErrors({ pwd: 'New password is required' }); return; }
    const confirm = ev.target.elements.confirm?.value || '';
    if (pwd.trim() !== confirm.trim()) { alert('Passwords do not match'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/auth/forgot/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim(), newPassword: pwd.trim() })
      });
      const ct = res.headers.get('content-type') || '';
      const payload = ct.includes('application/json') ? await res.json() : await res.text();
      if (!res.ok) throw new Error(typeof payload === 'string' ? payload : (payload.error || 'Failed to reset'));
      alert('Password reset successful. Please sign in.');
      setMode('login');
      setPwd('');
      setOtp('');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <img src={Iziellogo} alt="Iziel Logo" className="auth-logo-img" />
          <h1 className="auth-heading">
            {mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create account' : 'Reset password'}
          </h1>
          <p className="auth-sub">
            {mode === 'login'
              ? 'Sign in to continue to your workspace'
              : mode === 'signup'
              ? 'Join to start using the workspace'
              : 'Enter your email to receive reset instructions'}
          </p>
        </div>

        {/* Login */}
        {mode === 'login' && (
          <form className="auth-form" onSubmit={onLoginSubmit} noValidate>
            <label className="auth-label">
              Email
              <input
                className={`auth-input ${errors.email ? 'auth-input-error' : ''}`}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <span className="auth-error">{errors.email}</span>}
            </label>

            <label className="auth-label">
              Password
              <div className="auth-pwd-wrap">
                <input
                  className={`auth-input ${errors.pwd ? 'auth-input-error' : ''} auth-input-padded`}
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                />
                <button type="button" className="auth-toggle" onClick={() => setShowPwd(s => !s)}>
                  {showPwd ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.pwd && <span className="auth-error">{errors.pwd}</span>}
            </label>

            <button className="auth-button" type="submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>

            <div className="auth-links">
              <button type="button" className="auth-link as-link" onClick={() => setMode('forgot')}>Forgot password?</button>
              <span className="auth-sep">•</span>
              <button type="button" className="auth-link-cta as-link" onClick={() => setMode('signup')}>Create account</button>
            </div>
          </form>
        )}

        {/* Signup */}
        {mode === 'signup' && (
          <form className="auth-form" onSubmit={onSignupSubmit} noValidate>
            <label className="auth-label">
              Full name
              <input
                className={`auth-input ${errors.fullName ? 'auth-input-error' : ''}`}
                type="text"
                placeholder="Your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              {errors.fullName && <span className="auth-error">{errors.fullName}</span>}
            </label>

            <label className="auth-label">
              Email
              <input
                className={`auth-input ${errors.email ? 'auth-input-error' : ''}`}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <span className="auth-error">{errors.email}</span>}
            </label>

            <label className="auth-label">
              Mobile Number
              <input
                className={`auth-input ${errors.mobileNo ? 'auth-input-error' : ''}`}
                type="text"
                placeholder="1234567890"
                value={mobileNo}
                onChange={(e) => setMobileNo(e.target.value)}
              />
              {errors.mobileNo && <span className="auth-error">{errors.mobileNo}</span>}
            </label>

            <label className="auth-label">
              Password
              <div className="auth-pwd-wrap">
                <input
                  className={`auth-input ${errors.pwd ? 'auth-input-error' : ''} auth-input-padded`}
                  type={showPwdSignup ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                />
                <button type="button" className="auth-toggle" onClick={() => setShowPwdSignup(s => !s)}>
                  {showPwdSignup ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.pwd && <span className="auth-error">{errors.pwd}</span>}
            </label>

            <button className="auth-button" type="submit" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create account'}
            </button>

            <div className="auth-links">
              <button type="button" className="auth-link as-link" onClick={() => setMode('login')}>Back to sign in</button>
            </div>
          </form>
        )}

        {/* Forgot / OTP / Reset */}
        {/* Forgot */}
        {mode === 'forgot' && (
          <form className="auth-form" onSubmit={onForgotSubmit} noValidate>
            <label className="auth-label">
              Email
              <input
                className={`auth-input ${errors.email ? 'auth-input-error' : ''}`}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <span className="auth-error">{errors.email}</span>}
            </label>
            <button className="auth-button" type="submit" disabled={submitting}>Send OTP</button>
            <div className="auth-links">
              <button type="button" className="auth-link as-link" onClick={() => setMode('login')}>Back to sign in</button>
            </div>
          </form>
        )}

        {/* OTP */}
        {mode === 'otp' && (
          <form className="auth-form" onSubmit={onOtpVerify} noValidate>
            <label className="auth-label">
              Enter OTP
              <input
                className="auth-input"
                type="text"
                placeholder="6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              <div style={{ fontSize: '12px', color: otpExpiresIn > 0 ? '#666' : '#d32f2f', marginTop: '4px', textAlign: 'center' }}>
                {otpExpiresIn > 0 ? `Expires in ${formatSeconds(otpExpiresIn)}` : 'OTP Expired'}
              </div>
            </label>
            <button className="auth-button" type="submit" disabled={submitting}>Verify OTP</button>
            <div className="auth-links">
              <button type="button" className="auth-link as-link" onClick={() => setMode('forgot')}>Resend</button>
            </div>
          </form>
        )}

        {/* Reset */}
        {mode === 'reset' && (
          <form className="auth-form" onSubmit={onResetSubmit} noValidate>
            <label className="auth-label">
              New password
              <input
                className={`auth-input ${errors.pwd ? 'auth-input-error' : ''}`}
                type="password"
                placeholder="••••••••"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
              />
              {errors.pwd && <span className="auth-error">{errors.pwd}</span>}
            </label>
            <label className="auth-label">
              Confirm password
              <input name="confirm" className="auth-input" type="password" placeholder="••••••••" />
            </label>
            <button className="auth-button" type="submit" disabled={submitting}>Confirm</button>
          </form>
        )}
      </div>

      <style>{`
        .auth-shell { display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: #f7f9fc; }
        .auth-card { background: #fff; border-radius: 12px; padding: 2rem; box-shadow: 0 4px 16px rgba(0,0,0,0.1); max-width: 420px; width: 100%; }
        .auth-logo-img { max-height: 60px; margin-bottom: 1rem; }
        .auth-heading { font-size: 1.5rem; margin-bottom: 0.5rem; }
        .auth-sub { font-size: 0.9rem; color: #666; margin-bottom: 1.5rem; }
        .auth-label { display: block; margin-bottom: 1rem; }
        .auth-input { width: 100%; padding: 0.6rem; margin-top: 0.3rem; border: 1px solid #ccc; border-radius: 6px; }
        .auth-input-error { border-color: #d32f2f; }
        .auth-error { color: #d32f2f; font-size: 0.8rem; }
        .auth-button { width: 100%; background: #2563eb; color: white; padding: 0.7rem; border: none; border-radius: 6px; font-size: 1rem; cursor: pointer; margin-top: 0.5rem; }
        .auth-button:disabled { opacity: 0.7; cursor: not-allowed; }
        .auth-links { margin-top: 1rem; text-align: center; }
        .auth-link { background: none; border: none; color: #2563eb; cursor: pointer; }
        .auth-link-cta { background: none; border: none; color: #1e40af; font-weight: bold; cursor: pointer; }
        .auth-sep { margin: 0 0.5rem; color: #aaa; }
        .auth-pwd-wrap { position: relative; }
        .auth-input-padded { padding-right: 3rem; }
        .auth-toggle { position: absolute; top: 50%; right: 0.5rem; transform: translateY(-50%); background: none; border: none; color: #2563eb; cursor: pointer; }
      `}</style>
    </div>
  );
}
