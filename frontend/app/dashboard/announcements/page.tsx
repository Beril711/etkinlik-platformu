'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react';

export default function AnnouncementsPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editItem, setEditItem] = useState<any>(null);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [form, setForm] = useState({ title: '', content: '', isPublished: false });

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
    if (evs.length > 0) { setSelectedEvent(evs[0].id); loadItems(evs[0].id, t); }
    else setLoading(false);
  };

  const loadItems = async (eventId: string, t?: string) => {
    setLoading(true);
    const token = t || localStorage.getItem('token') || '';
    try {
      const res = await fetch(`http://localhost:3001/api/announcements/event/${eventId}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } finally { setLoading(false); }
  };

  const openAdd = () => { setEditItem(null); setForm({ title: '', content: '', isPublished: false }); setError(''); setShow(true); };
  const openEdit = (item: any) => { setEditItem(item); setForm({ title: item.title || '', content: item.content || '', isPublished: item.isPublished || false }); setError(''); setShow(true); };

  const handleSave = async () => {
    if (!form.title || !form.content) { setError('Başlık ve içerik zorunludur'); return; }
    const t = localStorage.getItem('token') || '';
    setSaving(true); setError('');
    try {
      const url = editItem ? `http://localhost:3001/api/announcements/${editItem.id}` : 'http://localhost:3001/api/announcements';
      const res = await fetch(url, { method: editItem ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: JSON.stringify({ ...form, eventId: selectedEvent, publishedAt: form.isPublished ? new Date().toISOString() : null }) });
      if (!res.ok) { const err = await res.json(); setError(err.message || 'Hata'); return; }
      setShow(false); loadItems(selectedEvent);
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    const t = localStorage.getItem('token') || '';
    await fetch(`http://localhost:3001/api/announcements/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${t}` } });
    loadItems(selectedEvent);
  };

  const inputStyle = { width: '100%', background: 'var(--ivory)', border: '1px solid var(--stone-soft)', padding: '10px 14px', fontSize: '.9rem', fontFamily: 'Jost, sans-serif', color: 'var(--ink)', outline: 'none' };
  const labelStyle = { display: 'block' as const, fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase' as const, color: 'var(--wine)', marginBottom: '6px' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid var(--stone-soft)' }}>
        <div><span className="eyebrow">Yönetim</span><h2 style={{ fontSize: '2.2rem', marginTop: '10px' }}>Duyurular</h2></div>
        <button onClick={openAdd} className="btn btn-primary" disabled={!selectedEvent}>+ Yeni Duyuru</button>
      </div>

      {events.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <label style={labelStyle}>Etkinlik Seç</label>
          <select value={selectedEvent} onChange={e => { setSelectedEvent(e.target.value); loadItems(e.target.value); }} style={{ ...inputStyle, maxWidth: '400px' }}>
            {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
          </select>
        </div>
      )}

      <Table aria-label="Duyurular" isStriped>
        <TableHeader>
          <TableColumn>BAŞLIK</TableColumn>
          <TableColumn>İÇERİK</TableColumn>
          <TableColumn>DURUM</TableColumn>
          <TableColumn>İŞLEMLER</TableColumn>
        </TableHeader>
        <TableBody isLoading={loading} emptyContent="Henüz duyuru yok">
          {items.map((a) => (
            <TableRow key={a.id}>
              <TableCell style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600 }}>{a.title}</TableCell>
              <TableCell style={{ color: 'var(--graphite)', fontSize: '.85rem', maxWidth: '350px' }}>{a.content ? a.content.slice(0, 60) + '...' : '-'}</TableCell>
              <TableCell>
                <span style={{ fontSize: '.62rem', letterSpacing: '.1em', textTransform: 'uppercase', padding: '4px 10px', borderRadius: '20px', background: a.isPublished ? '#E4EDE4' : '#EFE8DC', color: a.isPublished ? '#2F5D3A' : '#7A6A45' }}>
                  {a.isPublished ? 'Yayında' : 'Taslak'}
                </span>
              </TableCell>
              <TableCell>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => openEdit(a)} style={{ fontSize: '.72rem', color: 'var(--wine)', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Düzenle</button>
                  <button onClick={() => handleDelete(a.id)} style={{ fontSize: '.72rem', color: 'var(--graphite)', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Sil</button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {show && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(27,25,22,.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--paper)', width: '100%', maxWidth: '560px', margin: '0 16px', boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid var(--stone-soft)' }}>
              <h3 style={{ fontSize: '1.6rem' }}>{editItem ? 'Duyuruyu Düzenle' : 'Yeni Duyuru'}</h3>
              <button onClick={() => setShow(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--stone)' }}>×</button>
            </div>
            <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {error && <div style={{ background: 'var(--wine-tint)', borderLeft: '3px solid var(--wine)', padding: '10px 16px', fontSize: '.85rem', color: 'var(--wine-deep)' }}>{error}</div>}
              <div><label style={labelStyle}>Başlık *</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>İçerik *</label><textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={5} style={{ ...inputStyle, resize: 'vertical' }} /></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '.85rem', color: 'var(--graphite)' }}>
                <input type="checkbox" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} />
                Hemen yayınla
              </label>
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