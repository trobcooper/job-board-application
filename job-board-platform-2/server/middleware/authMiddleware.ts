import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Users, IUser } from '../models/db';

// Extend Express Request type
export interface AuthenticatedRequest extends Request {
  user?: Omit<IUser, 'password'>;
}

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_to_prevent_crash_for_development';

export const protect = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<any> => {
  let token: string | undefined;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    const user = Users.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'The user belonging to this token no longer exists' });
    }

    // Assign to req without password
    const { password, ...userWithoutPassword } = user;
    req.user = userWithoutPassword;
    next();
  } catch (error) {
    console.error('JWT Auth Error:', error);
    return res.status(401).json({ message: 'Not authorized, token is invalid or expired' });
  }
};

export const restrictTo = (...roles: Array<'job_seeker' | 'recruiter' | 'admin'>) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): any => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You do not have permission to perform this action'
      });
    }

    next();
  };
};
