"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDemoAccounts = exports.getCurrentUser = exports.registerAgency = exports.login = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const jwt_1 = require("../utils/jwt");
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }
        const user = await prisma_1.default.user.findUnique({
            where: { email: email.toLowerCase() },
            include: {
                agency: true,
                client: true,
            },
        });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or credentials' });
        }
        const isMatch = await (0, jwt_1.comparePassword)(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or credentials' });
        }
        if (!user.isActive) {
            return res.status(403).json({ error: 'Account has been deactivated. Contact agency owner.' });
        }
        // Update last login
        await prisma_1.default.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });
        const token = (0, jwt_1.signToken)({
            userId: user.id,
            email: user.email,
            role: user.role,
            agencyId: user.agencyId,
            clientId: user.clientId,
        });
        return res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                phone: user.phone,
                avatarUrl: user.avatarUrl,
                agencyId: user.agencyId,
                clientId: user.clientId,
                agency: user.agency,
                client: user.client,
            },
        });
    }
    catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Internal server error during login' });
    }
};
exports.login = login;
const registerAgency = async (req, res) => {
    try {
        const { agencyName, agencySlug, firstName, lastName, email, password } = req.body;
        if (!agencyName || !email || !password || !firstName) {
            return res.status(400).json({ error: 'Missing required agency registration fields' });
        }
        const slug = agencySlug || agencyName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const existingUser = await prisma_1.default.user.findUnique({ where: { email: email.toLowerCase() } });
        if (existingUser) {
            return res.status(400).json({ error: 'An account with this email already exists' });
        }
        const existingAgency = await prisma_1.default.agency.findUnique({ where: { slug } });
        if (existingAgency) {
            return res.status(400).json({ error: 'An agency with this slug/name already exists' });
        }
        const hashedPassword = await (0, jwt_1.hashPassword)(password);
        // Create Agency and Owner User in a transaction
        const result = await prisma_1.default.$transaction(async (tx) => {
            const agency = await tx.agency.create({
                data: {
                    name: agencyName,
                    slug,
                    primaryColor: '#2563EB',
                    secondaryColor: '#0F172A',
                },
            });
            const user = await tx.user.create({
                data: {
                    agencyId: agency.id,
                    firstName,
                    lastName: lastName || '',
                    email: email.toLowerCase(),
                    passwordHash: hashedPassword,
                    role: 'AGENCY_OWNER',
                },
            });
            // Create default automation rule
            await tx.automationRule.create({
                data: {
                    agencyId: agency.id,
                    name: 'Instant WhatsApp & Follow-up for Meta Inbound',
                    triggerType: 'LEAD_CREATED',
                    conditions: { source: 'META_ADS', quality: 'ALL' },
                    actions: {
                        sendWhatsApp: true,
                        createFollowUp: true,
                        followUpMinutes: 15,
                        followUpTitle: 'Priority Call to Meta Lead',
                    },
                },
            });
            return { agency, user };
        });
        const token = (0, jwt_1.signToken)({
            userId: result.user.id,
            email: result.user.email,
            role: result.user.role,
            agencyId: result.agency.id,
        });
        return res.status(201).json({
            token,
            user: {
                id: result.user.id,
                email: result.user.email,
                firstName: result.user.firstName,
                lastName: result.user.lastName,
                role: result.user.role,
                agencyId: result.agency.id,
                agency: result.agency,
            },
        });
    }
    catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({ error: 'Failed to register agency' });
    }
};
exports.registerAgency = registerAgency;
const getCurrentUser = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const user = await prisma_1.default.user.findUnique({
            where: { id: req.user.id },
            include: {
                agency: true,
                client: true,
            },
        });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        return res.json({
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                phone: user.phone,
                avatarUrl: user.avatarUrl,
                agencyId: user.agencyId,
                clientId: user.clientId,
                agency: user.agency,
                client: user.client,
            },
        });
    }
    catch (error) {
        console.error('getCurrentUser error:', error);
        return res.status(500).json({ error: 'Failed to get current user' });
    }
};
exports.getCurrentUser = getCurrentUser;
const getDemoAccounts = async (_req, res) => {
    try {
        const demoUsers = await prisma_1.default.user.findMany({
            take: 6,
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                agency: { select: { name: true, slug: true } },
                client: { select: { name: true } },
            },
            orderBy: { createdAt: 'asc' },
        });
        return res.json({ accounts: demoUsers });
    }
    catch (error) {
        return res.status(500).json({ error: 'Failed to list demo accounts' });
    }
};
exports.getDemoAccounts = getDemoAccounts;
