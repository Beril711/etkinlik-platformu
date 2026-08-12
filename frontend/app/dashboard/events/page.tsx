'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react';

export default function EventsPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState<any>({ title: '', description: '', venue: '', venueAddress: '', startDate: '', endDate: '', isPublished: false, customFields: [] });

  useEffect(() => {
    const t = localStorage.getItem('token') || '';
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    if (!t) { router.push('/login'); return; }
    loadEvents(t, u.tenantId);
  }, []);

  const loadEvents = async (t: string, tenantId: string) => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3001/api/events/tenant/${tenantId}`, { headers: { Authorization: `Bearer ${t}` } });
      const data = await res.json();
      setEvents(Array.isArray(data) ? data : []);
    } finally { setLoading(false); }
  };

  const openAdd = () => { setEditItem(null); setForm({ title: '', description: '', venue: '', venueAddress: '', startDate: '', endDate: '', isPublished: false, customFields: [] }); setError(''); setShow(true); };
  const openEdit = (item: any) => { setEditItem(item); setForm({ title: item.title || '', description: item.description || '', venue: item.venue || '', venueAddress: item.venueAddress || '', startDate: item.startDate ? item.startDate.slice(0, 16) : '', endDate: item.endDate ? item.endDate.slice(0, 16) : '', isPublished: item.isPublished || false, customFields: Array.isArray(item.customFields) ? item.customFields : [] }); setError(''); setShow(true); };

  // --- Kayıt formu alan yönetimi ---
  const FIELD_TYPES: { value: string; label: string }[] = [
    { value: 'text', label: 'Kısa metin' },
    { value: 'textarea', label: 'Uzun metin' },
    { value: 'number', label: 'Sayı' },
    { value: 'email', label: 'E-posta' },
    { value: 'phone', label: 'Telefon' },
    { value: 'select', label: 'Açılır liste' },
    { value: 'checkbox', label: 'Onay kutusu' },
  ];
  const addField = () => setForm((f: any) => ({ ...f, customFields: [...(f.customFields || []), { id: `f_${Date.now()}`, label: '', type: 'text', required: false, options: [] }] }));
  const updateField = (id: string, patch: any) => setForm((f: any) => ({ ...f, customFields: (f.customFields || []).map((c: any) => c.id === id ? { ...c, ...patch } : c) }));
  const removeField = (id: string) => setForm((f: any) => ({ ...f, customFields: (f.customFields || []).filter((c: any) => c.id !== id) }));

  const handleSave = async () => {
    if (!form.title) { setError('Etkinlik adı zorunludur'); return; }
    if (!form.startDate) { setError('Başlangıç tarihi zorunludur'); return; }
    if (!form.endDate) { setError('Bitiş tarihi zorunludur'); return; }
    const t = localStorage.getItem('token') || '';
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    setSaving(true); setError('');
    try {
      const url = editItem ? `http://localhost:3001/api/events/${editItem.id}` : 'http://localhost:3001/api/events';
      // Boş etiketli alanları at; select alanlarında seçenek yoksa boş dizi bırak.
      const cleanFields = (form.customFields || []).filter((c: any) => c.label && c.label.trim());
      const res = await fetch(url, { method: editItem ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: JSON.stringify({ ...form, customFields: cleanFields, tenantId: u.tenantId }) });
      if (!res.ok) { const err = await res.json(); setError(err.message || 'Hata oluştu'); return; }
      setShow(false); loadEvents(t, u.tenantId);
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    const t = localStorage.getItem('token') || '';
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    await fetch(`http://localhost:3001/api/events/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${t}` } });
    loadEvents(t, u.tenantId);
  };

  const fmt = (d: string) => d ? new Date(d).toLocaleDateString('tr-TR') : '-';

  const inputStyle = { width: '100%', background: 'var(--ivory)', border: '1px solid var(--stone-soft)', padding: '10px 14px', fontSize: '.9rem', fontFamily: 'Jost, sans-serif', color: 'var(--ink)', outline: 'none' };
  const labelStyle = { display: 'block' as const, fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase' as const, color: 'var(--wine)', marginBottom: '6px' };

  return (
    <div>
      {/* Sayfa başlığı */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px', paddingBottom: '24px', borderBottom: '1px solid var(--stone-soft)' }}>
        <div>
          <span className="eyebrow">Yönetim</span>
          <h2 style={{ fontSize: '2.2rem', marginTop: '10px' }}>Etkinlikler</h2>
        </div>
        <button onClick={openAdd} className="btn btn-primary">+ Yeni Etkinlik</button>
      </div>

      {/* Tablo */}
      <Table aria-label="Etkinlikler" isStriped>
        <TableHeader>
          <TableColumn>ETKİNLİK ADI</TableColumn>
          <TableColumn>MEKAN</TableColumn>
          <TableColumn>BAŞLANGIÇ</TableColumn>
          <TableColumn>BİTİŞ</TableColumn>
          <TableColumn>DURUM</TableColumn>
          <TableColumn>İŞLEMLER</TableColumn>
        </TableHeader>
        <TableBody isLoading={loading} emptyContent="Henüz etkinlik yok">
          {events.map((e) => (
            <TableRow key={e.id}>
              <TableCell style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600 }}>{e.title}</TableCell>
              <TableCell style={{ color: 'var(--graphite)', fontSize: '.9rem' }}>{e.venue || '-'}</TableCell>
              <TableCell style={{ fontSize: '.9rem' }}>{fmt(e.startDate)}</TableCell>
              <TableCell style={{ fontSize: '.9rem' }}>{fmt(e.endDate)}</TableCell>
              <TableCell>
                <span style={{ fontSize: '.62rem', letterSpacing: '.1em', textTransform: 'uppercase', padding: '4px 10px', borderRadius: '20px', background: e.isPublished ? '#E4EDE4' : '#EFE8DC', color: e.isPublished ? '#2F5D3A' : '#7A6A45' }}>
                  {e.isPublished ? 'Yayında' : 'Taslak'}
                </span>
              </TableCell>
              <TableCell>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => openEdit(e)} className="mini-act" style={{ fontSize: '.72rem', color: 'var(--wine)', letterSpacing: '.06em', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Düzenle</button>
                  <button onClick={() => handleDelete(e.id)} style={{ fontSize: '.72rem', color: 'var(--graphite)', letterSpacing: '.06em', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Sil</button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Modal */}
      {show && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(27,25,22,.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--paper)', width: '100%', maxWidth: '600px', margin: '0 16px', maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid var(--stone-soft)' }}>
              <h3 style={{ fontSize: '1.6rem' }}>{editItem ? 'Etkinliği Düzenle' : 'Yeni Etkinlik'}</h3>
              <button onClick={() => setShow(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--stone)' }}>×</button>
            </div>
            <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {error && <div style={{ background: 'var(--wine-tint)', borderLeft: '3px solid var(--wine)', padding: '10px 16px', fontSize: '.85rem', color: 'var(--wine-deep)' }}>{error}</div>}
              <div><label style={labelStyle}>Etkinlik Adı *</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>Açıklama</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div><label style={labelStyle}>Mekan</label><input value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} style={inputStyle} /></div>
                <div><label style={labelStyle}>Adres</label><input value={form.venueAddress} onChange={e => setForm({ ...form, venueAddress: e.target.value })} style={inputStyle} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div><label style={labelStyle}>Başlangıç *</label><input type="datetime-local" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} style={inputStyle} /></div>
                <div><label style={labelStyle}>Bitiş *</label><input type="datetime-local" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} style={inputStyle} /></div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '.85rem', color: 'var(--graphite)' }}>
                <input type="checkbox" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} />
                Yayınla (herkese açık)
              </label>

              {/* Kayıt formu — esnek alanlar */}
              <div style={{ borderTop: '1px solid var(--stone-soft)', paddingTop: '18px', marginTop: '4px' }}>
                <div style={{ ...labelStyle, color: 'var(--graphite)' }}>Kayıt Formu — Ek Alanlar</div>
                <p style={{ fontSize: '.78rem', color: 'var(--stone)', margin: '4px 0 14px' }}>
                  Ad Soyad, e-posta, telefon, kurum ve katılımcı tipi her formda vardır. Buraya eklediğiniz alanlar kayıt sayfasında ekstra sorulur.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(form.customFields || []).map((fld: any) => (
                    <div key={fld.id} style={{ border: '1px solid var(--stone-soft)', background: 'var(--ivory)', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <input
                          value={fld.label}
                          onChange={e => updateField(fld.id, { label: e.target.value })}
                          placeholder="Soru / alan adı (ör. T.C. Kimlik No)"
                          style={{ ...inputStyle, flex: 1 }}
                        />
                        <select value={fld.type} onChange={e => updateField(fld.id, { type: e.target.value })} style={{ ...inputStyle, width: '140px' }}>
                          {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                        <button type="button" onClick={() => removeField(fld.id)} title="Alanı sil"
                          style={{ background: 'none', border: '1px solid var(--stone-soft)', color: 'var(--wine)', cursor: 'pointer', padding: '9px 12px', fontSize: '.85rem' }}>
                          Sil
                        </button>
                      </div>
                      {fld.type === 'select' && (
                        <input
                          value={(fld.options || []).join(', ')}
                          onChange={e => updateField(fld.id, { options: e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean) })}
                          placeholder="Seçenekler — virgülle ayırın (ör. Evet, Hayır, Belki)"
                          style={inputStyle}
                        />
                      )}
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '.8rem', color: 'var(--graphite)', cursor: 'pointer' }}>
                        <input type="checkbox" checked={!!fld.required} onChange={e => updateField(fld.id, { required: e.target.checked })} />
                        Zorunlu alan
                      </label>
                    </div>
                  ))}
                </div>

                <button type="button" onClick={addField} className="btn btn-ghost" style={{ marginTop: '12px', padding: '9px 18px', fontSize: '.7rem' }}>
                  + Alan Ekle
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '20px 28px', borderTop: '1px solid var(--stone-soft)' }}>
              <button onClick={() => setShow(false)} className="btn btn-ghost" style={{ padding: '10px 20px' }}>İptal</button>
              <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ padding: '10px 24px' }}>
                {saving ? 'Kaydediliyor...' : editItem ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}