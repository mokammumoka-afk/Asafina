import { Router, Response } from 'express';
import { Order, User, LoyaltySettings } from '../models';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { getIO } from '../socket';

const router = Router();

// POST /api/orders — Create order (payment handled separately)
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { items, type, deliveryAddress, dineInGuests, notes, pointsUsed } = req.body;

    const settings = await LoyaltySettings.findOne() || { pointsPerDollar: 10, pointsRedeemValue: 100 };
    const subtotal = items.reduce((sum: number, i: { totalPrice: number }) => sum + i.totalPrice, 0);
    const discount = pointsUsed ? (pointsUsed / (settings.pointsRedeemValue as number)) * 5 : 0;
    const total = Math.max(0, subtotal - discount);

    const user = await User.findById(req.user?.id);
    if (!user) return res.status(404).json({ message: 'المستخدم غير موجود' });

    if (pointsUsed && pointsUsed > user.points) {
      return res.status(400).json({ message: 'نقاط غير كافية' });
    }

    // Deduct points if used
    if (pointsUsed) {
      user.points -= pointsUsed;
      await user.save();
    }

    const order = await Order.create({
      userId: req.user?.id,
      items,
      subtotal,
      discount,
      total,
      pointsUsed: pointsUsed || 0,
      pointsEarned: 0, // Awarded after payment
      type,
      deliveryAddress,
      dineInGuests,
      notes,
      status: 'pending_payment',
      paymentStatus: 'unpaid',
    });

    return res.status(201).json({ orderId: order._id, total, subtotal, discount });
  } catch (err) {
    return res.status(500).json({ message: 'فشل إنشاء الطلب', error: err });
  }
});

// GET /api/orders — Customer's own orders
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const orders = await Order.find({ userId: req.user?.id })
    .sort('-createdAt')
    .populate('riderId', 'name');
  return res.json(orders);
});

// GET /api/orders/all — All orders (staff+)
router.get('/all', authenticate, requireRole('super_admin', 'admin', 'staff'), async (req: AuthRequest, res: Response) => {
  const { status } = req.query;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  const orders = await Order.find(filter)
    .sort('-createdAt')
    .populate('userId', 'name email photoURL')
    .populate('riderId', 'name email');
  return res.json(orders);
});

// PATCH /api/orders/:id/status
router.patch('/:id/status', authenticate, requireRole('super_admin', 'admin', 'staff'), async (req: AuthRequest, res: Response) => {
  const { status, riderId } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status, ...(riderId && { riderId }) },
    { new: true }
  ).populate('userId', 'name email').populate('riderId', 'name');

  if (!order) return res.status(404).json({ message: 'الطلب غير موجود' });

  getIO().to('admin_room').emit('order_updated', order);
  getIO().to(`user_${order.userId}`).emit('order_status', { orderId: order._id, status: order.status });

  return res.json(order);
});

// GET /api/orders/stats
router.get('/stats', authenticate, requireRole('super_admin', 'admin'), async (_req: AuthRequest, res: Response) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalOrders, todayOrders, revenueAgg, todayRevenueAgg] = await Promise.all([
    Order.countDocuments({ paymentStatus: 'paid' }),
    Order.countDocuments({ paymentStatus: 'paid', createdAt: { $gte: today } }),
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: today } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ]);

  return res.json({
    totalOrders,
    todayOrders,
    totalRevenue: revenueAgg[0]?.total || 0,
    todayRevenue: todayRevenueAgg[0]?.total || 0,
  });
});

export default router;
