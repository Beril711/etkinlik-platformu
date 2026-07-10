'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react';

export default function SessionsPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [speakers, setSpeakers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editItem, setEditItem] = useState<any>(null);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [form, setForm] = useState({ title: '', description: '', startTime: '', endTime: '', hall: '', speakerId: '' });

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
    if (evs.length > 0) { setSelectedEvent(evs[0].id); loadSessions(evs[0].id, t); loadSpeakers(evs[0].id, t); }
    else setLoading(false);
  };

  const loadSessions = async (eventId: string, t?: string) => {
    setLoading(true);
    const token = t || localStorage.getItem('token') || '';
    try {
      const res = await fetch(`http://localhost:3001/api/sessions/event/${eventId}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setSessions(Array.isArray(data) ? data : []);
    } finally { setLoading(false); }
  };

  const loadSpeakers = async (eventId: string, t?: string) => {
    const token = t || localStorage.getItem('token') || '';
    const res = await fetch(`http://localhost:3001/api/speakers/event/${eventId}`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setSpeakers(Array.isArray(data) ? data : []);
  };

  const onEventChange = (eventId: string) => { setSelectedEvent(eventId); loadSessions(eventId); loadSpeakers(eventId); };

  const openAdd = () => { setEditItem(null); setForm({ title: '', description: '', startTime: '', endTime: '', hall: '', speakerId: '' }); setError(''); setShow(true); };
  const openEdit = (item: any) => { setEditItem(item); setForm({ title: item.title || '', description: item.description || '', startTime: item.startTime ? item.startTime.slice(0, 16) : '', endTime: item.endTime ? item.endTime.slice(0, 16) : '', hall: item.hall || '', speakerId: item.speakerId || '' }); setError(''); setShow(true); };

  const handleSave = async () => {
    if (!form.title) { setError('Başlık zorunludur'); return; }
    if (!form.startTime || !form.endTime) { setError('Saat bilgileri zorunludur'); return; }
    const t = localStorage.getItem('token') || '';
    setSaving(true); setError('');
    try {
      const body: any = { ...form, eventId: selectedEvent };
      if (!body.speakerId) delete body.speakerId;
      const url = editItem ? `http://localhost:3001/api/sessions/${editItem.id}` : 'http://localhost:3001/api/sessions';
      const res = await fetch(url, { method: editItem ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: JSON.stringify(body) });
      if (!res.ok) { const err = await res.json(); setError(err.message || 'Hata'); return; }
      setShow(false); loadSessions(selectedEvent);
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    const t = localStorage.getItem('token') || '';
    await fetch(`http://localhost:3001/api/sessions/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${t}` } });
    loadSessions(selectedEvent);
  };

  const fmtTime = (d: string) => d ? new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-';
  const inputStyle = { width: '100%', background: 'var(--ivory)', border: '1px solid var(--stone-soft)', padding: '10px 14px', fontSize: '.9rem', fontFamily: 'Jost, sans-serif', color: 'var(--ink)', outline: 'none' };
  const labelStyle = { display: 'block' as const, fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase' as const, color: 'var(--wine)', marginBottom: '6px' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid var(--stone-soft)' }}>
        <div><span className="eyebrow">Yönetim</span><h2 style={{ fontSize: '2.2rem', marginTop: '10px' }}>Program</h2></div>
        <button onClick={openAdd} className="btn btn-primary" disabled={!selectedEvent}>+ Yeni Oturum</button>
      </div>

      {events.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <label style={labelStyle}>Etkinlik Seç</label>
          <select value={selectedEvent} onChange={e => onEventChange(e.target.value)} style={{ ...inputStyle, maxWidth: '400px' }}>
            {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
          </select>
        </div>
      )}

      <Table aria-label="Program" isStriped>
        <TableHeader>
          <TableColumn>OTURUM</TableColumn>
          <TableColumn>SALON</TableColumn>
          <TableColumn>BAŞLANGIÇ</TableColumn>
          <TableColumn>BİTİŞ</TableColumn>
          <TableColumn>KONUŞMACI</TableColumn>
          <TableColumn>İŞLEMLER</TableColumn>
        </TableHeader>
        <TableBody isLoading={loading} emptyContent="Henüz oturum yok">
          {sessions.map((s) => (
            <TableRow key={s.id}>
              <TableCell style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600 }}>{s.title}</TableCell>
              <TableCell style={{ fontSize: '.85rem' }}>{s.hall || '-'}</TableCell>
              <TableCell style={{ fontSize: '.85rem' }}>{fmtTime(s.startTime)}</TableCell>
              <TableCell style={{ fontSize: '.85rem' }}>{fmtTime(s.endTime)}</TableCell>
              <TableCell style={{ color: 'var(--wine)', fontSize: '.85rem' }}>{s.speaker?.fullName || '-'}</TableCell>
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
              <h3 style={{ fontSize: '1.6rem' }}>{editItem ? 'Oturumu Düzenle' : 'Yeni Oturum'}</h3>
              <button onClick={() => setShow(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--stone)' }}>×</button>
            </div>
            <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {error && <div style={{ background: 'var(--wine-tint)', borderLeft: '3px solid var(--wine)', padding: '10px 16px', fontSize: '.85rem', color: 'var(--wine-deep)' }}>{error}</div>}
              <div><label style={labelStyle}>Oturum Başlığı *</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>Açıklama</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} style={{ ...inputStyle, resize: 'vertical' }} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div><label style={labelStyle}>Başlangıç *</label><input type="datetime-local" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} style={inputStyle} /></div>
                <div><label style={labelStyle}>Bitiş *</label><input type="datetime-local" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} style={inputStyle} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div><label style={labelStyle}>Salon</label><input value={form.hall} onChange={e => setForm({ ...form, hall: e.target.value })} style={inputStyle} placeholder="Salon A" /></div>
                <div><label style={labelStyle}>Konuşmacı</label>
                  <select value={form.speakerId} onChange={e => setForm({ ...form, speakerId: e.target.value })} style={inputStyle}>
                    <option value="">— Seçiniz —</option>
                    {speakers.map(sp => <option key={sp.id} value={sp.id}>{sp.fullName}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '20px 28px', borderTop: '1px solid var(--stone-soft)' }}>
              <button onClick={() => setShow(false)} className="btn btn-ghost" style={{ padding: '10px 20px' }}>İptal</button>
              <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ padding: '10px 24px' }}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}