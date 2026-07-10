'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) { setError('E-posta veya şifre hatalı'); return; }
      const data = await res.json();
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch { setError('Sunucuya bağlanılamadı'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ivory)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '420px', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span className="eyebrow" style={{ justifyContent: 'center' }}>Yönetim Paneli</span>
          <h1 style={{ fontSize: '3rem', marginTop: '16px', color: 'var(--ink)' }}>Etkinlik<br /><span style={{ fontStyle: 'italic', color: 'var(--wine)' }}>Platformu</span></h1>
        </div>
        <div style={{ background: 'var(--paper)', border: '1px solid var(--stone-soft)', padding: '40px', boxShadow: 'var(--shadow)' }}>
          {error && (
            <div style={{ background: 'var(--wine-tint)', borderLeft: '3px solid var(--wine)', padding: '12px 16px', marginBottom: '24px', fontSize: '14px', color: 'var(--wine-deep)' }}>
              {error}
            </div>
          )}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--wine)', marginBottom: '8px' }}>E-posta</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="ornek@kurum.edu.tr"
              style={{ width: '100%', background: 'var(--ivory)', border: '1px solid var(--stone-soft)', padding: '12px 16px', color: 'var(--ink)', fontSize: '14px', outline: 'none', fontFamily: 'Jost, sans-serif' }}
              onFocus={e => e.target.style.borderColor = 'var(--wine)'}
              onBlur={e => e.target.style.borderColor = 'var(--stone-soft)'}
            />
          </div>
          <div style={{ marginBottom: '32px' }}>
            <label style={{ display: 'block', fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--wine)', marginBottom: '8px' }}>Şifre</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={{ width: '100%', background: 'var(--ivory)', border: '1px solid var(--stone-soft)', padding: '12px 16px', color: 'var(--ink)', fontSize: '14px', outline: 'none', fontFamily: 'Jost, sans-serif' }}
              onFocus={e => e.target.style.borderColor = 'var(--wine)'}
              onBlur={e => e.target.style.borderColor = 'var(--stone-soft)'}
            />
          </div>
          <button onClick={handleLogin} disabled={loading} className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </div>
      </div>
    </div>
  );
}