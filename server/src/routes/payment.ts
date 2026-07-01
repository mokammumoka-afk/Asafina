import { Router, Request, Response } from 'express';
import axios from 'axios';
import crypto from 'crypto';
import { Order, User, LoyaltySettings } from '../models';
import { authenticate, AuthRequest } from '../middleware/auth';
import { getIO } from '../socket';

const router = Router();

const DPAY_BASE = process.env.DPAY_BASE_URL || 'https://dpay.ly/api';
const DPAY_TOKEN = process.env.DPAY_API_TOKEN || '';
const DPAY_WEBHOOK_SECRET = process.env.DPAY_WEBHOOK_SECRET || '';

const dpay = axios.create({
  baseURL: DPAY_BASE,
  headers: {
    Authorization: `Bearer ${DPAY_TOKEN}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ─── GET /api/payment/methods ─────────────────────────────────────────────────
// Returns available DPAY payment gateways
router.get('/methods', authenticate, async (_req: AuthRequest, res: Response) => {
  try {
    const { data } = await dpay.get('/payment-methods');
    return res.json(data);
  } catch (err: any) {
    // Return hardcoded methods if API not reachable (dev mode)
    return res.json({
      methods: [
        { id: 'edfali',     nameAr: 'محفظة أدفالي',       icon: '📱', type: 'wallet',  fields: ['mobile'] },
        { id: 'sadad',      nameAr: 'محفظة سداد',          icon: '📱', type: 'wallet',  fields: ['mobile', 'birth_year'] },
        { id: 'masrefypay', nameAr: 'مصرف الجمهورية',      icon: '🏦', type: 'bank',    fields: ['card'] },
        { id: 'yousrpay',   nameAr: 'المصرف التجاري',      icon: '🏦', type: 'bank',    fields: ['card'] },
        { id: 'saharapay',  nameAr: 'مصرف الصحراء',        icon: '🏦', type: 'bank',    fields: ['card'] },
        { id: 'mobicash',   nameAr: 'موبي كاش',            icon: '💳', type: 'card',    fields: ['card'] },
        { id: 'moamalat',   nameAr: 'معاملات (Visa/MC)',   icon: '💳', type: 'card',    fields: [] },
      ],
    });
  }
});

// ─── POST /api/payment/session ────────────────────────────────────────────────
// Opens DPAY payment session for an existing order
router.post('/session', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, pay_method, customer_mobile, birth_year, card_number } = req.body;

    const order = await Order.findById(orderId).populate('userId', 'name email');
    if (!order) return res.status(404).json({ message: 'الطلب غير موجود' });
    if (order.userId.toString() !== req.user?.id && !['super_admin','admin'].includes(req.user?.role || '')) {
      return res.status(403).json({ message: 'غير مصرح' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'الطلب مدفوع مسبقاً' });
    }

    // Build DPAY session payload
    const payload: Record<string, any> = {
      pay_method,
      amount: Math.round(order.total), // DPAY expects integer LYD
      data: { order_id: order._id.toString() },
    };

    if (customer_mobile) payload.customer_mobile = customer_mobile;
    if (birth_year) payload.birth_year = birth_year;
    if (card_number) payload.card_number = card_number;

    // Category 8 = cafes & restaurants (Sadad)
    if (pay_method === 'sadad') payload.category = 8;

    if (pay_method === 'mobicash') {
      payload.description = `طلب #${order._id.toString().slice(-6).toUpperCase()} - السفينة`;
    }

    const { data: session } = await dpay.post('/payment/sessions/open', payload);

    // Save session ID on order
    order.dpaySessionId = session.session_id;
    order.paymentMethod = pay_method;
    await order.save();

    return res.json(session);
  } catch (err: any) {
    const msg = err.response?.data?.message || err.message || 'خطأ في بوابة الدفع';
    return res.status(400).json({ message: msg, errors: err.response?.data?.errors });
  }
});

// ─── POST /api/payment/verify ─────────────────────────────────────────────────
// Verifies OTP and confirms payment (for all methods except Moamalat)
router.post('/verify', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { session_id, otp } = req.body;

    const { data: result } = await dpay.post('/payment/sessions/verify', { session_id, otp });

    // Find order by session ID
    const order = await Order.findOne({ dpaySessionId: session_id });
    if (order) {
      order.paymentStatus = 'paid';
      order.status = 'pending';
      order.dpayTxId = result.tx_id || result.transactionId;

      // Award loyalty points
      const settings = await LoyaltySettings.findOne() || { pointsPerDollar: 10 };
      const pointsEarned = Math.floor(order.total * settings.pointsPerDollar);
      order.pointsEarned = pointsEarned;

      await order.save();

      // Add points to user
      await User.findByIdAndUpdate(order.userId, { $inc: { points: pointsEarned } });

      // Notify admin
      const populated = await order.populate('userId', 'name email photoURL');
      getIO().to('admin_room').emit('new_order', populated);
    }

    return res.json({ success: true, ...result });
  } catch (err: any) {
    const msg = err.response?.data?.message || 'فشل التحقق من الدفع';
    return res.status(400).json({ message: msg });
  }
});

// ─── GET /api/payment/moamalat/:sessionId ────────────────────────────────────
// Returns the Moamalat LightBox payment URL (redirect-based flow)
router.get('/moamalat/:sessionId', authenticate, async (req: AuthRequest, res: Response) => {
  const { sessionId } = req.params;
  const paymentUrl = `${DPAY_BASE.replace('/api', '')}/moamalat-pay/${sessionId}`;
  return res.json({ payment_url: paymentUrl });
});

// ─── POST /api/payment/webhook ────────────────────────────────────────────────
// DPAY webhook — called server-to-server when payment status changes
// Must be publicly accessible (no auth middleware)
router.post('/webhook', async (req: Request, res: Response) => {
  try {
    // 1. Verify HMAC signature
    const timestamp = req.headers['x-dpay-timestamp'] as string;
    const signature = req.headers['x-dpay-signature'] as string;
    const rawBody = JSON.stringify(req.body);

    if (DPAY_WEBHOOK_SECRET && timestamp && signature) {
      const expected = crypto
        .createHmac('sha256', DPAY_WEBHOOK_SECRET)
        .update(`${timestamp}.${rawBody}`)
        .digest('hex');

      const timeDiff = Math.abs(Date.now() / 1000 - parseInt(timestamp));
      if (timeDiff > 300) {
        return res.status(401).json({ message: 'Webhook expired' });
      }

      if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) {
        return res.status(401).json({ message: 'Invalid signature' });
      }
    }

    const { event, session_id, status, tx_id, data: meta } = req.body;

    // 2. Handle event
    if (event === 'payment.paid') {
      const orderId = meta?.order_id;
      const order = orderId
        ? await Order.findById(orderId)
        : await Order.findOne({ dpaySessionId: session_id });

      if (order && order.paymentStatus !== 'paid') {
        order.paymentStatus = 'paid';
        order.status = 'pending';
        order.dpayTxId = tx_id;

        const settings = await LoyaltySettings.findOne() || { pointsPerDollar: 10 };
        const pointsEarned = Math.floor(order.total * (settings.pointsPerDollar as number));
        order.pointsEarned = pointsEarned;
        await order.save();

        await User.findByIdAndUpdate(order.userId, { $inc: { points: pointsEarned } });

        const populated = await order.populate('userId', 'name email photoURL');
        getIO().to('admin_room').emit('new_order', populated);
        getIO().to(`user_${order.userId}`).emit('payment_confirmed', {
          orderId: order._id,
          pointsEarned,
        });
      }
    } else if (event === 'payment.failed' || event === 'payment.expired') {
      const order = await Order.findOne({ dpaySessionId: session_id });
      if (order) {
        order.paymentStatus = 'failed';
        order.status = 'cancelled';
        await order.save();
        getIO().to(`user_${order.userId}`).emit('payment_failed', { orderId: order._id });
      }
    }

    // Always return 200 so DPAY doesn't retry
    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return res.status(200).json({ received: true }); // still 200 to stop retries
  }
});

export default router;
