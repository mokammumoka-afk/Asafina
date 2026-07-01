import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, ChevronDown, Truck } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import { supabase } from '../../config/supabase';

const statusLabel: Record<string, string> = {
  pending_payment: 'بانتظار الدفع', pending: 'معلق', confirmed: 'مؤكد', preparing: 'قيد التحضير',
  out_for_delivery: 'قيد التوصيل', delivered: 'تم التوصيل', cancelled: 'ملغي',
};

const paymentStatusLabel: Record<string, { label: string; color: string; bg: string }> = {
  unpaid:   { label: 'غير مدفوع', color: '#D97706', bg: '#FEF3C7' },
  paid:     { label: 'مدفوع ✓',   color: '#059669', bg: '#D1FAE5' },
  failed:   { label: 'فشل الدفع', color: '#DC2626', bg: '#FEE2E2' },
  refunded: { label: 'مسترجع',    color: '#7C3AED', bg: '#EDE9FE' },
};

const typeLabel: Record<string, string> = {
  delivery: '🛵 توصيل', dine_in: '🍽️ داخلي', pickup: '🏪 استلام',
};

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [riders, setRiders] = useState<any[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter) params.status = filter;
      const res = await api.get('/api/orders/all', { params });
      // Only show orders that completed payment (or are still pending_payment for visibility)
      setOrders(res.data);
    } catch {
      toast.error('فشل تحميل الطلبات');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchOrders();
    api.get('/api/users/riders').then(r => setRiders(r.data)).catch(() => {});
  }, [fetchOrders]);

  // Real-time updates via Socket.io
  useEffect(() => {
    let socket: ReturnType<typeof io> | null = null;
    const connect = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
        auth: { token: session?.access_token },
        transports: ['websocket'],
      });
      socket.on('new_order', (order: any) => {
        setOrders(prev => [order, ...prev.filter(o => o._id !== order._id)]);
        toast.success(`طلب مدفوع جديد #${order._id?.slice(-6).toUpperCase()}! 🔔`);
      });
      socket.on('order_updated', (updated: any) => {
        setOrders(prev => prev.map(o => o._id === updated._id ? updated : o));
      });
    };
    connect();
    return () => { socket?.disconnect(); };
  }, []);

  const updateStatus = async (orderId: string, status: string, riderId?: string) => {
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status, riderId });
      toast.success('تم تحديث حالة الطلب');
    } catch {
      toast.error('فشل تحديث الطلب');
    }
  };

  const statusFilters = ['', 'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

  const getNextActions = (status: string) => {
    switch (status) {
      case 'pending': return [{ label: 'تأكيد الطلب ✅', status: 'confirmed', color: 'var(--success)' }];
      case 'confirmed': return [{ label: 'بدء التحضير 👨‍🍳', status: 'preparing', color: '#7C3AED' }];
      case 'preparing': return [{ label: 'للتوصيل 🛵', status: 'out_for_delivery', color: '#2563EB' }];
      case 'out_for_delivery': return [{ label: 'تم التوصيل ✓', status: 'delivered', color: 'var(--success)' }];
      default: return [];
    }
  };

  // Only count/display orders that are paid (real orders), pending_payment orders are shown but greyed
  const visibleOrders = orders.filter(o => o.status !== 'pending_payment' || o.paymentStatus === 'unpaid');

  return (
    <div style={{ padding: '28px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800' }}>📦 إدارة الطلبات</h1>
        <button onClick={fetchOrders} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '10px', background: 'white', border: '1.5px solid var(--border)', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '13px' }}>
          <RefreshCw size={14} /> تحديث
        </button>
      </div>

      {/* Status filters */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '20px', scrollbarWidth: 'none' }}>
        {statusFilters.map(s => (
          <button
            key={s} onClick={() => setFilter(s)}
            style={{
              flexShrink: 0, padding: '8px 16px', borderRadius: '20px', border: 'none',
              background: filter === s ? 'var(--secondary)' : 'white',
              color: filter === s ? 'white' : 'var(--text-2)',
              fontFamily: 'Cairo, sans-serif', fontSize: '13px', fontWeight: '600', cursor: 'pointer', boxShadow: 'var(--shadow)',
            }}
          >
            {s ? statusLabel[s] : 'الكل'} {s === 'pending' && orders.filter(o => o.status === 'pending').length > 0 ? `(${orders.filter(o => o.status === 'pending').length})` : ''}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-3)' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏳</div><p>جاري التحميل...</p>
        </div>
      ) : visibleOrders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-3)' }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>📭</p><p>لا توجد طلبات</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {visibleOrders.map(order => (
            <div key={order._id} style={{
              background: 'white', borderRadius: '16px', boxShadow: 'var(--shadow)', overflow: 'hidden',
              border: order.status === 'pending' ? '2px solid var(--primary)' : '2px solid transparent',
              opacity: order.paymentStatus === 'unpaid' ? 0.6 : 1,
            }}>
              <div
                style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', flexWrap: 'wrap' }}
                onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
              >
                {order.status === 'pending' && (
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)', animation: 'pulse 1.5s infinite' }} />
                )}
                <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '15px' }}>#{order._id?.slice(-6).toUpperCase()}</span>
                <span style={{ color: 'var(--text-2)', fontSize: '13px' }}>{order.userId?.name || 'مجهول'}</span>
                <span style={{ color: 'var(--text-2)', fontSize: '13px' }}>{typeLabel[order.type]}</span>
                <span className={`badge badge-${order.status}`}>{statusLabel[order.status]}</span>
                <span style={{
                  padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700',
                  background: paymentStatusLabel[order.paymentStatus]?.bg,
                  color: paymentStatusLabel[order.paymentStatus]?.color,
                }}>
                  {paymentStatusLabel[order.paymentStatus]?.label}
                </span>
                <span style={{ marginRight: 'auto', fontWeight: '800', fontSize: '16px' }}>${order.total?.toFixed(2)}</span>
                <span style={{ color: 'var(--text-3)', fontSize: '12px' }}>
                  {new Date(order.createdAt).toLocaleTimeString('ar-LY', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <ChevronDown size={16} color="var(--text-3)" style={{ transform: expandedOrder === order._id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </div>

              {expandedOrder === order._id && (
                <div style={{ borderTop: '1px solid var(--surface-2)', padding: '16px 20px' }}>
                  <div style={{ marginBottom: '16px' }}>
                    <p style={{ fontWeight: '600', fontSize: '13px', color: 'var(--text-2)', marginBottom: '10px' }}>الأصناف:</p>
                    {order.items?.map((item: any, idx: number) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--surface-2)' }}>
                        <span style={{ fontSize: '14px' }}>
                          {item.nameAr} × {item.quantity}
                          <span style={{ color: 'var(--text-3)', fontSize: '12px', marginRight: '6px' }}>
                            ({item.size === 'small' ? 'صغير' : item.size === 'medium' ? 'وسط' : 'كبير'})
                          </span>
                        </span>
                        <span style={{ fontWeight: '600' }}>${item.totalPrice?.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {order.paymentMethod && (
                    <p style={{ color: 'var(--text-2)', fontSize: '13px', marginBottom: '8px' }}>
                      💳 <strong>طريقة الدفع:</strong> {order.paymentMethod} {order.dpayTxId && `(${order.dpayTxId})`}
                    </p>
                  )}
                  {order.type === 'delivery' && order.deliveryAddress && (
                    <p style={{ color: 'var(--text-2)', fontSize: '13px', marginBottom: '12px' }}>📍 <strong>العنوان:</strong> {order.deliveryAddress}</p>
                  )}
                  {order.type === 'dine_in' && (
                    <p style={{ color: 'var(--text-2)', fontSize: '13px', marginBottom: '12px' }}>👥 <strong>عدد الأشخاص:</strong> {order.dineInGuests}</p>
                  )}
                  {order.notes && (
                    <p style={{ color: 'var(--text-2)', fontSize: '13px', marginBottom: '12px' }}>📝 <strong>ملاحظات:</strong> {order.notes}</p>
                  )}

                  {order.type === 'delivery' && order.status === 'preparing' && riders.length > 0 && (
                    <div style={{ marginBottom: '16px' }}>
                      <p style={{ fontWeight: '600', fontSize: '13px', marginBottom: '8px' }}>تعيين موصل:</p>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {riders.map((rider: any) => (
                          <button key={rider._id} onClick={() => updateStatus(order._id, 'out_for_delivery', rider._id)}
                            style={{ padding: '8px 14px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Truck size={14} />{rider.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {getNextActions(order.status).map(action => (
                      <button key={action.status} onClick={() => updateStatus(order._id, action.status)}
                        style={{ padding: '10px 20px', background: action.color, color: 'white', border: 'none', borderRadius: '10px', fontFamily: 'Cairo, sans-serif', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                        {action.label}
                      </button>
                    ))}
                    {!['delivered', 'cancelled'].includes(order.status) && (
                      <button onClick={() => updateStatus(order._id, 'cancelled')}
                        style={{ padding: '10px 20px', background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: '10px', fontFamily: 'Cairo, sans-serif', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                        إلغاء
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
    </div>
  );
};

export default AdminOrders;
