import React, { useState } from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, UtensilsCrossed,
  Users, Star, Settings, LogOut, Menu, X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminLayout: React.FC = () => {
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user || !['super_admin', 'admin', 'staff'].includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  const navItems = [
    { to: '/admin', icon: <LayoutDashboard size={20} />, label: 'لوحة التحكم', roles: ['super_admin', 'admin', 'staff'] },
    { to: '/admin/orders', icon: <ShoppingBag size={20} />, label: 'الطلبات', roles: ['super_admin', 'admin', 'staff'] },
    { to: '/admin/menu', icon: <UtensilsCrossed size={20} />, label: 'قائمة الطعام', roles: ['super_admin', 'admin'] },
    { to: '/admin/users', icon: <Users size={20} />, label: 'المستخدمون', roles: ['super_admin'] },
    { to: '/admin/loyalty', icon: <Star size={20} />, label: 'نظام النقاط', roles: ['super_admin'] },
    { to: '/admin/settings', icon: <Settings size={20} />, label: 'الإعدادات', roles: ['super_admin'] },
  ].filter(item => item.roles.includes(user.role));

  const Sidebar = () => (
    <div style={{
      background: 'var(--secondary)',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      padding: '0',
      position: 'sticky',
      top: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '44px', height: '44px',
            background: 'linear-gradient(135deg, var(--primary), #e05520)',
            borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px',
          }}>
            🚢
          </div>
          <div>
            <p style={{ color: 'white', fontWeight: '800', fontSize: '18px' }}>السفينة</p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>لوحة التحكم</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin'}
            onClick={() => setSidebarOpen(false)}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 14px',
              borderRadius: '12px',
              marginBottom: '4px',
              textDecoration: 'none',
              color: isActive ? 'white' : 'rgba(255,255,255,0.5)',
              background: isActive ? 'rgba(255,107,53,0.2)' : 'transparent',
              borderRight: isActive ? '3px solid var(--primary)' : '3px solid transparent',
              fontSize: '14px',
              fontWeight: isActive ? '700' : '500',
              transition: 'all 0.2s',
            })}
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User info */}
      <div style={{
        padding: '16px',
        borderTop: '1px solid rgba(255,255,255,0.08)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <img
            src={user.photoURL || ''}
            alt="avatar"
            style={{ width: '36px', height: '36px', borderRadius: '50%' }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ color: 'white', fontSize: '13px', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.name}
            </p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>
              {user.role === 'super_admin' ? 'مدير رئيسي' : user.role === 'admin' ? 'مشرف' : 'موظف'}
            </p>
          </div>
        </div>
        <button
          onClick={signOut}
          style={{
            width: '100%', padding: '10px',
            background: 'rgba(239,68,68,0.15)',
            color: '#F87171',
            border: 'none', borderRadius: '10px',
            fontFamily: 'Cairo, sans-serif',
            fontSize: '13px', fontWeight: '600',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          }}
        >
          <LogOut size={16} />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface-2)' }}>
      {/* Desktop sidebar */}
      <div style={{ width: '260px', flexShrink: 0, display: 'none' }} className="admin-sidebar-desktop">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 500,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
        }} onClick={() => setSidebarOpen(false)}>
          <div style={{ width: '260px' }} onClick={e => e.stopPropagation()}>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Mobile top bar */}
        <div style={{
          background: 'white',
          padding: '12px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          <button
            onClick={() => setSidebarOpen(true)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
          >
            <Menu size={22} />
          </button>
          <span style={{ fontWeight: '700', fontSize: '16px' }}>السفينة — لوحة التحكم</span>
        </div>

        <div style={{ flex: 1, padding: '0' }}>
          <Outlet />
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .admin-sidebar-desktop { display: block !important; }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
