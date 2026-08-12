'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = 'http://localhost:3001/api';

export default function ComplaintsPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem('token') || '';
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    if (!t) { router.push('/login'); return; }
    load(u.tenantId, t);
  }, []);

  const load = async (tenantId: string, t?: string) => {
    if (!tenantId) { setLoading(false); return; }
    setLoading(true);
    const token = t || localStorage.getItem('token') || '';
    try {
      const res = await fetch(`${API}/contact-messages/tenant/${tenantId}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } finally { setLoading(false); }
  };

  const reload = () => {
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    load(u.tenantId);
  };

  const markRead = async (id: string) => {
    const t = localStorage.getItem('token') || '';
    await fetch(`${API}/contact-messages/${id}/read`, { method: 'PATCH', headers: { Authorization: `Bearer ${t}` } });
    reload();
  };

  const remove = async (id: string) => {
    if (!confirm('Bu mesajı silmek istediğinize emin misiniz?')) return;
    const t = localStorage.getItem('token') || '';
    await fetch(`${API}/contact-messages/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${t}` } });
    reload();
  };

  const fmt = (d: string) => d ? new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
  const unread = messages.filter(m => !m.isRead).length;

  return (
    <div>
      <div style={{ marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid var(--stone-soft)' }}>
        <span className="eyebrow">Yönetim</span>
        <h2 style={{ fontSize: '2.2rem', marginTop: '10px' }}>Şikayetler</h2>
        <p style={{ color: 'var(--graphite)', fontSize: '.9rem', marginTop: '8px' }}>
          İletişim formundan gelen mesajlar burada listelenir.{unread > 0 && <> <strong style={{ color: 'var(--wine)' }}>{unread} okunmamış</strong> mesaj var.</>}
        </p>
      </div>

      {loading ? (
        <p style={{ color: 'var(--graphite)' }}>Yükleniyor…</p>
      ) : messages.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--graphite)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '12px', color: 'var(--wine)', opacity: 0.3 }}>✦</div>
          <p>Henüz mesaj yok.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '820px' }}>
          {messages.map(m => (
            <div key={m.id} style={{
              background: 'var(--paper)',
              border: '1px solid var(--stone-soft)',
              borderLeft: `3px solid ${m.isRead ? 'var(--stone-soft)' : 'var(--wine)'}`,
              padding: '18px 22px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', marginBottom: '10px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.05rem', fontWeight: 600 }}>{m.name || 'İsimsiz'}</span>
                    {!m.isRead && <span style={{ fontSize: '.6rem', letterSpacing: '.1em', textTransform: 'uppercase', background: 'var(--wine)', color: 'var(--ivory)', padding: '2px 8px', borderRadius: '20px' }}>Yeni</span>}
                  </div>
                  {m.email && (
                    <a href={`mailto:${m.email}`} style={{ fontSize: '.82rem', color: 'var(--wine)' }}>{m.email}</a>
                  )}
                </div>
                <span style={{ fontSize: '.75rem', color: 'var(--stone)', whiteSpace: 'nowrap' }}>{fmt(m.createdAt)}</span>
              </div>

              {m.subject && <div style={{ fontSize: '.72rem', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--wine)', marginBottom: '6px' }}>{m.subject}</div>}
              <p style={{ fontSize: '.92rem', color: 'var(--ink)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{m.message}</p>

              <div style={{ display: 'flex', gap: '14px', marginTop: '14px' }}>
                {!m.isRead && (
                  <button onClick={() => markRead(m.id)} style={{ fontSize: '.72rem', color: 'var(--wine)', letterSpacing: '.06em', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Okundu işaretle</button>
                )}
                <button onClick={() => remove(m.id)} style={{ fontSize: '.72rem', color: 'var(--graphite)', letterSpacing: '.06em', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Sil</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
