import React from 'react';
import { Phone, MapPin, Clock, Info } from 'lucide-react';

const AdminSettings: React.FC = () => {
  return (
    <div style={{ padding: '28px 24px' }}>
      <h1 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>⚙️ إعدادات المطعم</h1>

      <div style={{ background: 'white', borderRadius: '20px', padding: '28px', boxShadow: 'var(--shadow)', maxWidth: '600px' }}>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '28px' }}>
          <div style={{
            width: '64px', height: '64px',
            background: 'linear-gradient(135deg, var(--primary), #e05520)',
            borderRadius: '18px', fontSize: '32px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>🚢</div>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '800' }}>مطعم السفينة</h2>
            <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>Alsafina Restaurant</p>
          </div>
        </div>

        {[
          { icon: <MapPin size={18} />, label: 'الموقع', value: 'طرابلس، شارع عمر المختار' },
          { icon: <Phone size={18} />, label: 'الهاتف الأول', value: '091-22222444' },
          { icon: <Phone size={18} />, label: 'الهاتف الثاني', value: '092-55666776' },
          { icon: <Clock size={18} />, label: 'ساعات العمل', value: '9:00 ص — 12:00 م' },
        ].map((item, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: '14px',
            padding: '16px 0',
            borderBottom: i < 3 ? '1px solid var(--border)' : 'none',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px',
              background: 'var(--primary-light)', color: 'var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {item.icon}
            </div>
            <div>
              <p style={{ color: 'var(--text-2)', fontSize: '12px' }}>{item.label}</p>
              <p style={{ fontWeight: '600', fontSize: '15px' }}>{item.value}</p>
            </div>
          </div>
        ))}

        <div style={{
          marginTop: '24px', padding: '16px',
          background: 'var(--surface-2)', borderRadius: '12px',
          display: 'flex', gap: '10px', alignItems: 'flex-start',
        }}>
          <Info size={16} color="var(--text-2)" style={{ marginTop: '2px', flexShrink: 0 }} />
          <p style={{ color: 'var(--text-2)', fontSize: '13px', lineHeight: '1.6' }}>
            لتعديل معلومات المطعم، يرجى التواصل مع مطور التطبيق أو تعديل المتغيرات في ملف <code style={{ background: 'var(--border)', padding: '2px 6px', borderRadius: '4px' }}>.env</code>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
