import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

declare global {
    namespace Express {
        interface Request {
            userId?: number;
        }
    }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
    const token: unknown = req.cookies?.session;

    if (typeof token !== 'string' || !token) {
        res.status(401).json({ error: 'Please log in' });
        return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        res.status(500).json({ error: 'Server authentication is not configured' });
        return;
    }

    try {
        const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });

        if (typeof payload === 'string' || typeof payload !== 'object' || payload === null) {
            res.status(401).json({ error: 'Please log in' });
            return;
        }

        const userId = Number(payload.userId);
        if (!Number.isSafeInteger(userId) || userId < 1) {
            res.status(401).json({ error: 'Please log in' });
            return;
        }

        req.userId = userId;
        next();
    } catch {
        res.status(401).json({ error: 'Please log in' });
    }
}