import { Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { prisma, ensureOnboardingColumn } from '../lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

/** Resolve whether a user has already finished onboarding (protecting existing accounts with prior data). */
const resolveOnboardingCompleted = async (user: { id: string; onboardingCompleted?: boolean }) => {
    if (user.onboardingCompleted) return true;

    const existingRecords = await Promise.all([
        prisma.account.findFirst({ where: { userId: user.id }, select: { id: true } }),
        prisma.expense.findFirst({ where: { userId: user.id }, select: { id: true } }),
        prisma.goal.findFirst({ where: { userId: user.id }, select: { id: true } }),
        prisma.income.findFirst({ where: { userId: user.id }, select: { id: true } }),
        prisma.budget.findFirst({ where: { userId: user.id }, select: { id: true } }),
    ]);

    if (existingRecords.some(Boolean)) {
        await prisma.user.update({
            where: { id: user.id },
            data: { onboardingCompleted: true },
        });
        return true;
    }

    return false;
};

const serializeUser = (
    user: { id: string; email: string; name: string | null; picture?: string | null },
    onboardingCompleted: boolean
) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    picture: user.picture ?? null,
    onboardingCompleted,
});

export const googleLogin = async (req: Request, res: Response) => {
    const { credential, code, redirectUri } = req.body || {};

    // Initialize client inside the handler for Serverless reliability
    const client = new OAuth2Client(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET
    );

    if (!credential && !code) {
        return res.status(400).json({ error: 'Google credential or code is required' });
    }

    try {
        await ensureOnboardingColumn();
        let idToken = credential;

        // If code is provided, exchange it for tokens
        if (code) {
            try {
                const { tokens } = await client.getToken({
                    code,
                    redirect_uri: redirectUri || 'postmessage'
                });
                idToken = tokens.id_token as string;
            } catch (exchangeError: any) {
                console.error('Google Exchange Error:', exchangeError.response?.data || exchangeError.message);
                return res.status(401).json({ 
                    error: 'Google exchange failed', 
                    details: exchangeError.response?.data?.error_description || exchangeError.message 
                });
            }
        }

        if (!idToken) {
            return res.status(400).json({ error: 'Failed to retrieve Google ID token' });
        }

        // 1. Verify Google ID Token
        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
            return res.status(400).json({ error: 'Invalid Google token payload' });
        }

        const { email, name, picture, sub: googleId } = payload;

        // 2. Upsert User in DB
        let user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            user = await prisma.user.create({
                data: {
                    email,
                    name: name || '',
                    // @ts-ignore
                    picture: picture || null
                }
            });
        } else {
            user = await prisma.user.update({
                where: { id: user.id },
                data: {
                    name: name || user.name,
                    // @ts-ignore
                    picture: picture || user.picture
                }
            });
        }

        // 3. Generate Local JWT
        const onboardingCompleted = await resolveOnboardingCompleted(user);
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: serializeUser(user, onboardingCompleted)
        });
    } catch (error: any) {
        console.error('Core Auth Error:', error.message);
        res.status(401).json({ 
            error: 'Authentication failed',
            details: error.message 
        });
    }
};

export const register = async (req: Request, res: Response) => {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
        return res.status(400).json({ error: 'Email, password and name are required' });
    }

    try {
        await ensureOnboardingColumn();
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already in use' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                onboardingCompleted: false
            }
        });

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            token,
            user: serializeUser(user, user.onboardingCompleted)
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        await ensureOnboardingColumn();
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.password) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const onboardingCompleted = await resolveOnboardingCompleted(user);
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: serializeUser(user, onboardingCompleted)
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getCurrentUser = async (req: any, res: Response) => {
    try {
        await ensureOnboardingColumn();
        const user = await prisma.user.findUnique({
            where: { id: req.userId }
        });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        const onboardingCompleted = await resolveOnboardingCompleted(user);
        res.json(serializeUser(user, onboardingCompleted));
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
