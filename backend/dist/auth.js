import jwt from 'jsonwebtoken';
import { JWT_SECRET } from './config.js';
export function signToken(user) {
    return jwt.sign(user, JWT_SECRET, { expiresIn: '2h' });
}
export function authMiddleware(req, res, next) {
    const header = req.headers['authorization'];
    if (!header)
        return res.status(401).json({ error: 'Missing Authorization header' });
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token)
        return res.status(401).json({ error: 'Invalid Authorization format' });
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = { id: payload.id, role: payload.role };
        next();
    }
    catch (e) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
export function optionalAuth(req, _res, next) {
    const header = req.headers['authorization'];
    if (!header)
        return next();
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token)
        return next();
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = { id: payload.id, role: payload.role };
    }
    catch { /* ignore */ }
    next();
}
export const AllowedRoles = ['Admin', 'Manager', 'Viewer'];
