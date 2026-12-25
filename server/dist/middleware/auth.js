"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireTenant = exports.requireRole = exports.authenticate = void 0;
const jwt_1 = require("../utils/jwt");
const prisma_1 = __importDefault(require("../config/prisma"));
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Authentication required. No token provided.' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = (0, jwt_1.verifyToken)(token);
        const user = await prisma_1.default.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                email: true,
                role: true,
                agencyId: true,
                clientId: true,
                firstName: true,
                lastName: true,
                isActive: true,
            },
        });
        if (!user || !user.isActive) {
            return res.status(401).json({ error: 'User is inactive or no longer exists.' });
        }
        req.user = user;
        // For agency-level users, ensure req.agencyId is set
        if (user.agencyId) {
            req.agencyId = user.agencyId;
        }
        else if (req.headers['x-tenant-agency-id'] && user.role === 'SUPER_ADMIN') {
            // Super admin can impersonate or switch between agency workspaces
            req.agencyId = req.headers['x-tenant-agency-id'];
        }
        next();
    }
    catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token.' });
    }
};
exports.authenticate = authenticate;
const requireRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required' });
        }
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: `Forbidden: Access restricted. Requires one of [${allowedRoles.join(', ')}]`,
            });
        }
        next();
    };
};
exports.requireRole = requireRole;
const requireTenant = (req, res, next) => {
    if (!req.agencyId && req.user?.role !== 'SUPER_ADMIN') {
        return res.status(400).json({ error: 'Missing agency tenant context.' });
    }
    next();
};
exports.requireTenant = requireTenant;
