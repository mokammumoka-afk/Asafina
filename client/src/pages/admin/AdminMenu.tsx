import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

interface Category { _id: string; nameAr: string; icon: string; }
interface MenuItem {
  _id: string; nameAr: string; name: string;
  descriptionAr: string; description: string;
  categoryId: string | Category; image: string;
  basePrice: number; sizes: { size: string; price: number }[];
  rating: number; deliveryTime: number;
  available: boolean; featured: boolean;
}

const emptyForm = {
  nameAr: '', name: '', descriptionAr: '', description: '',
  categoryId: '', image: '', basePrice: 0, deliveryTime: 30,
  available: true, featured: false,
  sizes: [
    { size: 'small', price: 0 },
    { size: 'medium', price: 0 },
    { size: 'large', price: 0 },
  ],
};

const AdminMenu: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    api.get('/api/menu/categories').then(r => setCategories(r.data));
    fetchItems();
  }, []);

  const fetchItems = async () => {
    const res = await api.get('/api/menu/items');
    setItems(res.data);
  };

  const openAdd = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (item: MenuItem) => {
    setForm({
      nameAr: item.nameAr, name: item.name,
      descriptionAr: item.descriptionAr, description: item.description,
      categoryId: typeof item.categoryId === 'object' ? item.categoryId._id : item.categoryId,
      image: item.image, basePrice: item.basePrice,
      deliveryTime: item.deliveryTime, available: item.available, featured: item.featured,
      sizes: item.sizes.length > 0 ? item.sizes : emptyForm.sizes,
    });
    setEditingId(item._id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await api.put(`/api/menu/items/${editingId}`, form);
        toast.success('تم تحديث الصنف');
      } else {
        await api.post('/api/menu/items', form);
        toast.success('تم إضافة الصنف');
      }
      setShowForm(false);
      fetchItems();
    } catch {
      toast.error('حدث خطأ، يرجى المحاولة');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من الحذف؟')) return;
    await api.delete(`/api/menu/items/${id}`);
    toast.success('تم الحذف');
    fetchItems();
  };

  const toggleAvailable = async (item: MenuItem) => {
    await api.put(`/api/menu/items/${item._id}`, { ...item, available: !item.available });
    fetchItems();
  };

  const filtered = activeCategory === 'all'
    ? items
    : items.filter(i => {
        const catId = typeof i.categoryId === 'object' ? i.categoryId._id : i.categoryId;
        return catId === activeCategory;
      });

  const sizeLabels: Record<string, string> = { small: 'صغير', medium: 'وسط', large: 'كبير' };

  return (
    <div style={{ padding: '28px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800' }}>🍽️ قائمة الطعام</h1>
        <button
          onClick={openAdd}
          className="btn-primary"
          style={{ padding: '10px 20px', borderRadius: '10px' }}
        >
          <Plus size={16} /> إضافة صنف
        </button>
      </div>

      {/* Category filter tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '20px', scrollbarWidth: 'none' }}>
        <button
          onClick={() => setActiveCategory('all')}
          style={{
            flexShrink: 0, padding: '8px 16px', borderRadius: '20px', border: 'none',
            background: activeCategory === 'all' ? 'var(--secondary)' : 'white',
            color: activeCategory === 'all' ? 'white' : 'var(--text-2)',
            fontFamily: 'Cairo, sans-serif', fontSize: '13px', fontWeight: '600', cursor: 'pointer', boxShadow: 'var(--shadow)',
          }}
        >
          الكل ({items.length})
        </button>
        {categories.map(cat => (
          <button
            key={cat._id}
            onClick={() => setActiveCategory(cat._id)}
            style={{
              flexShrink: 0, padding: '8px 16px', borderRadius: '20px', border: 'none',
              background: activeCategory === cat._id ? 'var(--secondary)' : 'white',
              color: activeCategory === cat._id ? 'white' : 'var(--text-2)',
              fontFamily: 'Cairo, sans-serif', fontSize: '13px', fontWeight: '600', cursor: 'pointer', boxShadow: 'var(--shadow)',
            }}
          >
            {cat.icon} {cat.nameAr}
          </button>
        ))}
      </div>

      {/* Items grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {filtered.map(item => (
          <div key={item._id} style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
            <div style={{ position: 'relative', height: '160px' }}>
              <img src={item.image} alt={item.nameAr} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px' }}>
                {item.featured && (
                  <span style={{ background: 'var(--primary)', color: 'white', padding: '3px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>
                    مميز ✨
                  </span>
                )}
                <span style={{
                  padding: '3px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '700',
                  background: item.available ? '#D1FAE5' : '#FEE2E2',
                  color: item.available ? '#059669' : '#DC2626',
                }}>
                  {item.available ? 'متاح' : 'غير متاح'}
                </span>
              </div>
            </div>
            <div style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                <h3 style={{ fontWeight: '700', fontSize: '15px' }}>{item.nameAr}</h3>
                <span style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '16px' }}>${item.basePrice}</span>
              </div>
              <p style={{ color: 'var(--text-2)', fontSize: '12px', marginBottom: '12px' }}>
                ⭐ {item.rating} · ⏱ {item.deliveryTime} د
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => openEdit(item)}
                  style={{
                    flex: 1, padding: '8px', borderRadius: '10px',
                    background: '#EFF6FF', color: '#2563EB',
                    border: 'none', cursor: 'pointer', fontFamily: 'Cairo, sans-serif',
                    fontSize: '13px', fontWeight: '600',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  }}
                >
                  <Pencil size={14} /> تعديل
                </button>
                <button
                  onClick={() => toggleAvailable(item)}
                  style={{
                    flex: 1, padding: '8px', borderRadius: '10px',
                    background: item.available ? '#FEF3C7' : '#D1FAE5',
                    color: item.available ? '#D97706' : '#059669',
                    border: 'none', cursor: 'pointer', fontFamily: 'Cairo, sans-serif',
                    fontSize: '13px', fontWeight: '600',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  }}
                >
                  <Check size={14} /> {item.available ? 'إخفاء' : 'إظهار'}
                </button>
                <button
                  onClick={() => handleDelete(item._id)}
                  style={{
                    padding: '8px 12px', borderRadius: '10px',
                    background: '#FEE2E2', color: '#DC2626',
                    border: 'none', cursor: 'pointer',
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 600,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px',
        }}>
          <div style={{
            background: 'white', borderRadius: '24px',
            width: '100%', maxWidth: '560px',
            maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{
              padding: '20px 24px', borderBottom: '1px solid var(--border)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              position: 'sticky', top: 0, background: 'white', zIndex: 1,
            }}>
              <h2 style={{ fontWeight: '700', fontSize: '18px' }}>
                {editingId ? 'تعديل الصنف' : 'إضافة صنف جديد'}
              </h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'grid', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>الاسم بالعربية *</label>
                  <input style={inputStyle} required value={form.nameAr} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} placeholder="برجر كلاسيك" />
                </div>
                <div>
                  <label style={labelStyle}>الاسم بالإنجليزية</label>
                  <input style={inputStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Classic Burger" />
                </div>
              </div>

              <div>
                <label style={labelStyle}>الوصف بالعربية</label>
                <textarea style={{ ...inputStyle, resize: 'none' }} rows={2} value={form.descriptionAr} onChange={e => setForm(f => ({ ...f, descriptionAr: e.target.value }))} placeholder="وصف الصنف..." />
              </div>

              <div>
                <label style={labelStyle}>رابط الصورة *</label>
                <input style={inputStyle} required value={form.image} onChange={e => setForm(f => ({ ...f, image: e.target.value }))} placeholder="https://..." />
                {form.image && (
                  <img src={form.image} alt="preview" style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '10px', marginTop: '8px' }} onError={e => (e.currentTarget.style.display = 'none')} />
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>التصنيف *</label>
                  <select style={inputStyle} required value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}>
                    <option value="">اختر...</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.nameAr}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>السعر الأساسي ($)</label>
                  <input style={inputStyle} type="number" min="0" step="0.5" value={form.basePrice} onChange={e => setForm(f => ({ ...f, basePrice: +e.target.value }))} />
                </div>
                <div>
                  <label style={labelStyle}>وقت التوصيل (د)</label>
                  <input style={inputStyle} type="number" min="5" value={form.deliveryTime} onChange={e => setForm(f => ({ ...f, deliveryTime: +e.target.value }))} />
                </div>
              </div>

              {/* Sizes */}
              <div>
                <label style={labelStyle}>أسعار الأحجام</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px' }}>
                  {form.sizes.map((s, idx) => (
                    <div key={s.size} style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '4px' }}>
                        {sizeLabels[s.size]}
                      </p>
                      <input
                        style={{ ...inputStyle, textAlign: 'center' }}
                        type="number" min="0" step="0.5"
                        value={s.price}
                        onChange={e => {
                          const sizes = [...form.sizes];
                          sizes[idx] = { ...sizes[idx], price: +e.target.value };
                          setForm(f => ({ ...f, sizes }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div style={{ display: 'flex', gap: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
                  <input type="checkbox" checked={form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }} />
                  متاح
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
                  <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }} />
                  مميز ✨
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px', paddingTop: '8px' }}>
                <button type="button" onClick={() => setShowForm(false)}
                  style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1.5px solid var(--border)', background: 'white', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontWeight: '600', fontSize: '14px' }}>
                  إلغاء
                </button>
                <button type="submit" disabled={loading} className="btn-primary" style={{ flex: 2, padding: '12px', borderRadius: '12px' }}>
                  {loading ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'إضافة الصنف'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '13px', fontWeight: '600',
  color: 'var(--text-2)', marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px',
  border: '1.5px solid var(--border)', borderRadius: '10px',
  fontFamily: 'Cairo, sans-serif', fontSize: '14px',
  outline: 'none', color: 'var(--text-1)',
};

const sizeLabels: Record<string, string> = { small: 'صغير', medium: 'وسط', large: 'كبير' };

export default AdminMenu;
