import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { MapPin, Phone } from 'lucide-react';

const LoginPage: React.FC = () => {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      // Redirect handled by Supabase OAuth — page will reload
    } catch (err) {
      toast.error('فشل تسجيل الدخول، يرجى المحاولة مرة أخرى');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 50%, #0F3460 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px', position: 'relative', overflow: 'hidden',
    }}>
      {/* Decorative blobs */}
      <div style={{ position: 'absolute', top: '-120px', right: '-120px', width: '450px', height: '450px', borderRadius: '50%', background: 'rgba(255,107,53,0.08)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-100px', left: '-100px', width: '350px', height: '350px', borderRadius: '50%', background: 'rgba(255,107,53,0.05)', pointerEvents: 'none' }} />

      <div style={{
        background: 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '32px',
        padding: '56px 48px',
        maxWidth: '440px', width: '100%',
        textAlign: 'center', position: 'relative',
      }}>
        {/* Logo */}
        <div style={{
          width: '100px', height: '100px',
          background: 'linear-gradient(135deg, #FF6B35, #e05520)',
          borderRadius: '28px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 28px',
          fontSize: '50px',
          boxShadow: '0 20px 48px rgba(255,107,53,0.4)',
        }}>🚢</div>

        <h1 style={{ color: 'white', fontSize: '38px', fontWeight: '800', marginBottom: '6px' }}>
          السفينة
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', marginBottom: '32px' }}>
          Alsafina Restaurant
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <MapPin size={13} color="var(--primary)" />
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>طرابلس، شارع عمر المختار</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Phone size={12} color="rgba(255,255,255,0.35)" />
              <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>091-22222444</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Phone size={12} color="rgba(255,255,255,0.35)" />
              <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>092-55666776</span>
            </div>
          </div>
        </div>

        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '15px', marginBottom: '24px' }}>
          سجّل دخولك للاستمتاع بتجربة طلب مميزة
        </p>

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: '100%', padding: '16px 24px',
            background: 'white', color: '#1A1A2E',
            border: 'none', borderRadius: '14px',
            fontSize: '16px', fontWeight: '700',
            fontFamily: 'Cairo, sans-serif',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
            transition: 'all 0.2s',
            opacity: loading ? 0.7 : 1,
            boxShadow: '0 8px 28px rgba(0,0,0,0.2)',
          }}
          onMouseEnter={e => !loading && (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          {loading ? (
            <div style={{ width: '20px', height: '20px', border: '2px solid #E5E7EB', borderTop: '2px solid #1A1A2E', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          ) : (
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
          )}
          {loading ? 'جاري التحويل...' : 'الدخول عبر Google'}
        </button>

        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px', marginTop: '20px' }}>
          بالتسجيل، أنت توافق على شروط الاستخدام وسياسة الخصوصية
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default LoginPage;
