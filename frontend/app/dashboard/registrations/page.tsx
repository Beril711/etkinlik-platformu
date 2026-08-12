'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react';

const PARTICIPANT_TYPE_LABELS: Record<string, string> = {
  student: 'Öğrenci',
  academic: 'Akademisyen',
  external: 'Dış Katılımcı',
};

export default function RegistrationsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Kenar panel — manuel belge gönderme
  const [form, setForm] = useState({ fullName: '', email: '', eventId: '', organizerName: '', organizerTitle: '' });
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ ok: boolean; message: string } | null>(null);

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
    if (evs.length > 0) {
      setSelectedEvent(evs[0].id);
      setForm(f => ({ ...f, eventId: evs[0].id }));
      loadRegistrations(evs[0].id, '', t);
    } else {
      setLoading(false);
    }
  };

  const loadRegistrations = async (eventId: string, type: string, t?: string) => {
    setLoading(true);
    const token = t || localStorage.getItem('token') || '';
    try {
      const url = new URL(`http://localhost:3001/api/registrations/event/${eventId}`);
      if (type) url.searchParams.set('type', type);
      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setRegistrations(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  const handleEventChange = (eventId: string) => {
    setSelectedEvent(eventId);
    loadRegistrations(eventId, typeFilter);
  };

  const handleTypeFilterChange = (type: string) => {
    setTypeFilter(type);
    loadRegistrations(selectedEvent, type);
  };

  const handleSend = async () => {
    setSendResult(null);
    if (!form.fullName || !form.email || !form.eventId) {
      setSendResult({ ok: false, message: 'Ad soyad, e-posta ve etkinlik seçimi zorunludur.' });
      return;
    }
    const t = localStorage.getItem('token') || '';
    setSending(true);
    try {
      const res = await fetch('http://localhost:3001/api/registrations/send-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setSendResult({ ok: false, message: data.message || 'Belge gönderilemedi.' });
        return;
      }
      if (data.sent) {
        setSendResult({ ok: true, message: 'Belge başarıyla gönderildi.' });
        setForm(f => ({ ...f, fullName: '', email: '' }));
      } else {
        setSendResult({ ok: false, message: data.reason || 'Belge gönderilemedi.' });
      }
    } catch {
      setSendResult({ ok: false, message: 'Bir hata oluştu, tekrar deneyin.' });
    } finally {
      setSending(false);
    }
  };

  const currentEvent = events.find(e => e.id === selectedEvent);
  const extraFields: any[] = Array.isArray(currentEvent?.customFields) ? currentEvent!.customFields : [];
  const fmtExtra = (r: any) => {
    if (!extraFields.length || !r.customData) return '-';
    const parts = extraFields
      .map(f => {
        const v = r.customData[f.id];
        if (v === undefined || v === null || v === '') return null;
        const shown = f.type === 'checkbox' ? (v ? 'Evet' : 'Hayır') : String(v);
        return `${f.label}: ${shown}`;
      })
      .filter(Boolean);
    return parts.length ? parts.join(' · ') : '-';
  };

  const inputStyle = { width: '100%', background: 'var(--ivory)', border: '1px solid var(--stone-soft)', padding: '10px 14px', fontSize: '.9rem', fontFamily: 'Jost, sans-serif', color: 'var(--ink)', outline: 'none' };
  const labelStyle = { display: 'block' as const, fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase' as const, color: 'var(--wine)', marginBottom: '6px' };

  return (
    <div>
      <div style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid var(--stone-soft)' }}>
        <span className="eyebrow">Yönetim</span>
        <h2 style={{ fontSize: '2.2rem', marginTop: '10px' }}>Kayıtlar</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '28px', alignItems: 'start' }}>

        {/* KENAR PANEL — Manuel Belge Gönderme */}
        <div style={{ background: 'var(--paper, #fff)', border: '1px solid var(--stone-soft)', padding: '24px', position: 'sticky', top: '24px' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '4px' }}>Belge Gönder</h3>
          <p style={{ fontSize: '.78rem', color: 'var(--graphite)', marginBottom: '20px' }}>
            Kayıt formu dışında, manuel olarak teşekkür belgesi gönderin.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Ad Soyad *</label>
              <input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} style={inputStyle} placeholder="Ayşe Yılmaz" />
            </div>
            <div>
              <label style={labelStyle}>E-posta *</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputStyle} placeholder="ayse@ornek.com" />
            </div>
            <div>
              <label style={labelStyle}>Etkinlik *</label>
              <select value={form.eventId} onChange={e => setForm({ ...form, eventId: e.target.value })} style={inputStyle}>
                <option value="">Seçiniz</option>
                {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Organizatör Adı</label>
              <input value={form.organizerName} onChange={e => setForm({ ...form, organizerName: e.target.value })} style={inputStyle} placeholder="Boş bırakılırsa kurum adı yazılır" />
            </div>
            <div>
              <label style={labelStyle}>Organizatör Unvanı</label>
              <input value={form.organizerTitle} onChange={e => setForm({ ...form, organizerTitle: e.target.value })} style={inputStyle} placeholder="Boş bırakılırsa 'Etkinlik Ekibi' yazılır" />
            </div>

            {sendResult && (
              <div style={{
                background: sendResult.ok ? '#EAF3EA' : 'var(--wine-tint)',
                borderLeft: `3px solid ${sendResult.ok ? '#3C7A3C' : 'var(--wine)'}`,
                padding: '10px 14px', fontSize: '.8rem',
                color: sendResult.ok ? '#2C5C2C' : 'var(--wine-deep)',
              }}>
                {sendResult.message}
              </div>
            )}

            <button onClick={handleSend} disabled={sending} className="btn btn-primary" style={{ padding: '12px 20px', width: '100%' }}>
              {sending ? 'Gönderiliyor...' : 'Gönder'}
            </button>
          </div>
        </div>

        {/* KAYIT LİSTESİ */}
        <div>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {events.length > 0 && (
              <div style={{ minWidth: '260px' }}>
                <label style={labelStyle}>Etkinlik</label>
                <select value={selectedEvent} onChange={e => handleEventChange(e.target.value)} style={inputStyle}>
                  {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
                </select>
              </div>
            )}
            <div style={{ minWidth: '200px' }}>
              <label style={labelStyle}>Katılımcı Tipi</label>
              <select value={typeFilter} onChange={e => handleTypeFilterChange(e.target.value)} style={inputStyle}>
                <option value="">Tümü</option>
                <option value="student">Öğrenci</option>
                <option value="academic">Akademisyen</option>
                <option value="external">Dış Katılımcı</option>
              </select>
            </div>
          </div>

          <Table aria-label="Kayıtlar" isStriped>
            <TableHeader>
              <TableColumn>AD SOYAD</TableColumn>
              <TableColumn>E-POSTA</TableColumn>
              <TableColumn>KURUM</TableColumn>
              <TableColumn>TİP</TableColumn>
              <TableColumn>EK BİLGİLER</TableColumn>
              <TableColumn>KAYIT TARİHİ</TableColumn>
            </TableHeader>
            <TableBody isLoading={loading} emptyContent="Henüz kayıt yok">
              {registrations.map((r) => (
                <TableRow key={r.id}>
                  <TableCell style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.05rem', fontWeight: 600 }}>{r.fullName}</TableCell>
                  <TableCell style={{ fontSize: '.85rem', color: 'var(--graphite)' }}>{r.email}</TableCell>
                  <TableCell style={{ fontSize: '.85rem', color: 'var(--graphite)' }}>{r.organization || '-'}</TableCell>
                  <TableCell>
                    <span style={{ fontSize: '.72rem', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--wine)' }}>
                      {PARTICIPANT_TYPE_LABELS[r.participantType] || r.participantType}
                    </span>
                  </TableCell>
                  <TableCell style={{ fontSize: '.8rem', color: 'var(--graphite)', maxWidth: '260px' }}>
                    {fmtExtra(r)}
                  </TableCell>
                  <TableCell style={{ fontSize: '.82rem', color: 'var(--graphite)' }}>
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString('tr-TR') : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

      </div>
    </div>
  );
}