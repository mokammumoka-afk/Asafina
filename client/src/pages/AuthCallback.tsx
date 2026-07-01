import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabase';

// Supabase redirects here after Google OAuth.
// It sets the session via URL hash — we just wait and redirect.
const AuthCallback: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate('/', { replace: true });
      } else {
        // Wait for hash fragment to be processed
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
          if (event === 'SIGNED_IN') {
            subscription.unsubscribe();
            navigate('/', { replace: true });
          }
        });
      }
    });
  }, [navigate]);

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh',
      background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)',
      flexDirection: 'column', gap: '20px',
    }}>
      <div style={{ fontSize: '56px' }}>🚢</div>
      <div style={{
        width: '44px', height: '44px',
        border: '3px solid rgba(255,255,255,0.2)',
        borderTop: '3px solid #FF6B35',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <p style={{ color: 'rgba(255,255,255,0.6)', fontFamily: 'Cairo, sans-serif', fontSize: '15px' }}>
        جاري تسجيل الدخول...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default AuthCallback;
