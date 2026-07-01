import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { User } from '../models';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    supabaseUid: string;
    role: string;
    email: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (!token) return res.status(401).json({ message: 'لا يوجد رمز مصادقة' });

    // Verify Supabase JWT
    const { data: { user: supabaseUser }, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !supabaseUser) return res.status(401).json({ message: 'رمز المصادقة غير صالح' });

    const user = await User.findOne({ supabaseUid: supabaseUser.id });
    if (!user) return res.status(401).json({ message: 'المستخدم غير موجود' });

    req.user = {
      id: user._id.toString(),
      supabaseUid: supabaseUser.id,
      role: user.role,
      email: user.email,
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'رمز المصادقة غير صالح' });
  }
};

export const requireRole = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'ليس لديك صلاحية للوصول' });
    }
    next();
  };
};
