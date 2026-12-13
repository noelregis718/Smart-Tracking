import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ensureOnboardingColumn } from '../lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';

export interface AuthRequest extends Request {
  userId?: string;
  auth?: {
    userId: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    let decoded: { userId: string };
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    } catch (error) {
      console.warn('JWT verification failed:', (error as Error).message);
      return res.status(401).json({ error: 'Unauthorized: Please login with Google' });
    }

    try {
      await ensureOnboardingColumn();
      req.userId = decoded.userId;
      return next();
    } catch (error) {
      console.error('Database schema check failed:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(401).json({ error: 'Unauthorized: Please login with Google' });
};
