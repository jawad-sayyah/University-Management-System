import { Router } from 'express';
import { pool } from '../db/database.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeAdmin, authorizeUserAccess } from '../middleware/authorize.js';
import { rateLimit } from 'express-rate-limit';

const router = Router();

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' },
});

router.get('/user/:id', authenticate, authorizeUserAccess, async (req, res) => {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ error: 'Invalid user ID.' });
    }

    try {
        const result = await pool.query(
            'SELECT user_id, email, role FROM "User" WHERE user_id = $1',
            [userId],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found.' });
        }

        res.json({ user: result.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch user.' });
    }
});

router.get('/users', authenticate, authorizeAdmin, async (_, res) => {
    try {
        const result = await pool.query(
            'SELECT user_id, email, role FROM "User" ORDER BY user_id ASC',
        );

        res.json({ users: result.rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch users.' });
    }
});

router.get('/rate-limit', limiter, async (_req, res) => {
    res.status(200).json({ message: 'Working' });
});

export default router;