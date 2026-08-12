'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getTenantBySlug, getPublishedEvent } from '@/lib/api/public';
import type { Event, CustomFieldDef } from '@/lib/types/public';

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
  const [event, setEvent] = useState<Event | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    participantType: 'student',
  });
  const [customData, setCustomData] = useState<Record<string, any>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // Aktif etkinliği yükle — ek alan tanımlarını (customFields) buradan alıyoruz.
  useEffect(() => {
    (async () => {
      try {
        const tenant = await getTenantBySlug(slug);
        if (!tenant) return;
        setEvent(await getPublishedEvent(tenant.id));
      } catch { /* sessiz geç — form yine standart alanlarla çalışır */ }
    })();
  }, [slug]);

  const customFields: CustomFieldDef[] = event?.customFields ?? [];
  const setCustom = (id: string, value: any) => setCustomData(d => ({ ...d, [id]: value }));

  const handleSubmit = async () => {
    if (!form.fullName || !form.email) return;

    // Zorunlu ek alan kontrolü
    for (const f of customFields) {
      if (!f.required) continue;
      const v = customData[f.id];
      const empty = f.type === 'checkbox' ? !v : (v === undefined || v === null || String(v).trim() === '');
      if (empty) {
        setErrorMsg(`"${f.label}" alanı zorunludur.`);
        setStatus('error');
        return;
      }
    }

    setStatus('loading');
    setErrorMsg('');

    try {
      const tenant = await getTenantBySlug(slug);
      if (!tenant) throw new Error('Tenant bulunamadı');

      const activeEvent = event ?? await getPublishedEvent(tenant.id);
      if (!activeEvent) throw new Error('Aktif etkinlik bulunamadı');

      const res = await fetch(`${API}/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          customData,
          eventId: activeEvent.id,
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

  const renderCustomField = (f: CustomFieldDef) => {
    const val = customData[f.id] ?? '';
    if (f.type === 'checkbox') {
      return (
        <label key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: 'var(--graphite)', fontSize: '.95rem' }}>
          <input type="checkbox" checked={!!customData[f.id]} onChange={e => setCustom(f.id, e.target.checked)} />
          {f.label}{f.required ? ' *' : ''}
        </label>
      );
    }
    return (
      <div key={f.id}>
        <label style={labelStyle}>{f.label}{f.required ? ' *' : ''}</label>
        {f.type === 'textarea' ? (
          <textarea value={val} rows={3} placeholder={f.placeholder || ''}
            onChange={e => setCustom(f.id, e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
        ) : f.type === 'select' ? (
          <select value={val} onChange={e => setCustom(f.id, e.target.value)} style={inputStyle}>
            <option value="">Seçiniz…</option>
            {(f.options || []).map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        ) : (
          <input
            type={f.type === 'number' ? 'number' : f.type === 'email' ? 'email' : f.type === 'phone' ? 'tel' : 'text'}
            value={val} placeholder={f.placeholder || ''}
            onChange={e => setCustom(f.id, e.target.value)} style={inputStyle} />
        )}
      </div>
    );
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
            <input type="text" required value={form.fullName}
              onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} style={inputStyle} />
          </div>

          {/* E-posta */}
          <div>
            <label style={labelStyle}>E-posta *</label>
            <input type="email" required value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))} style={inputStyle} />
          </div>

          {/* Telefon */}
          <div>
            <label style={labelStyle}>Telefon</label>
            <input type="tel" value={form.phone} placeholder="05XX XXX XX XX"
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} style={inputStyle} />
          </div>

          {/* Kurum */}
          <div>
            <label style={labelStyle}>Kurum / Üniversite</label>
            <input type="text" value={form.organization} placeholder="Ahi Evran Üniversitesi"
              onChange={e => setForm(f => ({ ...f, organization: e.target.value }))} style={inputStyle} />
          </div>

          {/* Katılımcı Tipi */}
          <div>
            <label style={labelStyle}>Katılımcı Tipi *</label>
            <select value={form.participantType}
              onChange={e => setForm(f => ({ ...f, participantType: e.target.value }))} style={inputStyle}>
              <option value="student">Öğrenci</option>
              <option value="academic">Akademisyen</option>
              <option value="external">Dış Katılımcı</option>
            </select>
          </div>

          {/* Etkinliğe özel ek alanlar */}
          {customFields.map(renderCustomField)}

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
