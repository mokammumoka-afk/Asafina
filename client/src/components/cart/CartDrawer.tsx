import React, { useState } from 'react';
import { X, Minus, Plus, Trash2, MapPin, Users, ChevronLeft } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

type OrderType = 'delivery' | 'dine_in' | 'pickup';

const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose }) => {
  const { items, total, removeItem, updateQty, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [dineInGuests, setDineInGuests] = useState(2);
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const pointsDiscount = usePoints ? (pointsToUse / 100) * 5 : 0;
  const finalTotal = Math.max(0, total - pointsDiscount);

  const orderTypeInfo = {
    delivery: { label: 'توصيل', icon: '🛵', desc: 'يصلك لباب بيتك' },
    dine_in:  { label: 'حجز داخلي', icon: '🍽️', desc: 'تناول في المطعم' },
    pickup:   { label: 'استلام شخصي', icon: '🏪', desc: 'استلم طلبك بنفسك' },
  };

  const handleProceedToPayment = async () => {
    if (orderType === 'delivery' && !deliveryAddress.trim()) {
      toast.error('يرجى إدخال عنوان التوصيل');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/orders', {
        items: items.map(i => ({
          menuItemId: i.menuItemId,
          name: i.name,
          nameAr: i.nameAr,
          quantity: i.quantity,
          size: i.size,
          unitPrice: i.unitPrice,
          totalPrice: i.totalPrice,
        })),
        type: orderType,
        deliveryAddress: orderType === 'delivery' ? deliveryAddress : undefined,
        dineInGuests: orderType === 'dine_in' ? dineInGuests : undefined,
        notes,
        pointsUsed: usePoints ? pointsToUse : 0,
      });

      // Cache order info for payment page
      sessionStorage.setItem(`order_${res.data.orderId}`, JSON.stringify({
        total: res.data.total,
        subtotal: res.data.subtotal,
        discount: res.data.discount,
      }));

      clearCart();
      onClose();
      navigate(`/payment/${res.data.orderId}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'فشل إنشاء الطلب');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 400, background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'flex-end' }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white', width: '100%', maxWidth: '480px',
          height: '100%', display: 'flex', flexDirection: 'column',
          animation: 'slideInRight 0.3s ease',
        }}
      >
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          {step === 'checkout' && (
            <button onClick={() => setStep('cart')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <ChevronLeft size={22} />
            </button>
          )}
          <h2 style={{ flex: 1, fontSize: '18px', fontWeight: '700' }}>
            {step === 'cart' ? `🛒 السلة (${items.length})` : 'تفاصيل الطلب'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={22} />
          </button>
        </div>

        {/* ── Cart Step ── */}
        {step === 'cart' && (
          <>
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-3)' }}>
                  <p style={{ fontSize: '56px', marginBottom: '16px' }}>🛒</p>
                  <p style={{ fontSize: '16px', fontWeight: '600' }}>السلة فارغة</p>
                  <p style={{ fontSize: '13px', marginTop: '8px' }}>أضف أصنافاً من القائمة</p>
                </div>
              ) : (
                items.map(item => (
                  <div key={`${item.menuItemId}-${item.size}`} style={{ display: 'flex', gap: '12px', padding: '14px 0', borderBottom: '1px solid var(--surface-3)' }}>
                    <img src={item.image} alt={item.nameAr} style={{ width: '70px', height: '70px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: '700', fontSize: '14px', marginBottom: '2px' }}>{item.nameAr}</p>
                      <p style={{ color: 'var(--text-2)', fontSize: '12px', marginBottom: '8px' }}>
                        {item.size === 'small' ? 'صغير' : item.size === 'medium' ? 'وسط' : 'كبير'}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <button
                            onClick={() => item.quantity <= 1 ? removeItem(item.menuItemId, item.size) : updateQty(item.menuItemId, item.size, item.quantity - 1)}
                            style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1.5px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          ><Minus size={12} /></button>
                          <span style={{ fontWeight: '700', fontSize: '15px' }}>{item.quantity}</span>
                          <button
                            onClick={() => updateQty(item.menuItemId, item.size, item.quantity + 1)}
                            style={{ width: '28px', height: '28px', borderRadius: '8px', border: 'none', background: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          ><Plus size={12} color="white" /></button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '15px' }}>${item.totalPrice.toFixed(2)}</span>
                          <button onClick={() => removeItem(item.menuItemId, item.size)} style={{ background: '#FEE2E2', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}>
                            <Trash2 size={14} color="#DC2626" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div style={{ padding: '20px', borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ color: 'var(--text-2)' }}>المجموع</span>
                  <span style={{ fontWeight: '700' }}>${total.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <span style={{ color: 'var(--text-2)' }}>التوصيل</span>
                  <span style={{ color: 'var(--success)', fontWeight: '600' }}>مجاني</span>
                </div>
                <button onClick={() => setStep('checkout')} className="btn-primary" style={{ width: '100%', padding: '16px', borderRadius: '14px' }}>
                  متابعة الطلب — ${total.toFixed(2)}
                </button>
              </div>
            )}
          </>
        )}

        {/* ── Checkout Step ── */}
        {step === 'checkout' && (
          <>
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              {/* Order type */}
              <p style={{ fontWeight: '700', fontSize: '15px', marginBottom: '12px' }}>كيف تريد استلام طلبك؟</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', marginBottom: '24px' }}>
                {(Object.entries(orderTypeInfo) as [OrderType, typeof orderTypeInfo['delivery']][]).map(([type, info]) => (
                  <button
                    key={type} onClick={() => setOrderType(type)}
                    style={{
                      padding: '14px 8px', border: `2px solid ${orderType === type ? 'var(--primary)' : 'var(--border)'}`,
                      borderRadius: '12px', background: orderType === type ? 'var(--primary-light)' : 'white',
                      cursor: 'pointer', textAlign: 'center', fontFamily: 'Cairo, sans-serif',
                    }}
                  >
                    <div style={{ fontSize: '22px', marginBottom: '4px' }}>{info.icon}</div>
                    <div style={{ fontWeight: '700', fontSize: '11px', color: orderType === type ? 'var(--primary)' : 'var(--text-1)' }}>{info.label}</div>
                  </button>
                ))}
              </div>

              {orderType === 'delivery' && (
                <div style={{ marginBottom: '20px' }}>
                  <label style={lblStyle}><MapPin size={14} style={{ display: 'inline', marginLeft: '4px' }} />عنوان التوصيل</label>
                  <textarea value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} placeholder="أدخل عنوانك بالتفصيل..." rows={3} style={textareaStyle} />
                </div>
              )}

              {orderType === 'dine_in' && (
                <div style={{ marginBottom: '20px' }}>
                  <label style={lblStyle}><Users size={14} style={{ display: 'inline', marginLeft: '4px' }} />عدد الأشخاص</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button onClick={() => setDineInGuests(Math.max(1, dineInGuests - 1))} style={qtyBtnStyle}><Minus size={16} /></button>
                    <span style={{ fontWeight: '800', fontSize: '22px' }}>{dineInGuests}</span>
                    <button onClick={() => setDineInGuests(dineInGuests + 1)} style={{ ...qtyBtnStyle, background: 'var(--primary)', border: 'none' }}><Plus size={16} color="white" /></button>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '20px' }}>
                <label style={lblStyle}>📝 ملاحظات (اختياري)</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="أي طلبات خاصة؟" rows={2} style={textareaStyle} />
              </div>

              {/* Loyalty points */}
              {user && user.points >= 100 && (
                <div style={{ background: 'var(--primary-light)', borderRadius: '14px', padding: '16px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '700', fontSize: '14px' }}>⭐ استخدم نقاطك ({user.points})</span>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input type="checkbox" checked={usePoints} onChange={e => { setUsePoints(e.target.checked); if (e.target.checked) setPointsToUse(Math.min(user.points, 500)); }} />
                      <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--primary)' }}>استخدم</span>
                    </label>
                  </div>
                  {usePoints && (
                    <>
                      <input type="range" min={100} max={Math.min(user.points, 500)} step={100} value={pointsToUse} onChange={e => setPointsToUse(Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--primary)', marginBottom: '8px' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                        <span style={{ color: 'var(--text-2)' }}>{pointsToUse} نقطة</span>
                        <span style={{ color: 'var(--primary)', fontWeight: '700' }}>خصم ${pointsDiscount.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Summary */}
              <div style={{ background: 'var(--surface-2)', borderRadius: '14px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-2)', fontSize: '14px' }}>المجموع</span>
                  <span style={{ fontWeight: '700' }}>${total.toFixed(2)}</span>
                </div>
                {pointsDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--success)', fontSize: '14px' }}>خصم النقاط</span>
                    <span style={{ fontWeight: '700', color: 'var(--success)' }}>-${pointsDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: '700', fontSize: '16px' }}>الإجمالي</span>
                  <span style={{ fontWeight: '800', fontSize: '20px', color: 'var(--primary)' }}>${finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div style={{ padding: '20px', borderTop: '1px solid var(--border)' }}>
              <button
                onClick={handleProceedToPayment}
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', padding: '16px', fontSize: '15px', borderRadius: '14px' }}
              >
                {loading ? 'جاري التجهيز...' : `💳 الانتقال للدفع — $${finalTotal.toFixed(2)}`}
              </button>
            </div>
          </>
        )}
      </div>
      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
};

const lblStyle: React.CSSProperties = { display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-2)', marginBottom: '8px' };
const textareaStyle: React.CSSProperties = { width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: '12px', fontFamily: 'Cairo, sans-serif', fontSize: '14px', resize: 'none', outline: 'none' };
const qtyBtnStyle: React.CSSProperties = { width: '40px', height: '40px', borderRadius: '10px', border: '1.5px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };

export default CartDrawer;
