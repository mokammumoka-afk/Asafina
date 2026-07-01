import React, { useEffect, useState } from 'react';
import { ShoppingBag, TrendingUp, Users, DollarSign, Clock, CheckCircle } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

interface Stats {
  totalOrders: number;
  todayOrders: number;
  totalRevenue: number;
  todayRevenue: number;
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    api.get('/api/orders/stats').then(r => setStats(r.data)).catch(() => {});
    api.get('/api/orders/all?limit=5').then(r => setRecentOrders(r.data.slice(0, 5))).catch(() => {});
  }, []);

  const statusLabel: Record<string, string> = {
    pending: 'معلق', confirmed: 'مؤكد', preparing: 'قيد التحضير',
    out_for_delivery: 'قيد التوصيل', delivered: 'تم التوصيل', cancelled: 'ملغي',
  };

  const cards = [
    {
      label: 'طلبات اليوم',
      value: stats?.todayOrders ?? '—',
      icon: <ShoppingBag size={22} />,
      color: 'var(--primary)',
      bg: 'rgba(255,107,53,0.1)',
    },
    {
      label: 'إيرادات اليوم',
      value: stats ? `$${stats.todayRevenue.toFixed(0)}` : '—',
      icon: <DollarSign size={22} />,
      color: 'var(--success)',
      bg: 'rgba(16,185,129,0.1)',
    },
    {
      label: 'إجمالي الطلبات',
      value: stats?.totalOrders ?? '—',
      icon: <TrendingUp size={22} />,
      color: '#7C3AED',
      bg: 'rgba(124,58,237,0.1)',
    },
    {
      label: 'إجمالي الإيرادات',
      value: stats ? `$${stats.totalRevenue.toFixed(0)}` : '—',
      icon: <CheckCircle size={22} />,
      color: '#2563EB',
      bg: 'rgba(37,99,235,0.1)',
    },
  ];

  return (
    <div style={{ padding: '28px 24px' }}>
      {/* Welcome */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px' }}>
          أهلاً، {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>
          {new Date().toLocaleDateString('ar-LY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '32px',
      }}>
        {cards.map((card, i) => (
          <div
            key={i}
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div style={{
              width: '48px', height: '48px',
              background: card.bg,
              borderRadius: '14px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: card.color,
              marginBottom: '16px',
            }}>
              {card.icon}
            </div>
            <p style={{ color: 'var(--text-2)', fontSize: '13px', marginBottom: '4px' }}>{card.label}</p>
            <p style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-1)' }}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div style={{ background: 'white', borderRadius: '20px', boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700' }}>أحدث الطلبات</h2>
          <a href="/admin/orders" style={{ color: 'var(--primary)', fontSize: '13px', textDecoration: 'none', fontWeight: '600' }}>
            عرض الكل
          </a>
        </div>

        {recentOrders.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-3)' }}>
            <p style={{ fontSize: '40px', marginBottom: '12px' }}>📦</p>
            <p>لا توجد طلبات بعد</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)' }}>
                  {['رقم الطلب', 'العميل', 'المجموع', 'النوع', 'الحالة', 'الوقت'].map(h => (
                    <th key={h} style={{
                      padding: '12px 16px', textAlign: 'right',
                      fontSize: '12px', fontWeight: '600', color: 'var(--text-2)',
                      whiteSpace: 'nowrap',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order, i) => (
                  <tr
                    key={order._id}
                    style={{ borderBottom: '1px solid var(--surface-2)', background: i % 2 === 0 ? 'white' : 'var(--surface-2)' }}
                  >
                    <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: '600', color: 'var(--primary)' }}>
                      #{order._id?.slice(-6).toUpperCase()}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '13px' }}>
                      {order.userId?.name || 'مجهول'}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: '700' }}>
                      ${order.total?.toFixed(2)}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '13px' }}>
                      {order.type === 'delivery' ? '🛵 توصيل' : order.type === 'dine_in' ? '🍽️ داخلي' : '🏪 استلام'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className={`badge badge-${order.status}`}>
                        {statusLabel[order.status] || order.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '12px', color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
                      {new Date(order.createdAt).toLocaleTimeString('ar-LY', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
