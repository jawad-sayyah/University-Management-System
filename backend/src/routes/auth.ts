import { Router } from 'express';
import { RegisterRequest } from '../dto/register_request.js';
import { LoginRequest } from '../dto/login_request.js';
import argon2 from 'argon2';
import { pool } from '../db/database.js';
import jwt from 'jsonwebtoken';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

const isProduction = process.env.NODE_ENV === 'production';

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax' as const,
    maxAge: 15 * 60 * 1000,
};

router.post('/register', async (req, res) => {
    try {
        const registerRequest = RegisterRequest.from(req.body);
        const passwordHash = await argon2.hash(registerRequest.password);

        await pool.query(
            'INSERT INTO "User" (email, password, role) VALUES ($1, $2, $3)',
            [registerRequest.email, passwordHash, registerRequest.role],
        );

        res.status(201).json({ message: 'Account created.' });
    } catch (error: any) {
        if (error?.code === '23505') {
            return res.status(409).json({ error: 'Email already in use.' });
        }
        if (error?.name === 'ZodError' || error?.status === 400) {
            return res.status(400).json({ error: error.message || 'Invalid registration data.' });
        }

        console.error(error);
        res.status(500).json({ error: 'Could not register.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const loginRequest = LoginRequest.from(req.body);

        const result = await pool.query(
            'SELECT user_id, email, password, role FROM "User" WHERE email = $1',
            [loginRequest.email],
        );

        const user = result.rows[0];
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const match = await argon2.verify(user.password, loginRequest.password);
        if (!match) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET is not configured.');
        }

        const token = jwt.sign({ userId: user.user_id }, secret, {
            expiresIn: '15m',
            algorithm: 'HS256',
        });

        res.cookie('session', token, cookieOptions);
        res.json({
            user: {
                id: user.user_id,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error: any) {
        if (error?.name === 'ZodError' || error?.status === 400) {
            return res.status(400).json({ error: error.message || 'Invalid login data.' });
        }

        console.error(error);
        res.status(500).json({ error: 'Could not log in.' });
    }
});

router.get('/me', authenticate, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT user_id, email, role FROM "User" WHERE user_id = $1',
            [req.userId!],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found.' });
        }

        res.json({ user: result.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch current user.' });
    }
});

router.post('/logout', authenticate, async (req, res) => {
    try {
        res.clearCookie('session', {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'lax',
        });
        res.json({ message: 'Logged out.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to log out.' });
    }
});

export default router;