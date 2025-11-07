import { Router } from 'express';
import { AllowedRoles, signToken } from '../auth.js';
export function authRouter() {
    const router = Router();
    // demo login: accepts { userId, role }
    router.post('/login', (req, res) => {
        const { userId, role } = req.body || {};
        if (!userId || !role)
            return res.status(400).json({ error: 'userId and role required' });
        if (!AllowedRoles.includes(role))
            return res.status(400).json({ error: 'Invalid role' });
        const token = signToken({ id: userId, role });
        res.json({ token });
    });
    return router;
}
