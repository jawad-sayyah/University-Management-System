import { Router } from 'express';
import { RegisterRequest } from '../dto/register_request.js';
import { LoginRequest } from '../dto/login_request.js';
import argon2 from 'argon2';
import { pool } from "../db/database.js";
import jwt from 'jsonwebtoken';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.post('/register', async (req, res) => {
    const registerRequest = RegisterRequest.from(req.body);
    try {
        // hash password!
        const passwordHash = await argon2.hash(registerRequest.password);
        // insert a record
        await pool.query(
            'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)',
            [registerRequest.name, registerRequest.email, passwordHash],
        );
        res.status(200).json({ message: 'Account created.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Could not register.' });
    }
});

router.post('/login', async (req, res) => {
    const loginRequest = LoginRequest.from(req.body);
    const result = await pool.query(
        'SELECT id, name, email, password_hash FROM users WHERE email = $1',
        [loginRequest.email],
    );

    const user = result.rows[0];
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const match = await argon2.verify(user.password_hash, loginRequest.password);
    if (!match) {
        return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const secret = process.env.JWT_SECRET!;
    const token = jwt.sign({ userId: user.id }, secret, {
        expiresIn: '15m',
        algorithm: 'HS256'
    });

    res.cookie('session', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000,
    });
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

router.get('/me', authenticate, async (req, res) => {
    const result = await pool.query(
        'SELECT id, name, email FROM users WHERE id = $1',
        [req.userId!],
    );

    res.json({ user: result.rows[0] });
});

router.post('/logout', authenticate, async (req, res) => {
    res.clearCookie('session');
    res.json({ message: 'Logged out.' });
});


export default router;