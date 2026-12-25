"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateFollowUp = exports.createFollowUp = exports.addLeadActivity = exports.assignLead = exports.updateLead = exports.createLead = exports.getLeadById = exports.getLeads = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const leadEngine_1 = require("../services/leadEngine");
const getLeads = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        const userRole = req.user?.role;
        const clientId = req.user?.clientId;
        const { search, status, quality, source, campaignId, assignedUserId, clientFilterId, page = '1', limit = '50', } = req.query;
        const pageNum = parseInt(page, 10) || 1;
        const limitNum = parseInt(limit, 10) || 50;
        const skip = (pageNum - 1) * limitNum;
        const where = {};
        if (agencyId) {
            where.agencyId = agencyId;
        }
        if (userRole === 'CLIENT' && clientId) {
            where.clientId = clientId;
        }
        else if (clientFilterId) {
            where.clientId = clientFilterId;
        }
        // Role-specific filter: Sales rep can see all or just their assigned leads depending on query
        if (userRole === 'SALES_EXEC' && !assignedUserId) {
            // Allow sales reps to view all leads or filter by theirs
        }
        if (assignedUserId) {
            where.assignedUserId = assignedUserId;
        }
        if (status && status !== 'ALL') {
            where.status = status;
        }
        if (quality && quality !== 'ALL') {
            where.quality = quality;
        }
        if (source && source !== 'ALL') {
            where.source = source;
        }
        if (campaignId && campaignId !== 'ALL') {
            where.campaignId = campaignId;
        }
        if (search) {
            const q = search.trim();
            where.OR = [
                { firstName: { contains: q, mode: 'insensitive' } },
                { lastName: { contains: q, mode: 'insensitive' } },
                { email: { contains: q, mode: 'insensitive' } },
                { phone: { contains: q, mode: 'insensitive' } },
                { company: { contains: q, mode: 'insensitive' } },
            ];
        }
        const [leads, total] = await Promise.all([
            prisma_1.default.lead.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: { createdAt: 'desc' },
                include: {
                    client: { select: { id: true, name: true } },
                    campaign: { select: { id: true, name: true, platform: true } },
                    assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
                    followUps: {
                        where: { status: 'PENDING' },
                        orderBy: { scheduledAt: 'asc' },
                        take: 1,
                    },
                    _count: { select: { activities: true, followUps: true } },
                },
            }),
            prisma_1.default.lead.count({ where }),
        ]);
        return res.json({
            leads,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum),
            },
        });
    }
    catch (error) {
        console.error('getLeads error:', error);
        return res.status(500).json({ error: 'Failed to fetch leads' });
    }
};
exports.getLeads = getLeads;
const getLeadById = async (req, res) => {
    try {
        const { id } = req.params;
        const agencyId = req.agencyId;
        const userRole = req.user?.role;
        const clientId = req.user?.clientId;
        const lead = await prisma_1.default.lead.findUnique({
            where: { id },
            include: {
                client: true,
                campaign: true,
                assignedTo: {
                    select: { id: true, firstName: true, lastName: true, email: true, phone: true },
                },
                activities: {
                    orderBy: { createdAt: 'desc' },
                },
                followUps: {
                    orderBy: { scheduledAt: 'asc' },
                    include: {
                        assignedTo: { select: { firstName: true, lastName: true } },
                    },
                },
            },
        });
        if (!lead) {
            return res.status(404).json({ error: 'Lead not found' });
        }
        if (agencyId && lead.agencyId !== agencyId && userRole !== 'SUPER_ADMIN') {
            return res.status(403).json({ error: 'Unauthorized to view this lead' });
        }
        if (userRole === 'CLIENT' && clientId && lead.clientId !== clientId) {
            return res.status(403).json({ error: 'Unauthorized to view this lead' });
        }
        return res.json({ lead });
    }
    catch (error) {
        console.error('getLeadById error:', error);
        return res.status(500).json({ error: 'Failed to retrieve lead details' });
    }
};
exports.getLeadById = getLeadById;
const createLead = async (req, res) => {
    try {
        const agencyId = req.agencyId || req.body.agencyId;
        if (!agencyId) {
            return res.status(400).json({ error: 'Agency context is required' });
        }
        const { clientId, campaignId, firstName, lastName, email, phone, company, source, quality, status, dealValue, assignedUserId, utmSource, utmMedium, utmCampaign, } = req.body;
        if (!clientId || !firstName || !email) {
            return res.status(400).json({ error: 'Client, First Name, and Email are required.' });
        }
        const lead = await leadEngine_1.LeadEngine.processNewLead({
            agencyId,
            clientId,
            campaignId,
            firstName,
            lastName,
            email,
            phone,
            company,
            source: source || 'MANUAL',
            quality: quality || 'WARM',
            status: status || 'NEW',
            dealValue: dealValue ? parseFloat(dealValue) : 0,
            assignedUserId,
            utmSource,
            utmMedium,
            utmCampaign,
        }, req.user?.id);
        return res.status(201).json({ lead });
    }
    catch (error) {
        console.error('createLead error:', error);
        return res.status(500).json({ error: 'Failed to create lead' });
    }
};
exports.createLead = createLead;
const updateLead = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, quality, dealValue, lostReason, phone, company, notes } = req.body;
        const existing = await prisma_1.default.lead.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({ error: 'Lead not found' });
        }
        const data = {};
        if (status && status !== existing.status) {
            data.status = status;
            // Log status transition activity
            await prisma_1.default.leadActivity.create({
                data: {
                    agencyId: existing.agencyId,
                    leadId: id,
                    userId: req.user?.id,
                    type: 'STATUS_CHANGE',
                    title: `Status changed to ${status}`,
                    description: `Pipeline stage moved from ${existing.status} -> ${status}${lostReason ? `. Reason: ${lostReason}` : ''}`,
                },
            });
        }
        if (quality)
            data.quality = quality;
        if (dealValue !== undefined)
            data.dealValue = parseFloat(dealValue);
        if (lostReason !== undefined)
            data.lostReason = lostReason;
        if (phone)
            data.phone = phone;
        if (company)
            data.company = company;
        const updated = await prisma_1.default.lead.update({
            where: { id },
            data,
            include: {
                client: true,
                campaign: true,
                assignedTo: true,
            },
        });
        if (notes) {
            await prisma_1.default.leadActivity.create({
                data: {
                    agencyId: existing.agencyId,
                    leadId: id,
                    userId: req.user?.id,
                    type: 'NOTE',
                    title: 'Note added',
                    description: notes,
                },
            });
        }
        return res.json({ lead: updated });
    }
    catch (error) {
        console.error('updateLead error:', error);
        return res.status(500).json({ error: 'Failed to update lead' });
    }
};
exports.updateLead = updateLead;
const assignLead = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;
        const targetUser = await prisma_1.default.user.findUnique({ where: { id: userId } });
        if (!targetUser) {
            return res.status(404).json({ error: 'Sales representative not found' });
        }
        const updated = await prisma_1.default.lead.update({
            where: { id },
            data: { assignedUserId: userId },
            include: { assignedTo: true },
        });
        await prisma_1.default.leadActivity.create({
            data: {
                agencyId: updated.agencyId,
                leadId: id,
                userId: req.user?.id,
                type: 'ASSIGNMENT',
                title: `Re-assigned to ${targetUser.firstName} ${targetUser.lastName}`,
                description: `Manual lead assignment by ${req.user?.firstName} ${req.user?.lastName}`,
            },
        });
        return res.json({ lead: updated });
    }
    catch (error) {
        console.error('assignLead error:', error);
        return res.status(500).json({ error: 'Failed to assign lead' });
    }
};
exports.assignLead = assignLead;
const addLeadActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const { type = 'NOTE', title, description } = req.body;
        const lead = await prisma_1.default.lead.findUnique({ where: { id } });
        if (!lead) {
            return res.status(404).json({ error: 'Lead not found' });
        }
        const activity = await prisma_1.default.leadActivity.create({
            data: {
                agencyId: lead.agencyId,
                leadId: id,
                userId: req.user?.id,
                type,
                title: title || `${type} Logged`,
                description,
            },
        });
        return res.status(201).json({ activity });
    }
    catch (error) {
        console.error('addLeadActivity error:', error);
        return res.status(500).json({ error: 'Failed to record activity' });
    }
};
exports.addLeadActivity = addLeadActivity;
const createFollowUp = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, type = 'CALL', scheduledAt, assignedUserId } = req.body;
        const lead = await prisma_1.default.lead.findUnique({ where: { id } });
        if (!lead) {
            return res.status(404).json({ error: 'Lead not found' });
        }
        const followUp = await prisma_1.default.followUp.create({
            data: {
                agencyId: lead.agencyId,
                leadId: id,
                assignedUserId: assignedUserId || req.user?.id || lead.assignedUserId || '',
                title: title || 'Scheduled Follow-up',
                description,
                type,
                scheduledAt: new Date(scheduledAt),
                status: 'PENDING',
            },
            include: {
                assignedTo: { select: { firstName: true, lastName: true } },
            },
        });
        await prisma_1.default.leadActivity.create({
            data: {
                agencyId: lead.agencyId,
                leadId: id,
                userId: req.user?.id,
                type: 'SYSTEM_AUTOMATION',
                title: `Follow-up Scheduled: ${type}`,
                description: `${title} set for ${new Date(scheduledAt).toLocaleString()}`,
            },
        });
        return res.status(201).json({ followUp });
    }
    catch (error) {
        console.error('createFollowUp error:', error);
        return res.status(500).json({ error: 'Failed to create follow-up' });
    }
};
exports.createFollowUp = createFollowUp;
const updateFollowUp = async (req, res) => {
    try {
        const { followUpId } = req.params;
        const { status, note } = req.body;
        const followUp = await prisma_1.default.followUp.findUnique({
            where: { id: followUpId },
            include: { lead: true },
        });
        if (!followUp) {
            return res.status(404).json({ error: 'Follow-up not found' });
        }
        const updated = await prisma_1.default.followUp.update({
            where: { id: followUpId },
            data: {
                status,
                completedAt: status === 'COMPLETED' ? new Date() : undefined,
            },
        });
        await prisma_1.default.leadActivity.create({
            data: {
                agencyId: followUp.agencyId,
                leadId: followUp.leadId,
                userId: req.user?.id,
                type: 'NOTE',
                title: `Follow-up marked as ${status}`,
                description: note || `Follow-up "${followUp.title}" was completed by ${req.user?.firstName}`,
            },
        });
        return res.json({ followUp: updated });
    }
    catch (error) {
        console.error('updateFollowUp error:', error);
        return res.status(500).json({ error: 'Failed to update follow-up' });
    }
};
exports.updateFollowUp = updateFollowUp;
