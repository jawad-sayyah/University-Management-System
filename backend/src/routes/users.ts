import { Router } from 'express';
import { pool } from "../db/database.js";
import { authenticate } from '../middleware/authenticate.js';
import { authorizeAdmin, authorizeUserAccess } from '../middleware/authorize.js';
import { rateLimit } from 'express-rate-limit';

const router = Router();

router.get('/user/:id', authenticate, authorizeUserAccess, async (req, res) => {
    const result = await pool.query(
        'SELECT id, name, email FROM users WHERE id = $1',
        [req.params.id],
    );

    res.json({ user: result.rows[0] });
});

router.get('/users', authenticate, authorizeAdmin, async (_, res) => {
    const result = await pool.query(
        'SELECT id, name, email FROM users',
    );

    res.json({ users: result.rows });
});


const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5,
    message: 'Too many login attempts. Try again later.',
});

router.get('/rate-limit', limiter, async (req, res) => {
    res.status(200).json({ message: 'Working' });
});

export default router;