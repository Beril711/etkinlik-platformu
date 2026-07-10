'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react';

export default function UsersPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'editor' });

  useEffect(() => {
    const t = localStorage.getItem('token');
    if (!t) { router.push('/login'); return; }
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    const t = localStorage.getItem('token') || '';
    try {
      const res = await fetch('http://localhost:3001/api/users', { headers: { Authorization: `Bearer ${t}` } });
      if (res.status === 401) { router.push('/login'); return; }
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } finally { setLoading(false); }
  };

  const handleSave = async () => {
    if (!form.fullName || !form.email || !form.password) { setError('Tüm alanları doldurun'); return; }
    const t = localStorage.getItem('token') || '';
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    setSaving(true); setError('');
    try {
      const res = await fetch('http://localhost:3001/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
        body: JSON.stringify({ ...form, tenantId: u.tenantId }),
      });
      if (!res.ok) { const err = await res.json(); setError(err.message || 'Hata oluştu'); return; }
      setShow(false); setForm({ fullName: '', email: '', password: '', role: 'editor' }); loadUsers();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    const t = localStorage.getItem('token') || '';
    await fetch(`http://localhost:3001/api/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${t}` } });
    loadUsers();
  };

  const roleLabels: Record<string, string> = { superuser: 'Süper Yönetici', admin: 'Admin', editor: 'Editör' };
  const inputStyle = { width: '100%', background: 'var(--ivory)', border: '1px solid var(--stone-soft)', padding: '10px 14px', fontSize: '.9rem', fontFamily: 'Jost, sans-serif', color: 'var(--ink)', outline: 'none' };
  const labelStyle = { display: 'block' as const, fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase' as const, color: 'var(--wine)', marginBottom: '6px' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px', paddingBottom: '24px', borderBottom: '1px solid var(--stone-soft)' }}>
        <div>
          <span className="eyebrow">Yönetim</span>
          <h2 style={{ fontSize: '2.2rem', marginTop: '10px' }}>Kullanıcılar</h2>
        </div>
        <button onClick={() => setShow(true)} className="btn btn-primary">+ Yeni Kullanıcı</button>
      </div>

      <Table aria-label="Kullanıcılar" isStriped>
        <TableHeader>
          <TableColumn>AD SOYAD</TableColumn>
          <TableColumn>E-POSTA</TableColumn>
          <TableColumn>ROL</TableColumn>
          <TableColumn>DURUM</TableColumn>
          <TableColumn>İŞLEMLER</TableColumn>
        </TableHeader>
        <TableBody isLoading={loading} emptyContent="Henüz kullanıcı yok">
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600 }}>{u.fullName}</TableCell>
              <TableCell style={{ color: 'var(--graphite)', fontSize: '.9rem' }}>{u.email}</TableCell>
              <TableCell><span style={{ fontSize: '.7rem', color: 'var(--wine)', letterSpacing: '.06em' }}>{roleLabels[u.role] || u.role}</span></TableCell>
              <TableCell>
                <span style={{ fontSize: '.62rem', letterSpacing: '.1em', textTransform: 'uppercase', padding: '4px 10px', borderRadius: '20px', background: u.isActive ? '#E4EDE4' : '#EFE8DC', color: u.isActive ? '#2F5D3A' : '#7A6A45' }}>
                  {u.isActive ? 'Aktif' : 'Pasif'}
                </span>
              </TableCell>
              <TableCell>
                <button onClick={() => handleDelete(u.id)} style={{ fontSize: '.72rem', color: 'var(--graphite)', letterSpacing: '.06em', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'Jost' }}>Sil</button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {show && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(27,25,22,.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--paper)', width: '100%', maxWidth: '500px', margin: '0 16px', boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid var(--stone-soft)' }}>
              <h3 style={{ fontSize: '1.6rem' }}>Yeni Kullanıcı</h3>
              <button onClick={() => setShow(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--stone)' }}>×</button>
            </div>
            <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {error && <div style={{ background: 'var(--wine-tint)', borderLeft: '3px solid var(--wine)', padding: '10px 16px', fontSize: '.85rem', color: 'var(--wine-deep)' }}>{error}</div>}
              <div><label style={labelStyle}>Ad Soyad</label><input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>E-posta</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>Şifre</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>Rol</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} style={inputStyle}>
                  <option value="editor">Editör</option>
                  <option value="admin">Admin</option>
                  <option value="superuser">Süper Yönetici</option>
                </select>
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