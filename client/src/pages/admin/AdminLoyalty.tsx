import React, { useEffect, useState } from 'react';
import { Star, DollarSign, Gift, Save } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const AdminLoyalty: React.FC = () => {
  const [settings, setSettings] = useState({
    pointsPerDollar: 10,
    pointsRedeemValue: 100,
    minPointsToRedeem: 100,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/api/users/loyalty').then(r => setSettings(r.data)).catch(() => {});
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put('/api/users/loyalty', settings);
      toast.success('تم حفظ الإعدادات');
    } catch {
      toast.error('فشل الحفظ');
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      icon: <DollarSign size={24} />,
      color: 'var(--success)',
      bg: 'rgba(16,185,129,0.1)',
      label: 'نقاط لكل دولار',
      desc: 'عدد النقاط التي يكسبها المستخدم مقابل كل دولار ينفقه',
      key: 'pointsPerDollar' as const,
      unit: 'نقطة / $1',
    },
    {
      icon: <Star size={24} />,
      color: 'var(--accent)',
      bg: 'rgba(255,215,0,0.15)',
      label: 'نقاط مقابل الخصم',
      desc: 'عدد النقاط المطلوبة للحصول على خصم $5',
      key: 'pointsRedeemValue' as const,
      unit: 'نقطة = $5 خصم',
    },
    {
      icon: <Gift size={24} />,
      color: 'var(--primary)',
      bg: 'var(--primary-light)',
      label: 'الحد الأدنى للاستبدال',
      desc: 'الحد الأدنى من النقاط المطلوبة لبدء الاستبدال',
      key: 'minPointsToRedeem' as const,
      unit: 'نقطة كحد أدنى',
    },
  ];

  return (
    <div style={{ padding: '28px 24px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '4px' }}>⭐ نظام النقاط والولاء</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>تحكم في كيفية كسب واستبدال النقاط</p>
      </div>

      {/* Preview card */}
      <div style={{
        background: 'linear-gradient(135deg, var(--secondary), #0F3460)',
        borderRadius: '20px',
        padding: '28px',
        marginBottom: '32px',
        color: 'white',
      }}>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', marginBottom: '16px' }}>مثال توضيحي</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>طلب بقيمة $10</p>
            <p style={{ fontSize: '24px', fontWeight: '800', color: 'var(--accent)' }}>
              +{settings.pointsPerDollar * 10} نقطة ⭐
            </p>
          </div>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>استبدال {settings.pointsRedeemValue} نقطة</p>
            <p style={{ fontSize: '24px', fontWeight: '800', color: 'var(--success)' }}>$5 خصم 🎁</p>
          </div>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>للبدء بالاستبدال</p>
            <p style={{ fontSize: '24px', fontWeight: '800' }}>{settings.minPointsToRedeem} نقطة</p>
          </div>
        </div>
      </div>

      {/* Settings cards */}
      <div style={{ display: 'grid', gap: '16px', marginBottom: '28px' }}>
        {cards.map(card => (
          <div key={card.key} style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: 'var(--shadow)', display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '16px',
              background: card.bg, color: card.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              {card.icon}
            </div>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <p style={{ fontWeight: '700', fontSize: '15px', marginBottom: '4px' }}>{card.label}</p>
              <p style={{ color: 'var(--text-2)', fontSize: '13px' }}>{card.desc}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              <input
                type="number"
                min="1"
                value={settings[card.key]}
                onChange={e => setSettings(s => ({ ...s, [card.key]: +e.target.value }))}
                style={{
                  width: '100px', padding: '10px 14px',
                  border: '2px solid var(--border)', borderRadius: '12px',
                  fontFamily: 'Cairo, sans-serif', fontSize: '18px',
                  fontWeight: '800', textAlign: 'center', outline: 'none',
                  color: card.color,
                }}
              />
              <span style={{ color: 'var(--text-2)', fontSize: '12px', maxWidth: '80px' }}>{card.unit}</span>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="btn-primary"
        style={{ padding: '14px 32px', fontSize: '15px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}
      >
        <Save size={18} />
        {loading ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
      </button>
    </div>
  );
};

export default AdminLoyalty;
