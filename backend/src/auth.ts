import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { JWT_SECRET } from './config.js';
import { JwtUser, Role } from './types.js';

export function signToken(user: JwtUser) {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '2h' });
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'Missing Authorization header' });
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ error: 'Invalid Authorization format' });
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtUser & jwt.JwtPayload;
    (req as any).user = { id: payload.id, role: payload.role } as JwtUser;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers['authorization'];
  if (!header) return next();
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtUser & jwt.JwtPayload;
    (req as any).user = { id: payload.id, role: payload.role } as JwtUser;
  } catch { /* ignore */ }
  next();
}

export const AllowedRoles: Role[] = ['Admin', 'Manager', 'Viewer'];
