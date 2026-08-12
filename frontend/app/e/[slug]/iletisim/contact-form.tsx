'use client';

import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

/** İletişim/şikayet formu — gönderilen mesaj admin paneline (Şikayetler) düşer.
 *  onDark: bordo zemin üzerinde kullanıldığında etiket/buton açık renklere geçer. */
export function ContactForm({ tenantId, eventId, onDark = false }: { tenantId: string; eventId?: string | null; onDark?: boolean }) {
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  // Kullanıcının yazacağı alanlar her zaman açık zeminli (bordo panelde de okunur).
  const inputStyle = {
    width: '100%', padding: '13px 15px',
    border: '1px solid var(--stone-soft)',
    background: 'var(--paper)',
    color: 'var(--ink)',
    fontFamily: "'Jost', sans-serif",
    fontSize: '.95rem', outline: 'none',
    boxSizing: 'border-box' as const,
  };
  const labelStyle = {
    display: 'block', fontSize: '.66rem',
    letterSpacing: '.2em', textTransform: 'uppercase' as const,
    color: onDark ? 'rgba(243,240,232,.75)' : 'var(--wine)', marginBottom: '7px',
  };

  const send = async () => {
    if (!f.message.trim()) return;
    setStatus('loading');
    try {
      const res = await fetch(`${API}/contact-messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.name || undefined,
          email: f.email || undefined,
          subject: f.subject || undefined,
          message: f.message,
          tenantId,
          eventId: eventId || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus('success');
      setF({ name: '', email: '', subject: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div style={{ padding: '2rem 0', textAlign: 'center', color: onDark ? 'var(--ivory)' : 'var(--ink)' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '12px', color: onDark ? 'var(--ivory)' : 'var(--wine)' }}>✓</div>
        <div style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>Mesajınız iletildi</div>
        <p style={{ fontSize: '.9rem', color: onDark ? 'rgba(243,240,232,.8)' : 'var(--graphite)', lineHeight: 1.6, maxWidth: '32ch', margin: '0 auto' }}>
          En kısa sürede size dönüş yapılacaktır. İlginiz için teşekkürler.
        </p>
        <button
          onClick={() => setStatus('idle')}
          style={{ marginTop: '18px', background: 'none', border: `1px solid ${onDark ? 'rgba(243,240,232,.4)' : 'var(--stone-soft)'}`, color: onDark ? 'var(--ivory)' : 'var(--graphite)', padding: '9px 18px', fontSize: '.7rem', letterSpacing: '.14em', textTransform: 'uppercase', cursor: 'pointer', borderRadius: '999px' }}
        >
          Yeni mesaj
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div>
        <label style={labelStyle}>Ad Soyad</label>
        <input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Adınız…" style={inputStyle} />
      </div>
      <div>
        <label style={labelStyle}>E-posta</label>
        <input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="ornek@eposta.com" style={inputStyle} />
      </div>
      <div>
        <label style={labelStyle}>Konu</label>
        <input value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })} placeholder="Başlık…" style={inputStyle} />
      </div>
      <div>
        <label style={labelStyle}>Mesaj</label>
        <textarea value={f.message} onChange={e => setF({ ...f, message: e.target.value })} rows={5} placeholder="Buraya yazın…" style={{ ...inputStyle, resize: 'vertical' }} />
      </div>

      {status === 'error' && (
        <div style={{ fontSize: '.85rem', color: onDark ? '#FFD9D9' : 'var(--wine-deep)', background: onDark ? 'rgba(0,0,0,.15)' : 'var(--wine-tint)', padding: '10px 14px', borderRadius: '8px' }}>
          Mesaj gönderilemedi. Lütfen tekrar deneyin.
        </div>
      )}

      <button
        onClick={send}
        disabled={!f.message.trim() || status === 'loading'}
        style={{
          width: '100%', padding: '14px', cursor: f.message.trim() && status !== 'loading' ? 'pointer' : 'not-allowed',
          background: onDark ? 'var(--ivory)' : 'var(--wine)',
          color: onDark ? 'var(--wine)' : 'var(--ivory)',
          border: 'none', borderRadius: '999px',
          fontFamily: "'Jost', sans-serif", fontSize: '.78rem', letterSpacing: '.22em', textTransform: 'uppercase',
          opacity: f.message.trim() && status !== 'loading' ? 1 : 0.55, transition: 'background .2s',
        }}
      >
        {status === 'loading' ? 'Gönderiliyor…' : 'Gönder'}
      </button>
    </div>
  );
}
