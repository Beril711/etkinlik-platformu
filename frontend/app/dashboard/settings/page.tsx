'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    contactEmail: '',
    website: '',
    primaryColor: '',
    instagram: '',
    twitter: '',
    facebook: '',
    linkedin: '',
    youtube: '',
  });

  useEffect(() => {
    const t = localStorage.getItem('token') || '';
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    if (!t) { router.push('/login'); return; }
    fetch(`http://localhost:3001/api/tenants/slug/ahievran`, {
      headers: { Authorization: `Bearer ${t}` },
    })
      .then(r => r.json())
      .then(data => {
        setForm({
          name: data.name || '',
          contactEmail: data.contactEmail || '',
          website: data.website || '',
          primaryColor: data.primaryColor || '',
          instagram: data.instagram || '',
          twitter: data.twitter || '',
          facebook: data.facebook || '',
          linkedin: data.linkedin || '',
          youtube: data.youtube || '',
        });
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSaved(false);
    const t = localStorage.getItem('token') || '';
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    try {
      const tenantRes = await fetch(`http://localhost:3001/api/tenants/slug/ahievran`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const tenant = await tenantRes.json();

      const res = await fetch(`http://localhost:3001/api/tenants/${tenant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) { setError('Kaydetme hatası'); return; }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: '100%', background: 'var(--ivory)',
    border: '1px solid var(--stone-soft)',
    padding: '10px 14px', fontSize: '.9rem',
    fontFamily: 'Jost, sans-serif', color: 'var(--ink)', outline: 'none',
  };
  const labelStyle = {
    display: 'block' as const, fontSize: '.68rem',
    letterSpacing: '.22em', textTransform: 'uppercase' as const,
    color: 'var(--wine)', marginBottom: '6px',
  };

  return (
    <div>
      <div style={{ marginBottom: '36px', paddingBottom: '24px', borderBottom: '1px solid var(--stone-soft)' }}>
        <span className="eyebrow">Yönetim</span>
        <h2 style={{ fontSize: '2.2rem', marginTop: '10px' }}>Site Ayarları</h2>
        <p style={{ color: 'var(--graphite)', fontSize: '.9rem', marginTop: '8px' }}>
          Kurum adı, iletişim bilgileri ve site kimliği buradan yönetilir.
        </p>
      </div>

      <div style={{ maxWidth: '960px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {error && (
          <div style={{ background: 'var(--wine-tint)', borderLeft: '3px solid var(--wine)', padding: '10px 16px', fontSize: '.85rem', color: 'var(--wine-deep)' }}>
            {error}
          </div>
        )}
        {saved && (
          <div style={{ background: '#E4EDE4', borderLeft: '3px solid #2F5D3A', padding: '10px 16px', fontSize: '.85rem', color: '#2F5D3A' }}>
            ✓ Ayarlar kaydedildi
          </div>
        )}

        {/* Üst alanlar — dar sütunda alt alta */}
        <div style={{ maxWidth: '560px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={labelStyle}>Kurum / Etkinlik Adı</label>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>İletişim E-postası</label>
          <input type="email" value={form.contactEmail} onChange={e => setForm({ ...form, contactEmail: e.target.value })} style={inputStyle} placeholder="iletisim@kurum.edu.tr" />
        </div>

        <div>
          <label style={labelStyle}>Web Sitesi</label>
          <input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} style={inputStyle} placeholder="kurum.edu.tr" />
        </div>

        <div>
          <label style={labelStyle}>Ana Renk (HEX)</label>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input value={form.primaryColor} onChange={e => setForm({ ...form, primaryColor: e.target.value })} style={{ ...inputStyle, flex: 1 }} placeholder="#6B1622" />
            {form.primaryColor && (
              <div style={{ width: '40px', height: '40px', background: form.primaryColor, border: '1px solid var(--stone-soft)', flexShrink: 0 }} />
            )}
          </div>
        </div>
        </div>
        {/* /Üst alanlar */}

        {/* Sosyal Medya — tam genişlik, otomatik sütunlar */}
        <div style={{ paddingTop: '4px', marginTop: '4px', borderTop: '1px solid var(--stone-soft)' }}>
          <div style={{ ...labelStyle, color: 'var(--graphite)', marginTop: '20px', marginBottom: '4px' }}>Sosyal Medya</div>
          <p style={{ fontSize: '.78rem', color: 'var(--stone)', marginBottom: '18px' }}>
            Girilen hesaplar sitenizin alt bilgisinde (footer) ikon olarak gösterilir. Tam URL girin.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Instagram</label>
              <input value={form.instagram} onChange={e => setForm({ ...form, instagram: e.target.value })} style={inputStyle} placeholder="https://instagram.com/kurum" />
            </div>
            <div>
              <label style={labelStyle}>X (Twitter)</label>
              <input value={form.twitter} onChange={e => setForm({ ...form, twitter: e.target.value })} style={inputStyle} placeholder="https://x.com/kurum" />
            </div>
            <div>
              <label style={labelStyle}>Facebook</label>
              <input value={form.facebook} onChange={e => setForm({ ...form, facebook: e.target.value })} style={inputStyle} placeholder="https://facebook.com/kurum" />
            </div>
            <div>
              <label style={labelStyle}>LinkedIn</label>
              <input value={form.linkedin} onChange={e => setForm({ ...form, linkedin: e.target.value })} style={inputStyle} placeholder="https://linkedin.com/company/kurum" />
            </div>
            <div>
              <label style={labelStyle}>YouTube</label>
              <input value={form.youtube} onChange={e => setForm({ ...form, youtube: e.target.value })} style={inputStyle} placeholder="https://youtube.com/@kurum" />
            </div>
          </div>
        </div>

        <div style={{ paddingTop: '8px' }}>
          <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ padding: '12px 32px' }}>
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
      </div>
    </div>
  );
}