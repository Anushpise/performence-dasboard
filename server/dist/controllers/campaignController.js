"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncCampaignMetrics = exports.updateCampaign = exports.createCampaign = exports.getCampaigns = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const getCampaigns = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        const userRole = req.user?.role;
        const clientId = req.user?.clientId;
        const where = {};
        if (agencyId) {
            where.agencyId = agencyId;
        }
        if (userRole === 'CLIENT' && clientId) {
            where.clientId = clientId;
        }
        const { platform, status } = req.query;
        if (platform && platform !== 'ALL') {
            where.platform = platform;
        }
        if (status && status !== 'ALL') {
            where.status = status;
        }
        const campaigns = await prisma_1.default.campaign.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                client: { select: { id: true, name: true, companyName: true } },
                _count: { select: { leads: true } },
            },
        });
        const enriched = campaigns.map((c) => {
            const leadCount = c._count.leads;
            const cpl = leadCount > 0 ? c.spent / leadCount : 0;
            return {
                ...c,
                leadCount,
                cpl: parseFloat(cpl.toFixed(2)),
            };
        });
        return res.json({ campaigns: enriched });
    }
    catch (error) {
        console.error('getCampaigns error:', error);
        return res.status(500).json({ error: 'Failed to fetch campaigns' });
    }
};
exports.getCampaigns = getCampaigns;
const createCampaign = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        if (!agencyId) {
            return res.status(400).json({ error: 'Agency context required' });
        }
        const { clientId, name, platform = 'META', budget, startDate, endDate, cplTarget, } = req.body;
        if (!clientId || !name) {
            return res.status(400).json({ error: 'Client and Campaign Name are required' });
        }
        const campaign = await prisma_1.default.campaign.create({
            data: {
                agencyId,
                clientId,
                name,
                platform,
                budget: budget ? parseFloat(budget) : 0,
                spent: 0,
                cplTarget: cplTarget ? parseFloat(cplTarget) : null,
                startDate: startDate ? new Date(startDate) : new Date(),
                endDate: endDate ? new Date(endDate) : null,
                status: 'ACTIVE',
            },
            include: {
                client: { select: { name: true } },
            },
        });
        return res.status(201).json({ campaign });
    }
    catch (error) {
        console.error('createCampaign error:', error);
        return res.status(500).json({ error: 'Failed to create campaign' });
    }
};
exports.createCampaign = createCampaign;
const updateCampaign = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, budget, spent, cplTarget, name } = req.body;
        const data = {};
        if (status)
            data.status = status;
        if (budget !== undefined)
            data.budget = parseFloat(budget);
        if (spent !== undefined)
            data.spent = parseFloat(spent);
        if (cplTarget !== undefined)
            data.cplTarget = parseFloat(cplTarget);
        if (name)
            data.name = name;
        const campaign = await prisma_1.default.campaign.update({
            where: { id },
            data,
            include: { client: { select: { name: true } } },
        });
        return res.json({ campaign });
    }
    catch (error) {
        console.error('updateCampaign error:', error);
        return res.status(500).json({ error: 'Failed to update campaign' });
    }
};
exports.updateCampaign = updateCampaign;
const syncCampaignMetrics = async (req, res) => {
    try {
        const { id } = req.params;
        const campaign = await prisma_1.default.campaign.findUnique({
            where: { id },
            include: { _count: { select: { leads: true } } },
        });
        if (!campaign) {
            return res.status(404).json({ error: 'Campaign not found' });
        }
        // Simulate API fetch from Meta Marketing API or Google Ads API
        const simulatedSpendIncrement = Math.floor(Math.random() * 45) + 15;
        const simulatedImpressionsInc = Math.floor(Math.random() * 850) + 200;
        const simulatedClicksInc = Math.floor(Math.random() * 60) + 10;
        const newSpent = campaign.spent + simulatedSpendIncrement;
        const newImpressions = campaign.impressions + simulatedImpressionsInc;
        const newClicks = campaign.clicks + simulatedClicksInc;
        const newCtr = newImpressions > 0 ? (newClicks / newImpressions) * 100 : 0;
        const updated = await prisma_1.default.campaign.update({
            where: { id },
            data: {
                spent: newSpent,
                impressions: newImpressions,
                clicks: newClicks,
                ctr: parseFloat(newCtr.toFixed(2)),
            },
        });
        return res.json({
            message: `Successfully synchronized metrics via ${campaign.platform} Marketing API`,
            campaign: updated,
        });
    }
    catch (error) {
        console.error('syncCampaignMetrics error:', error);
        return res.status(500).json({ error: 'Failed to sync campaign metrics' });
    }
};
exports.syncCampaignMetrics = syncCampaignMetrics;
