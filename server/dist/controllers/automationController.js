"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFollowUps = exports.deleteRule = exports.toggleRule = exports.createRule = exports.getRules = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const getRules = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        if (!agencyId) {
            return res.status(400).json({ error: 'Agency context required' });
        }
        const rules = await prisma_1.default.automationRule.findMany({
            where: { agencyId },
            orderBy: { createdAt: 'desc' },
        });
        return res.json({ rules });
    }
    catch (error) {
        console.error('getRules error:', error);
        return res.status(500).json({ error: 'Failed to fetch automation rules' });
    }
};
exports.getRules = getRules;
const createRule = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        if (!agencyId) {
            return res.status(400).json({ error: 'Agency context required' });
        }
        const { name, description, triggerType = 'LEAD_CREATED', conditions, actions } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Rule name is required' });
        }
        const rule = await prisma_1.default.automationRule.create({
            data: {
                agencyId,
                name,
                description,
                triggerType,
                conditions: conditions || { source: 'ALL', quality: 'ALL' },
                actions: actions || { sendWhatsApp: true, createFollowUp: true, followUpMinutes: 15 },
                isActive: true,
            },
        });
        return res.status(201).json({ rule });
    }
    catch (error) {
        console.error('createRule error:', error);
        return res.status(500).json({ error: 'Failed to create automation rule' });
    }
};
exports.createRule = createRule;
const toggleRule = async (req, res) => {
    try {
        const { id } = req.params;
        const existing = await prisma_1.default.automationRule.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({ error: 'Rule not found' });
        }
        const updated = await prisma_1.default.automationRule.update({
            where: { id },
            data: { isActive: !existing.isActive },
        });
        return res.json({ rule: updated });
    }
    catch (error) {
        console.error('toggleRule error:', error);
        return res.status(500).json({ error: 'Failed to toggle rule' });
    }
};
exports.toggleRule = toggleRule;
const deleteRule = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma_1.default.automationRule.delete({ where: { id } });
        return res.json({ success: true, message: 'Rule deleted successfully' });
    }
    catch (error) {
        console.error('deleteRule error:', error);
        return res.status(500).json({ error: 'Failed to delete rule' });
    }
};
exports.deleteRule = deleteRule;
const getFollowUps = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        const userRole = req.user?.role;
        const userId = req.user?.id;
        const { status, type } = req.query;
        const where = {};
        if (agencyId) {
            where.agencyId = agencyId;
        }
        if (userRole === 'SALES_EXEC') {
            where.assignedUserId = userId;
        }
        if (status && status !== 'ALL') {
            where.status = status;
        }
        if (type && type !== 'ALL') {
            where.type = type;
        }
        // Auto-update pending followups that passed their scheduled time as MISSED
        const now = new Date();
        await prisma_1.default.followUp.updateMany({
            where: {
                ...(agencyId ? { agencyId } : {}),
                status: 'PENDING',
                scheduledAt: { lt: now },
            },
            data: {
                status: 'MISSED',
            },
        });
        const followUps = await prisma_1.default.followUp.findMany({
            where,
            orderBy: { scheduledAt: 'asc' },
            include: {
                lead: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                        source: true,
                        client: { select: { name: true } },
                    },
                },
                assignedTo: {
                    select: { id: true, firstName: true, lastName: true },
                },
            },
        });
        // Count missed alerts
        const missedCount = followUps.filter((f) => f.status === 'MISSED').length;
        return res.json({ followUps, missedAlertsCount: missedCount });
    }
    catch (error) {
        console.error('getFollowUps error:', error);
        return res.status(500).json({ error: 'Failed to fetch follow-ups' });
    }
};
exports.getFollowUps = getFollowUps;
