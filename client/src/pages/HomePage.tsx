import React, { useState, useEffect, useCallback } from 'react';
import { Search, Bell, ShoppingCart, Star, Clock, MapPin, Phone, ChevronLeft, X, Plus, Minus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import CartDrawer from '../components/cart/CartDrawer';
import toast from 'react-hot-toast';

interface Category {
  _id: string;
  name: string;
  nameAr: string;
  icon: string;
}

interface MenuItemType {
  _id: string;
  name: string;
  nameAr: string;
  descriptionAr: string;
  image: string;
  basePrice: number;
  sizes: { size: string; price: number }[];
  rating: number;
  reviewCount: number;
  deliveryTime: number;
  featured: boolean;
}

const HomePage: React.FC = () => {
  const { user, signOut } = useAuth();
  const { addItem, itemCount } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItemType[]>([]);
  const [featured, setFeatured] = useState<MenuItemType[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItemType | null>(null);
  const [selectedSize, setSelectedSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [qty, setQty] = useState(1);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/menu/categories'),
      api.get('/api/menu/items?featured=true'),
    ]).then(([catRes, featRes]) => {
      setCategories(catRes.data);
      setFeatured(featRes.data);
      setLoading(false);
    });
  }, []);

  const fetchItems = useCallback(async () => {
    const params: Record<string, string> = {};
    if (activeCategory !== 'all') params.category = activeCategory;
    if (search) params.search = search;
    const res = await api.get('/api/menu/items', { params });
    setItems(res.data);
  }, [activeCategory, search]);

  useEffect(() => {
    const t = setTimeout(fetchItems, 300);
    return () => clearTimeout(t);
  }, [fetchItems]);

  const getSizePrice = (item: MenuItemType, size: string) => {
    const s = item.sizes.find((s) => s.size === size);
    return s ? s.price : item.basePrice;
  };

  const handleAddToCart = () => {
    if (!selectedItem) return;
    const price = getSizePrice(selectedItem, selectedSize);
    addItem({
      menuItemId: selectedItem._id,
      name: selectedItem.name,
      nameAr: selectedItem.nameAr,
      image: selectedItem.image,
      quantity: qty,
      size: selectedSize,
      unitPrice: price,
      totalPrice: price * qty,
    });
    toast.success(`تم إضافة ${selectedItem.nameAr} إلى السلة`);
    setSelectedItem(null);
    setQty(1);
  };

  const sizeLabels = { small: 'صغير', medium: 'وسط', large: 'كبير' };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚢</div>
          <p style={{ color: 'var(--text-2)' }}>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', background: 'var(--surface-2)', minHeight: '100vh', position: 'relative' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)',
        padding: '20px 20px 80px',
        position: 'relative',
      }}>
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            <img
              src={user?.photoURL || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user?.name}
              alt="avatar"
              style={{ width: '42px', height: '42px', borderRadius: '50%', border: '2px solid var(--primary)' }}
            />
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>أهلاً بك 👋</p>
              <p style={{ color: 'white', fontSize: '14px', fontWeight: '700' }}>{user?.name?.split(' ')[0]}</p>
            </div>
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setCartOpen(true)}
              style={{
                background: 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer',
                width: '44px', height: '44px', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative',
              }}
            >
              <ShoppingCart size={20} color="white" />
              {itemCount > 0 && (
                <span style={{
                  position: 'absolute', top: '-4px', left: '-4px',
                  background: 'var(--primary)', color: 'white',
                  width: '18px', height: '18px', borderRadius: '50%',
                  fontSize: '10px', fontWeight: '700',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {itemCount}
                </span>
              )}
            </button>
            <button
              style={{
                background: 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer',
                width: '44px', height: '44px', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Bell size={20} color="white" />
            </button>
          </div>
        </div>

        {/* Location */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px' }}>
          <MapPin size={14} color="var(--primary)" />
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>طرابلس، شارع عمر المختار</p>
        </div>

        {/* Hero text */}
        <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', lineHeight: '1.3', marginBottom: '20px' }}>
          ماذا تريد<br />
          <span style={{ color: 'var(--primary)' }}>أن تأكل اليوم؟</span>
        </h1>

        {/* Search */}
        <div style={{
          background: 'white',
          borderRadius: '14px',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: '10px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
        }}>
          <Search size={18} color="var(--text-3)" />
          <input
            placeholder="ابحث عن طعامك المفضل..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: 'none', outline: 'none', flex: 1,
              padding: '14px 0',
              fontFamily: 'Cairo, sans-serif',
              fontSize: '14px', color: 'var(--text-1)',
            }}
          />
        </div>

        {/* Loyalty points */}
        {user && (
          <div style={{
            position: 'absolute',
            bottom: '-20px',
            right: '20px',
            background: 'linear-gradient(135deg, var(--primary), #e05520)',
            borderRadius: '14px',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 8px 20px rgba(255,107,53,0.4)',
          }}>
            <span style={{ fontSize: '20px' }}>⭐</span>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px' }}>نقاطك</p>
              <p style={{ color: 'white', fontWeight: '800', fontSize: '16px' }}>{user.points.toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '32px 20px 100px' }}>

        {/* Categories */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{
            display: 'flex', gap: '10px',
            overflowX: 'auto', paddingBottom: '8px',
            scrollbarWidth: 'none',
          }}>
            <button
              onClick={() => setActiveCategory('all')}
              style={{
                flexShrink: 0,
                padding: '10px 18px',
                borderRadius: '12px',
                border: 'none',
                background: activeCategory === 'all' ? 'var(--primary)' : 'white',
                color: activeCategory === 'all' ? 'white' : 'var(--text-2)',
                fontFamily: 'Cairo, sans-serif',
                fontWeight: '600',
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: activeCategory === 'all' ? '0 4px 12px rgba(255,107,53,0.3)' : 'var(--shadow)',
              }}
            >
              الكل
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setActiveCategory(cat._id)}
                style={{
                  flexShrink: 0,
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: 'none',
                  background: activeCategory === cat._id ? 'var(--primary)' : 'white',
                  color: activeCategory === cat._id ? 'white' : 'var(--text-2)',
                  fontFamily: 'Cairo, sans-serif',
                  fontWeight: '600',
                  fontSize: '13px',
                  cursor: 'pointer',
                  boxShadow: activeCategory === cat._id ? '0 4px 12px rgba(255,107,53,0.3)' : 'var(--shadow)',
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}
              >
                <span>{cat.icon}</span>
                {cat.nameAr}
              </button>
            ))}
          </div>
        </div>

        {/* Featured offers */}
        {activeCategory === 'all' && !search && featured.length > 0 && (
          <div style={{ marginBottom: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700' }}>⚡ العروض المميزة</h2>
              <button style={{ color: 'var(--primary)', background: 'none', border: 'none', fontFamily: 'Cairo, sans-serif', fontSize: '13px', cursor: 'pointer', fontWeight: '600' }}>
                عرض الكل
              </button>
            </div>
            <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'none' }}>
              {featured.map((item) => (
                <div
                  key={item._id}
                  onClick={() => { setSelectedItem(item); setSelectedSize('medium'); setQty(1); }}
                  style={{
                    flexShrink: 0, width: '200px',
                    background: 'var(--secondary)',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    boxShadow: '0 8px 24px rgba(26,26,46,0.3)',
                  }}
                >
                  <div style={{ position: 'relative', height: '130px', overflow: 'hidden' }}>
                    <img src={item.image} alt={item.nameAr} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'linear-gradient(to top, rgba(26,26,46,0.8), transparent)',
                    }} />
                    <span style={{
                      position: 'absolute', top: '10px', right: '10px',
                      background: 'var(--primary)', color: 'white',
                      padding: '3px 8px', borderRadius: '8px',
                      fontSize: '11px', fontWeight: '700',
                    }}>
                      مميز ✨
                    </span>
                  </div>
                  <div style={{ padding: '14px' }}>
                    <p style={{ color: 'white', fontWeight: '700', fontSize: '14px', marginBottom: '4px' }}>{item.nameAr}</p>
                    <p style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '16px' }}>${item.basePrice}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Menu items grid */}
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
            {activeCategory === 'all' ? '🍽️ القائمة الكاملة' : `قائمة ${categories.find(c => c._id === activeCategory)?.nameAr || ''}`}
          </h2>

          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-3)' }}>
              <p style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</p>
              <p>لا توجد نتائج</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {items.map((item) => (
                <div
                  key={item._id}
                  onClick={() => { setSelectedItem(item); setSelectedSize('medium'); setQty(1); }}
                  style={{
                    background: 'white', borderRadius: '20px',
                    display: 'flex', gap: '16px',
                    padding: '16px', cursor: 'pointer',
                    boxShadow: 'var(--shadow)',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  <img
                    src={item.image}
                    alt={item.nameAr}
                    style={{ width: '90px', height: '90px', borderRadius: '14px', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '4px' }}>{item.nameAr}</h3>
                    <p className="line-clamp-2" style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '10px', lineHeight: '1.5' }}>
                      {item.descriptionAr}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '17px' }}>${item.basePrice}</p>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: 'var(--text-3)' }}>
                            <Star size={10} fill="var(--accent)" stroke="none" />{item.rating}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: 'var(--text-3)' }}>
                            <Clock size={10} />{item.deliveryTime} د
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedItem(item); setSelectedSize('medium'); setQty(1); }}
                        style={{
                          background: 'var(--primary)', color: 'white',
                          border: 'none', borderRadius: '12px',
                          width: '36px', height: '36px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', boxShadow: '0 4px 12px rgba(255,107,53,0.3)',
                        }}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating cart button */}
      {itemCount > 0 && (
        <button
          onClick={() => setCartOpen(true)}
          style={{
            position: 'fixed', bottom: '24px', left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
            color: 'white', border: 'none',
            borderRadius: '20px',
            padding: '16px 32px',
            fontFamily: 'Cairo, sans-serif',
            fontSize: '15px', fontWeight: '700',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '12px',
            boxShadow: '0 8px 32px rgba(255,107,53,0.5)',
            zIndex: 100,
          }}
        >
          <span style={{
            background: 'rgba(255,255,255,0.3)',
            borderRadius: '8px', padding: '2px 8px',
            fontSize: '13px',
          }}>
            {itemCount}
          </span>
          عرض السلة
          <ShoppingCart size={18} />
        </button>
      )}

      {/* Profile dropdown */}
      {profileOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'flex-end',
        }} onClick={() => setProfileOpen(false)}>
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'white', width: '100%',
              borderRadius: '24px 24px 0 0',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <img
                src={user?.photoURL || ''}
                alt="avatar"
                style={{ width: '60px', height: '60px', borderRadius: '50%' }}
              />
              <div>
                <p style={{ fontWeight: '700', fontSize: '18px' }}>{user?.name}</p>
                <p style={{ color: 'var(--text-2)', fontSize: '13px' }}>{user?.email}</p>
              </div>
            </div>
            <div style={{
              background: 'var(--primary-light)', borderRadius: '14px',
              padding: '16px', marginBottom: '16px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <p style={{ color: 'var(--text-2)', fontSize: '12px' }}>رصيد نقاطك</p>
                <p style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '24px' }}>
                  {user?.points?.toLocaleString()} ⭐
                </p>
              </div>
              <div style={{ textAlign: 'left' }}>
                <p style={{ color: 'var(--text-2)', fontSize: '11px' }}>100 نقطة = 5$</p>
                <p style={{ color: 'var(--text-2)', fontSize: '11px' }}>خصم على طلبك القادم</p>
              </div>
            </div>
            {['super_admin', 'admin', 'staff'].includes(user?.role || '') && (
              <a
                href="/admin"
                style={{
                  display: 'block',
                  padding: '14px 16px',
                  background: 'var(--secondary)',
                  color: 'white',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '14px',
                  marginBottom: '12px',
                  textAlign: 'center',
                }}
              >
                🔧 لوحة التحكم
              </a>
            )}
            <button
              onClick={signOut}
              style={{
                width: '100%', padding: '14px',
                background: '#FEE2E2', color: '#DC2626',
                border: 'none', borderRadius: '12px',
                fontFamily: 'Cairo, sans-serif',
                fontWeight: '600', fontSize: '14px', cursor: 'pointer',
              }}
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      )}

      {/* Item detail modal */}
      {selectedItem && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 300,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'flex-end',
        }} onClick={() => setSelectedItem(null)}>
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'white', width: '100%',
              borderRadius: '28px 28px 0 0',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'relative', height: '220px' }}>
              <img src={selectedItem.image} alt={selectedItem.nameAr} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button
                onClick={() => setSelectedItem(null)}
                style={{
                  position: 'absolute', top: '16px', left: '16px',
                  background: 'rgba(255,255,255,0.9)', border: 'none',
                  borderRadius: '50%', width: '36px', height: '36px',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '800' }}>{selectedItem.nameAr}</h2>
                <span style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '22px' }}>
                  ${getSizePrice(selectedItem, selectedSize)}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--text-2)' }}>
                  <Star size={12} fill="var(--accent)" stroke="none" />{selectedItem.rating} ({selectedItem.reviewCount})
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--text-2)' }}>
                  <Clock size={12} />{selectedItem.deliveryTime} دقيقة
                </span>
              </div>

              {/* Size selection */}
              {selectedItem.sizes.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <p style={{ fontWeight: '700', fontSize: '14px', marginBottom: '10px' }}>اختر الحجم</p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {selectedItem.sizes.map((s) => (
                      <button
                        key={s.size}
                        onClick={() => setSelectedSize(s.size as 'small' | 'medium' | 'large')}
                        style={{
                          flex: 1, padding: '12px 8px',
                          border: `2px solid ${selectedSize === s.size ? 'var(--primary)' : 'var(--border)'}`,
                          borderRadius: '12px',
                          background: selectedSize === s.size ? 'var(--primary-light)' : 'white',
                          color: selectedSize === s.size ? 'var(--primary)' : 'var(--text-2)',
                          fontFamily: 'Cairo, sans-serif',
                          fontWeight: '600', fontSize: '12px',
                          cursor: 'pointer', textAlign: 'center',
                        }}
                      >
                        <div>{sizeLabels[s.size as keyof typeof sizeLabels]}</div>
                        <div style={{ fontSize: '14px', fontWeight: '800' }}>${s.price}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <p style={{ fontWeight: '700', fontSize: '14px' }}>الكمية</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    style={{
                      width: '36px', height: '36px', borderRadius: '10px',
                      border: '2px solid var(--border)',
                      background: 'white', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Minus size={16} />
                  </button>
                  <span style={{ fontWeight: '800', fontSize: '18px', minWidth: '24px', textAlign: 'center' }}>{qty}</span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    style={{
                      width: '36px', height: '36px', borderRadius: '10px',
                      border: 'none',
                      background: 'var(--primary)', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Plus size={16} color="white" />
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                className="btn-primary"
                style={{ width: '100%', padding: '16px', fontSize: '16px', borderRadius: '14px' }}
              >
                أضف إلى السلة — ${(getSizePrice(selectedItem, selectedSize) * qty).toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
};

export default HomePage;
