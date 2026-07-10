'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

const inputStyle = {
  width: '100%', padding: '14px 16px',
  border: '1px solid var(--stone-soft)',
  background: 'var(--paper)',
  fontFamily: "'Jost', sans-serif",
  fontSize: '1rem', outline: 'none',
  boxSizing: 'border-box' as const,
};

const labelStyle = {
  display: 'block', fontSize: '.68rem',
  letterSpacing: '.22em', textTransform: 'uppercase' as const,
  color: 'var(--wine)', marginBottom: '8px',
};

export default function KayitPage() {
  const { slug } = useParams<{ slug: string }>();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    participantType: 'student',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async () => {
    if (!form.fullName || !form.email) return;
    setStatus('loading');
    setErrorMsg('');

    try {
      const tenantRes = await fetch(`${API}/tenants/slug/${slug}`);
      if (!tenantRes.ok) throw new Error('Tenant bulunamadı');
      const tenant = await tenantRes.json();

      const eventsRes = await fetch(`${API}/events/tenant/${tenant.id}`);
      const events = await eventsRes.json();
      const activeEvent = Array.isArray(events)
        ? events.find((e: any) => e.isPublished) || events[0]
        : null;
      if (!activeEvent) throw new Error('Aktif etkinlik bulunamadı');

      const res = await fetch(`${API}/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          eventId: activeEvent.id,
          eventTitle: activeEvent.title,
        }),
      });

      if (res.status === 409) {
        setErrorMsg('Bu e-posta adresi ile zaten kayıt yapılmış.');
        setStatus('error');
        return;
      }

      if (!res.ok) throw new Error('Kayıt başarısız');
      setStatus('success');
    } catch (err: any) {
      setErrorMsg(err.message || 'Bir hata oluştu.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <section style={{ padding: '120px 0', textAlign: 'center', background: 'var(--ivory)' }}>
        <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ fontSize: '3rem', color: 'var(--wine)', marginBottom: '24px' }}>✓</div>
          <h2 style={{ fontSize: '2.4rem', marginBottom: '16px' }}>Kaydınız Alındı!</h2>
          <p style={{ color: 'var(--graphite)', fontSize: '1.1rem', maxWidth: '40ch', margin: '0 auto', lineHeight: 1.7 }}>
            Onay e-postası adresinize gönderilmiştir. Katılımınız için teşekkür ederiz.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: '88px 0', background: 'var(--ivory)' }}>
      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '0 32px' }}>
        <div style={{ marginBottom: '48px' }}>
          <span className="eyebrow">Etkinliğe Katıl</span>
          <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>Kayıt Ol</h2>
          <p style={{ color: 'var(--graphite)', marginTop: '12px', fontSize: '1rem', lineHeight: 1.6 }}>
            Etkinliğe katılmak için aşağıdaki formu doldurun.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Ad Soyad */}
          <div>
            <label style={labelStyle}>Ad Soyad *</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
              style={inputStyle}
            />
          </div>

          {/* E-posta */}
          <div>
            <label style={labelStyle}>E-posta *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              style={inputStyle}
            />
          </div>

          {/* Telefon */}
          <div>
            <label style={labelStyle}>Telefon</label>
            <input
              type="tel"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="05XX XXX XX XX"
              style={inputStyle}
            />
          </div>

          {/* Kurum */}
          <div>
            <label style={labelStyle}>Kurum / Üniversite</label>
            <input
              type="text"
              value={form.organization}
              onChange={e => setForm(f => ({ ...f, organization: e.target.value }))}
              placeholder="Ahi Evran Üniversitesi"
              style={inputStyle}
            />
          </div>

          {/* Katılımcı Tipi */}
          <div>
            <label style={labelStyle}>Katılımcı Tipi *</label>
            <select
              value={form.participantType}
              onChange={e => setForm(f => ({ ...f, participantType: e.target.value }))}
              style={inputStyle}
            >
              <option value="student">Öğrenci</option>
              <option value="academic">Akademisyen</option>
              <option value="external">Dış Katılımcı</option>
            </select>
          </div>

          {/* Hata mesajı */}
          {status === 'error' && (
            <div style={{ padding: '12px 16px', background: 'var(--wine-tint)', borderLeft: '3px solid var(--wine)', color: 'var(--wine-deep)', fontSize: '.9rem' }}>
              {errorMsg}
            </div>
          )}

          {/* Gönder */}
          <button
            onClick={handleSubmit}
            disabled={status === 'loading' || !form.fullName || !form.email}
            className="btn btn-primary"
            style={{
              width: '100%',
              textAlign: 'center',
              opacity: status === 'loading' || !form.fullName || !form.email ? 0.6 : 1,
              cursor: status === 'loading' ? 'wait' : 'pointer',
            }}
          >
            {status === 'loading' ? 'Gönderiliyor...' : 'Kaydımı Tamamla'}
          </button>
        </div>
      </div>
    </section>
  );
}