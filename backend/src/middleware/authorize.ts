import type { Request, Response, NextFunction } from 'express';
import { pool } from '../db/database.js';
import { UserRole } from '../enums/user_role.js';

export async function authorizeAdmin(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    // Ensure `authenticate` already attached a valid `req.userId`
    if (!req.userId) {
        return res.status(401).json({ error: 'Please log in' });
    }

    try {
        // Fetch the current user's role from the database
        const result = await pool.query(
            'SELECT role FROM users WHERE id = $1',
            [req.userId],
        );

        const user = result.rows[0];

        // Deny access if user does not exist or is not an admin
        if (!user || user.role !== UserRole.admin) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // User is an admin; proceed to the route handler
        next();
    } catch (error) {
        next(error);
    }
}


export async function authorizeUserAccess(
    req: Request,
    res: Response,
    next: NextFunction,
) {

    if (!req.userId) {
        return res.status(401).json({ error: 'Please log in' });
    }

    try {

        const result = await pool.query(
            'SELECT role FROM users WHERE id = $1',
            [req.userId],
        );

        const user = result.rows[0];

        // If no matching user row exists, treat session as invalid
        if (!user) {
            return res.status(401).json({ error: 'Please log in' });
        }

        // Parse target user ID from route params and check admin/owner permissions
        const targetUserId = Number(req.params.id);
        const isAdmin = user.role === UserRole.admin;
        const isOwner = Number.isSafeInteger(targetUserId) && targetUserId === req.userId;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Authorized; proceed to the route handler
        next();
    } catch (error) {
        next(error);
    }
}