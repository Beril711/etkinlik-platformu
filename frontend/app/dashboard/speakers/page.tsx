'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react';

export default function SpeakersPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [speakers, setSpeakers] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [editItem, setEditItem] = useState<any>(null);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [form, setForm] = useState({ fullName: '', title: '', bio: '', linkedin: '', twitter: '', website: '', photo: '', eventId: '' });

  useEffect(() => {
    const t = localStorage.getItem('token') || '';
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    if (!t) { router.push('/login'); return; }
    loadEvents(t, u.tenantId);
  }, []);

  const loadEvents = async (t: string, tenantId: string) => {
    const res = await fetch(`http://localhost:3001/api/events/tenant/${tenantId}`, { headers: { Authorization: `Bearer ${t}` } });
    const data = await res.json();
    const evs = Array.isArray(data) ? data : [];
    setEvents(evs);
    if (evs.length > 0) { setSelectedEvent(evs[0].id); loadSpeakers(evs[0].id, t); }
    else setLoading(false);
  };

  const loadSpeakers = async (eventId: string, t?: string) => {
    setLoading(true);
    const token = t || localStorage.getItem('token') || '';
    try {
      const res = await fetch(`http://localhost:3001/api/speakers/event/${eventId}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setSpeakers(Array.isArray(data) ? data : []);
    } finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ fullName: '', title: '', bio: '', linkedin: '', twitter: '', website: '', photo: '', eventId: selectedEvent });
    setError('');
    setShow(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({
      fullName: item.fullName || '',
      title: item.title || '',
      bio: item.bio || '',
      linkedin: item.linkedin || '',
      twitter: item.twitter || '',
      website: item.website || '',
      photo: item.photo || '',
      eventId: item.eventId,
    });
    setError('');
    setShow(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const t = localStorage.getItem('token') || '';
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('http://localhost:3001/api/uploads', {
        method: 'POST',
        headers: { Authorization: `Bearer ${t}` },
        body: formData,
      });
      const data = await res.json();
      setForm(f => ({ ...f, photo: data.url }));
    } finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.fullName) { setError('İsim zorunludur'); return; }
    const t = localStorage.getItem('token') || '';
    setSaving(true); setError('');
    try {
      const url = editItem ? `http://localhost:3001/api/speakers/${editItem.id}` : 'http://localhost:3001/api/speakers';
      const res = await fetch(url, {
        method: editItem ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
        body: JSON.stringify({ ...form, eventId: selectedEvent }),
      });
      if (!res.ok) { const err = await res.json(); setError(err.message || 'Hata'); return; }
      setShow(false);
      loadSpeakers(selectedEvent);
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    const t = localStorage.getItem('token') || '';
    await fetch(`http://localhost:3001/api/speakers/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${t}` } });
    loadSpeakers(selectedEvent);
  };

  const inputStyle = { width: '100%', background: 'var(--ivory)', border: '1px solid var(--stone-soft)', padding: '10px 14px', fontSize: '.9rem', fontFamily: 'Jost, sans-serif', color: 'var(--ink)', outline: 'none' };
  const labelStyle = { display: 'block' as const, fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase' as const, color: 'var(--wine)', marginBottom: '6px' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid var(--stone-soft)' }}>
        <div>
          <span className="eyebrow">Yönetim</span>
          <h2 style={{ fontSize: '2.2rem', marginTop: '10px' }}>Konuşmacılar</h2>
        </div>
        <button onClick={openAdd} className="btn btn-primary" disabled={!selectedEvent}>+ Yeni Konuşmacı</button>
      </div>

      {events.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <label style={labelStyle}>Etkinlik Seç</label>
          <select value={selectedEvent} onChange={e => { setSelectedEvent(e.target.value); loadSpeakers(e.target.value); }} style={{ ...inputStyle, maxWidth: '400px' }}>
            {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
          </select>
        </div>
      )}

      <Table aria-label="Konuşmacılar" isStriped>
        <TableHeader>
          <TableColumn>AD SOYAD</TableColumn>
          <TableColumn>UNVAN</TableColumn>
          <TableColumn>BİYOGRAFİ</TableColumn>
          <TableColumn>İŞLEMLER</TableColumn>
        </TableHeader>
        <TableBody isLoading={loading} emptyContent="Henüz konuşmacı yok">
          {speakers.map((s) => (
            <TableRow key={s.id}>
              <TableCell>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {s.photo ? (
                    <img src={`http://localhost:3001${s.photo}`} alt={s.fullName}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--wine)', color: 'var(--ivory)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.75rem', fontWeight: 600, flexShrink: 0, fontFamily: 'Cormorant Garamond, serif' }}>
                      {s.fullName.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
                    </div>
                  )}
                  <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600 }}>{s.fullName}</span>
                </div>
              </TableCell>
              <TableCell style={{ color: 'var(--wine)', fontSize: '.85rem' }}>{s.title || '-'}</TableCell>
              <TableCell style={{ color: 'var(--graphite)', fontSize: '.85rem', maxWidth: '300px' }}>{s.bio ? s.bio.slice(0, 60) + '...' : '-'}</TableCell>
              <TableCell>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => openEdit(s)} style={{ fontSize: '.72rem', color: 'var(--wine)', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Düzenle</button>
                  <button onClick={() => handleDelete(s.id)} style={{ fontSize: '.72rem', color: 'var(--graphite)', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Sil</button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {show && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(27,25,22,.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--paper)', width: '100%', maxWidth: '560px', margin: '0 16px', maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid var(--stone-soft)' }}>
              <h3 style={{ fontSize: '1.6rem' }}>{editItem ? 'Konuşmacıyı Düzenle' : 'Yeni Konuşmacı'}</h3>
              <button onClick={() => setShow(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--stone)' }}>×</button>
            </div>
            <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {error && <div style={{ background: 'var(--wine-tint)', borderLeft: '3px solid var(--wine)', padding: '10px 16px', fontSize: '.85rem', color: 'var(--wine-deep)' }}>{error}</div>}

              {/* Fotoğraf */}
              <div>
                <label style={labelStyle}>Fotoğraf</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {form.photo ? (
                    <img src={`http://localhost:3001${form.photo}`} alt="Önizleme"
                      style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--stone-soft)', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--wine)', color: 'var(--ivory)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', fontWeight: 600, flexShrink: 0 }}>
                      {form.fullName ? form.fullName.split(' ').map(n => n[0]).slice(0, 2).join('') : '?'}
                    </div>
                  )}
                  <div style={{ flex: 1 }}>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload}
                      style={{ ...inputStyle, padding: '6px 14px', fontSize: '.82rem' }} />
                    {uploading && <div style={{ fontSize: '.75rem', color: 'var(--graphite)', marginTop: '4px' }}>Yükleniyor...</div>}
                  </div>
                </div>
              </div>

              <div><label style={labelStyle}>Ad Soyad *</label><input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>Unvan</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} placeholder="Prof. Dr. / Yazılım Müh." /></div>
              <div><label style={labelStyle}>Biyografi</label><textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div><label style={labelStyle}>LinkedIn</label><input value={form.linkedin} onChange={e => setForm({ ...form, linkedin: e.target.value })} style={inputStyle} /></div>
                <div><label style={labelStyle}>Website</label><input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} style={inputStyle} /></div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '20px 28px', borderTop: '1px solid var(--stone-soft)' }}>
              <button onClick={() => setShow(false)} className="btn btn-ghost" style={{ padding: '10px 20px' }}>İptal</button>
              <button onClick={handleSave} disabled={saving || uploading} className="btn btn-primary" style={{ padding: '10px 24px' }}>
                {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}