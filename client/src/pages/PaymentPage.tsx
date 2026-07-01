import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronRight, Smartphone, CreditCard, Lock,
  CheckCircle, XCircle, Clock, ArrowLeft,
} from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

interface PayMethod {
  id: string;
  nameAr: string;
  icon: string;
  type: 'wallet' | 'bank' | 'card';
  fields: string[];
}

const METHODS: PayMethod[] = [
  { id: 'edfali',     nameAr: 'محفظة أدفالي',        icon: '📱', type: 'wallet', fields: ['mobile'] },
  { id: 'sadad',      nameAr: 'محفظة سداد (المدار)',  icon: '📱', type: 'wallet', fields: ['mobile', 'birth_year'] },
  { id: 'masrefypay', nameAr: 'مصرف الجمهورية',       icon: '🏦', type: 'bank',   fields: ['card'] },
  { id: 'yousrpay',   nameAr: 'المصرف التجاري الوطني',icon: '🏦', type: 'bank',   fields: ['card'] },
  { id: 'saharapay',  nameAr: 'مصرف الصحراء',         icon: '🏦', type: 'bank',   fields: ['card'] },
  { id: 'mobicash',   nameAr: 'موبي كاش',             icon: '💳', type: 'card',   fields: ['card'] },
  { id: 'moamalat',   nameAr: 'معاملات (Visa / MasterCard)', icon: '💳', type: 'card', fields: [] },
];

type Step = 'method' | 'details' | 'otp' | 'redirect' | 'success' | 'failed';

const PaymentPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const [orderInfo, setOrderInfo] = useState<{ total: number; subtotal: number; discount: number } | null>(null);
  const [step, setStep] = useState<Step>('method');
  const [selectedMethod, setSelectedMethod] = useState<PayMethod | null>(null);
  const [mobile, setMobile] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [moamalatUrl, setMoamalatUrl] = useState('');
  const [earnedPoints, setEarnedPoints] = useState(0);

  useEffect(() => {
    // Fetch order info from the server (stored after cart checkout)
    const saved = sessionStorage.getItem(`order_${orderId}`);
    if (saved) setOrderInfo(JSON.parse(saved));
  }, [orderId]);

  // OTP countdown
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleSelectMethod = (method: PayMethod) => {
    setSelectedMethod(method);
    if (method.id === 'moamalat') {
      openSession(method);
    } else {
      setStep('details');
    }
  };

  const openSession = async (method: PayMethod) => {
    setLoading(true);
    try {
      const payload: any = { orderId, pay_method: method.id };
      if (method.fields.includes('mobile')) payload.customer_mobile = mobile;
      if (method.fields.includes('birth_year')) payload.birth_year = birthYear;
      if (method.fields.includes('card')) payload.card_number = cardNumber;

      const { data } = await api.post('/api/payment/session', payload);
      setSessionId(data.session_id);

      if (method.id === 'moamalat') {
        // Redirect to hosted LightBox
        const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://dpay.ly';
        setMoamalatUrl(`${baseUrl}/moamalat-pay/${data.session_id}`);
        setStep('redirect');
      } else {
        setCountdown(600); // 10-minute OTP window
        setStep('otp');
        toast.success('تم إرسال رمز التحقق إلى هاتفك');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'فشل فتح جلسة الدفع');
    } finally {
      setLoading(false);
    }
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMethod) return;
    openSession(selectedMethod);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId) return;
    setLoading(true);
    try {
      const { data } = await api.post('/api/payment/verify', { session_id: sessionId, otp });
      setEarnedPoints(data.pointsEarned || 0);
      setStep('success');
      sessionStorage.removeItem(`order_${orderId}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'رمز التحقق غير صحيح');
    } finally {
      setLoading(false);
    }
  };

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--surface-2)',
      maxWidth: '480px',
      margin: '0 auto',
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1A1A2E, #16213E)',
        padding: '20px',
        display: 'flex', alignItems: 'center', gap: '12px',
      }}>
        {step !== 'success' && step !== 'failed' && (
          <button
            onClick={() => {
              if (step === 'otp') setStep('details');
              else if (step === 'details') setStep('method');
              else navigate('/');
            }}
            style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '10px', width: '36px', height: '36px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <ChevronRight size={18} color="white" />
          </button>
        )}
        <div style={{ flex: 1 }}>
          <h1 style={{ color: 'white', fontSize: '18px', fontWeight: '700' }}>
            {step === 'method' && '💳 اختر طريقة الدفع'}
            {step === 'details' && `📋 بيانات ${selectedMethod?.nameAr}`}
            {step === 'otp' && '🔐 رمز التحقق'}
            {step === 'redirect' && '🔄 إتمام الدفع'}
            {step === 'success' && '✅ تم الدفع بنجاح'}
            {step === 'failed' && '❌ فشل الدفع'}
          </h1>
          {orderInfo && (
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
              المبلغ: {orderInfo.total.toFixed(2)} د.ل
            </p>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Lock size={14} color="var(--primary)" />
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>DPAY</span>
        </div>
      </div>

      <div style={{ padding: '24px 20px' }}>

        {/* ── Step: method selection ── */}
        {step === 'method' && (
          <>
            <p style={{ color: 'var(--text-2)', fontSize: '14px', marginBottom: '20px' }}>
              اختر طريقة الدفع المناسبة لك
            </p>

            {/* Wallets */}
            <p style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-2)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              المحافظ الإلكترونية
            </p>
            <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
              {METHODS.filter(m => m.type === 'wallet').map(m => (
                <MethodCard key={m.id} method={m} onClick={() => handleSelectMethod(m)} />
              ))}
            </div>

            <p style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-2)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              البطاقات المصرفية
            </p>
            <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
              {METHODS.filter(m => m.type === 'bank' || m.type === 'card').map(m => (
                <MethodCard key={m.id} method={m} onClick={() => handleSelectMethod(m)} loading={loading && selectedMethod?.id === m.id} />
              ))}
            </div>

            <div style={{
              background: 'var(--primary-light)', borderRadius: '12px',
              padding: '12px 16px', display: 'flex', gap: '10px', alignItems: 'center',
            }}>
              <Lock size={16} color="var(--primary)" />
              <p style={{ color: 'var(--primary)', fontSize: '12px' }}>
                مدفوعاتك محمية بتشفير SSL عبر بوابة DPAY الليبية الموحدة
              </p>
            </div>
          </>
        )}

        {/* ── Step: details form ── */}
        {step === 'details' && selectedMethod && (
          <form onSubmit={handleDetailsSubmit} style={{ display: 'grid', gap: '20px' }}>
            <div style={{
              background: 'white', borderRadius: '16px', padding: '16px',
              display: 'flex', gap: '14px', alignItems: 'center',
              boxShadow: 'var(--shadow)',
            }}>
              <span style={{ fontSize: '32px' }}>{selectedMethod.icon}</span>
              <div>
                <p style={{ fontWeight: '700', fontSize: '16px' }}>{selectedMethod.nameAr}</p>
                <p style={{ color: 'var(--text-2)', fontSize: '12px' }}>
                  {selectedMethod.type === 'wallet' ? 'ستصلك رسالة OTP على هاتفك' : 'أدخل رقم البطاقة'}
                </p>
              </div>
            </div>

            {selectedMethod.fields.includes('mobile') && (
              <div>
                <label style={lblStyle}>رقم الهاتف</label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'white', border: '2px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                  <div style={{ padding: '12px 14px', background: 'var(--surface-2)', borderLeft: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Smartphone size={16} color="var(--text-3)" />
                    <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>+218</span>
                  </div>
                  <input
                    type="tel" required
                    value={mobile} onChange={e => setMobile(e.target.value)}
                    placeholder="09XXXXXXXX"
                    style={{ flex: 1, padding: '12px 14px', border: 'none', outline: 'none', fontFamily: 'Cairo, sans-serif', fontSize: '16px', letterSpacing: '1px' }}
                  />
                </div>
              </div>
            )}

            {selectedMethod.fields.includes('birth_year') && (
              <div>
                <label style={lblStyle}>سنة الميلاد (4 أرقام)</label>
                <input
                  type="text" required maxLength={4} pattern="\d{4}"
                  value={birthYear} onChange={e => setBirthYear(e.target.value)}
                  placeholder="مثال: 1990"
                  style={inputStyle}
                />
                <p style={{ color: 'var(--text-3)', fontSize: '11px', marginTop: '4px' }}>
                  للتحقق من هويتك مع سداد (المدار)
                </p>
              </div>
            )}

            {selectedMethod.fields.includes('card') && (
              <div>
                <label style={lblStyle}>رقم البطاقة</label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'white', border: '2px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                  <div style={{ padding: '12px 14px', background: 'var(--surface-2)', borderLeft: '1px solid var(--border)' }}>
                    <CreditCard size={18} color="var(--text-3)" />
                  </div>
                  <input
                    type="text" required
                    value={cardNumber} onChange={e => setCardNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="7 أو 9 أرقام"
                    maxLength={9}
                    style={{ flex: 1, padding: '12px 14px', border: 'none', outline: 'none', fontFamily: 'Cairo, sans-serif', fontSize: '18px', letterSpacing: '2px' }}
                  />
                </div>
                <p style={{ color: 'var(--text-3)', fontSize: '11px', marginTop: '4px' }}>
                  نفس البنك: 7 أرقام | بنك آخر (OnePay): 9 أرقام
                </p>
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="btn-primary"
              style={{ padding: '16px', fontSize: '15px', borderRadius: '14px', width: '100%' }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
                  <div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  جاري الاتصال...
                </span>
              ) : `إرسال رمز التحقق →`}
            </button>
          </form>
        )}

        {/* ── Step: OTP ── */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} style={{ display: 'grid', gap: '20px' }}>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '60px', marginBottom: '16px' }}>📩</div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>أدخل رمز التحقق</h2>
              <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>
                {selectedMethod?.type === 'wallet'
                  ? `تم إرسال رمز OTP إلى ${mobile}`
                  : `تم إرسال رمز OTP إلى الرقم المرتبط ببطاقتك`}
              </p>
              {countdown > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '12px' }}>
                  <Clock size={14} color="var(--text-3)" />
                  <span style={{ color: 'var(--text-3)', fontSize: '13px' }}>
                    ينتهي خلال {fmtTime(countdown)}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label style={lblStyle}>رمز OTP</label>
              <input
                type="text" required
                value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder={selectedMethod?.id === 'sadad' ? '6 أرقام' : '4-6 أرقام'}
                maxLength={6} autoFocus
                style={{
                  ...inputStyle,
                  textAlign: 'center',
                  fontSize: '32px',
                  fontWeight: '800',
                  letterSpacing: '12px',
                  padding: '16px',
                }}
              />
            </div>

            <button
              type="submit" disabled={loading || otp.length < 4}
              className="btn-primary"
              style={{ padding: '16px', fontSize: '15px', borderRadius: '14px', width: '100%' }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
                  <div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  جاري التحقق...
                </span>
              ) : '✓ تأكيد الدفع'}
            </button>

            <button type="button" onClick={() => setStep('details')}
              style={{ width: '100%', padding: '12px', background: 'none', border: '1.5px solid var(--border)', borderRadius: '12px', fontFamily: 'Cairo, sans-serif', fontSize: '14px', cursor: 'pointer', color: 'var(--text-2)' }}>
              ← تغيير طريقة الدفع
            </button>
          </form>
        )}

        {/* ── Step: Moamalat redirect ── */}
        {step === 'redirect' && (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <div style={{ fontSize: '60px', marginBottom: '20px' }}>🔄</div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px' }}>إتمام الدفع</h2>
            <p style={{ color: 'var(--text-2)', fontSize: '14px', marginBottom: '32px', lineHeight: '1.7' }}>
              سيتم تحويلك إلى صفحة دفع معاملات الآمنة.<br />
              أدخل بيانات بطاقتك ثم عد لهذه الصفحة.
            </p>
            <a
              href={moamalatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ display: 'inline-flex', padding: '16px 36px', fontSize: '15px', borderRadius: '14px', textDecoration: 'none', marginBottom: '20px' }}
            >
              💳 انتقل لصفحة الدفع
            </a>
            <p style={{ color: 'var(--text-3)', fontSize: '12px', marginBottom: '24px' }}>
              بعد الدفع، ستصلك رسالة تأكيد تلقائية
            </p>
            <button
              onClick={() => { setStep('success'); }}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '14px', fontWeight: '600' }}
            >
              لقد أتممت الدفع ✓
            </button>
          </div>
        )}

        {/* ── Step: Success ── */}
        {step === 'success' && (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <CheckCircle size={52} color="#059669" />
            </div>
            <h2 style={{ fontSize: '26px', fontWeight: '800', marginBottom: '12px', color: '#059669' }}>
              تم الدفع بنجاح! 🎉
            </h2>
            <p style={{ color: 'var(--text-2)', fontSize: '15px', marginBottom: '28px', lineHeight: '1.7' }}>
              شكراً لطلبك من مطعم السفينة.<br />
              سيتم تجهيز طلبك في أقرب وقت.
            </p>

            {earnedPoints > 0 && (
              <div style={{ background: 'var(--primary-light)', borderRadius: '16px', padding: '16px 24px', marginBottom: '28px', display: 'inline-block' }}>
                <p style={{ color: 'var(--text-2)', fontSize: '13px' }}>نقاط مكتسبة</p>
                <p style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '28px' }}>
                  +{earnedPoints} ⭐
                </p>
              </div>
            )}

            <button
              onClick={() => navigate('/')}
              className="btn-primary"
              style={{ padding: '14px 40px', fontSize: '15px', borderRadius: '14px' }}
            >
              العودة للقائمة 🚢
            </button>
          </div>
        )}

        {/* ── Step: Failed ── */}
        {step === 'failed' && (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <XCircle size={52} color="#DC2626" />
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '12px', color: '#DC2626' }}>فشل الدفع</h2>
            <p style={{ color: 'var(--text-2)', marginBottom: '28px' }}>يرجى المحاولة مرة أخرى أو اختيار طريقة دفع مختلفة.</p>
            <button onClick={() => setStep('method')} className="btn-primary" style={{ padding: '14px 40px', fontSize: '15px', borderRadius: '14px' }}>
              المحاولة مجدداً
            </button>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

// ── Sub-component: Method Card ────────────────────────────────────────────────
const MethodCard: React.FC<{ method: PayMethod; onClick: () => void; loading?: boolean }> = ({ method, onClick, loading }) => (
  <button
    onClick={onClick}
    disabled={loading}
    style={{
      width: '100%', padding: '16px 18px',
      background: 'white', border: '1.5px solid var(--border)',
      borderRadius: '14px', cursor: loading ? 'wait' : 'pointer',
      display: 'flex', alignItems: 'center', gap: '14px',
      transition: 'all 0.15s',
      boxShadow: 'var(--shadow)',
      fontFamily: 'Cairo, sans-serif',
      textAlign: 'right',
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'white'; }}
  >
    <span style={{ fontSize: '28px' }}>{method.icon}</span>
    <div style={{ flex: 1, textAlign: 'right' }}>
      <p style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-1)' }}>{method.nameAr}</p>
      <p style={{ fontSize: '12px', color: 'var(--text-3)' }}>
        {method.type === 'wallet' ? 'OTP عبر SMS' : method.id === 'moamalat' ? 'نموذج دفع مُضمَّن' : 'OTP عبر SMS'}
      </p>
    </div>
    {loading ? (
      <div style={{ width: '18px', height: '18px', border: '2px solid var(--border)', borderTop: '2px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    ) : (
      <ArrowLeft size={16} color="var(--text-3)" />
    )}
  </button>
);

const lblStyle: React.CSSProperties = {
  display: 'block', fontSize: '13px', fontWeight: '600',
  color: 'var(--text-2)', marginBottom: '8px',
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '13px 14px',
  border: '2px solid var(--border)', borderRadius: '12px',
  fontFamily: 'Cairo, sans-serif', fontSize: '15px',
  outline: 'none', color: 'var(--text-1)',
  background: 'white',
};

export default PaymentPage;
