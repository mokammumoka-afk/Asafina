import React, { useEffect, useState } from 'react';
import { Search, Shield, User, Truck, Star } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const roleLabels: Record<string, { label: string; color: string; bg: string }> = {
  super_admin: { label: 'مدير رئيسي', color: '#7C3AED', bg: '#EDE9FE' },
  admin: { label: 'مشرف', color: '#2563EB', bg: '#DBEAFE' },
  staff: { label: 'موظف', color: '#D97706', bg: '#FEF3C7' },
  customer: { label: 'عميل', color: '#6B7280', bg: '#F3F4F6' },
};

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [editPoints, setEditPoints] = useState<{ id: string; points: number } | null>(null);

  useEffect(() => {
    api.get('/api/users').then(r => setUsers(r.data)).catch(() => toast.error('فشل تحميل المستخدمين'));
  }, []);

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      const res = await api.patch(`/api/users/${userId}/role`, { role });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: res.data.role } : u));
      toast.success('تم تحديث الصلاحية');
    } catch {
      toast.error('فشل التحديث');
    }
  };

  const handlePointsUpdate = async () => {
    if (!editPoints) return;
    try {
      const res = await api.patch(`/api/users/${editPoints.id}/points`, { points: editPoints.points });
      setUsers(prev => prev.map(u => u._id === editPoints.id ? { ...u, points: res.data.points } : u));
      setEditPoints(null);
      toast.success('تم تحديث النقاط');
    } catch {
      toast.error('فشل التحديث');
    }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: '28px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800' }}>👥 إدارة المستخدمين</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>إجمالي: {users.length} مستخدم</p>
      </div>

      {/* Search */}
      <div style={{
        background: 'white', borderRadius: '12px',
        display: 'flex', alignItems: 'center', padding: '0 14px',
        boxShadow: 'var(--shadow)', marginBottom: '20px',
      }}>
        <Search size={16} color="var(--text-3)" />
        <input
          placeholder="ابحث بالاسم أو الإيميل..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ border: 'none', outline: 'none', padding: '12px 10px', flex: 1, fontFamily: 'Cairo, sans-serif', fontSize: '14px' }}
        />
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: '16px', boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)' }}>
                {['المستخدم', 'البريد الإلكتروني', 'الصلاحية', 'النقاط', 'تاريخ التسجيل', 'إجراءات'].map(h => (
                  <th key={h} style={{ padding: '14px 16px', textAlign: 'right', fontSize: '12px', fontWeight: '600', color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, i) => (
                <tr key={user._id} style={{ borderBottom: '1px solid var(--surface-2)', background: i % 2 === 0 ? 'white' : '#FAFAFA' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                        alt={user.name}
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <span style={{ fontWeight: '600', fontSize: '14px', whiteSpace: 'nowrap' }}>{user.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-2)' }}>{user.email}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <select
                      value={user.role}
                      onChange={e => handleRoleChange(user._id, e.target.value)}
                      style={{
                        padding: '6px 10px', borderRadius: '8px',
                        border: 'none',
                        background: roleLabels[user.role]?.bg || '#F3F4F6',
                        color: roleLabels[user.role]?.color || '#6B7280',
                        fontFamily: 'Cairo, sans-serif', fontWeight: '600', fontSize: '12px',
                        cursor: 'pointer', outline: 'none',
                      }}
                    >
                      <option value="customer">عميل</option>
                      <option value="staff">موظف</option>
                      <option value="admin">مشرف</option>
                      <option value="super_admin">مدير رئيسي</option>
                    </select>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    {editPoints?.id === user._id ? (
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <input
                          type="number" min="0"
                          value={editPoints.points}
                          onChange={e => setEditPoints({ ...editPoints, points: +e.target.value })}
                          style={{ width: '80px', padding: '6px 8px', border: '1.5px solid var(--primary)', borderRadius: '8px', fontFamily: 'Cairo, sans-serif', fontSize: '13px', outline: 'none' }}
                        />
                        <button onClick={handlePointsUpdate} style={{ padding: '6px 10px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontFamily: 'Cairo, sans-serif', fontWeight: '600' }}>حفظ</button>
                        <button onClick={() => setEditPoints(null)} style={{ padding: '6px 10px', background: 'var(--surface-3)', color: 'var(--text-2)', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}>إلغاء</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditPoints({ id: user._id, points: user.points })}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          background: 'var(--primary-light)', color: 'var(--primary)',
                          border: 'none', borderRadius: '8px', padding: '6px 12px',
                          cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: '700', fontSize: '13px',
                        }}
                      >
                        <Star size={12} fill="var(--accent)" stroke="none" />
                        {user.points?.toLocaleString()}
                      </button>
                    )}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '12px', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                    {new Date(user.createdAt).toLocaleDateString('ar-LY')}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <a
                      href={`/admin/orders?userId=${user._id}`}
                      style={{ color: 'var(--primary)', fontSize: '12px', textDecoration: 'none', fontWeight: '600' }}
                    >
                      الطلبات
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-3)' }}>
            <p style={{ fontSize: '36px', marginBottom: '12px' }}>🔍</p>
            <p>لا توجد نتائج</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
