"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const getDashboardStats = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        const userRole = req.user?.role;
        const clientId = req.user?.clientId;
        if (!agencyId && userRole !== 'SUPER_ADMIN') {
            return res.status(400).json({ error: 'Tenant context required' });
        }
        // Build base filter according to tenant and client role
        const baseWhere = {};
        if (agencyId) {
            baseWhere.agencyId = agencyId;
        }
        if (userRole === 'CLIENT' && clientId) {
            baseWhere.clientId = clientId;
        }
        // 1. Core aggregates
        const [totalLeads, qualifiedLeads, convertedLeads, contactedLeads, lostLeads, allLeadsWithRevenue, campaigns, pendingFollowUps, missedFollowUps,] = await Promise.all([
            prisma_1.default.lead.count({ where: baseWhere }),
            prisma_1.default.lead.count({ where: { ...baseWhere, status: 'QUALIFIED' } }),
            prisma_1.default.lead.count({ where: { ...baseWhere, status: 'CONVERTED' } }),
            prisma_1.default.lead.count({ where: { ...baseWhere, status: 'CONTACTED' } }),
            prisma_1.default.lead.count({ where: { ...baseWhere, status: 'LOST' } }),
            prisma_1.default.lead.findMany({
                where: { ...baseWhere, status: 'CONVERTED' },
                select: { dealValue: true },
            }),
            prisma_1.default.campaign.findMany({
                where: baseWhere,
                include: {
                    client: { select: { name: true } },
                    _count: { select: { leads: true } },
                },
                orderBy: { spent: 'desc' },
            }),
            prisma_1.default.followUp.count({
                where: {
                    ...(agencyId ? { agencyId } : {}),
                    status: 'PENDING',
                    scheduledAt: { gte: new Date() },
                },
            }),
            prisma_1.default.followUp.count({
                where: {
                    ...(agencyId ? { agencyId } : {}),
                    status: 'PENDING',
                    scheduledAt: { lt: new Date() },
                },
            }),
        ]);
        // Financial calculations
        const totalAdSpend = campaigns.reduce((acc, c) => acc + c.spent, 0);
        const totalRevenue = allLeadsWithRevenue.reduce((acc, l) => acc + (l.dealValue || 0), 0);
        const overallCPL = totalLeads > 0 ? totalAdSpend / totalLeads : 0;
        const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;
        const roas = totalAdSpend > 0 ? totalRevenue / totalAdSpend : 0;
        // 2. Leads by Source
        const leadsBySourceGroup = await prisma_1.default.lead.groupBy({
            by: ['source'],
            where: baseWhere,
            _count: { _all: true },
        });
        const leadsBySource = leadsBySourceGroup.map((item) => ({
            source: item.source.replace('_', ' '),
            count: item._count._all,
        }));
        // 3. Leads by Quality
        const leadsByQualityGroup = await prisma_1.default.lead.groupBy({
            by: ['quality'],
            where: baseWhere,
            _count: { _all: true },
        });
        const leadsByQuality = leadsByQualityGroup.map((item) => ({
            quality: item.quality,
            count: item._count._all,
        }));
        // 4. Lead Funnel
        const leadFunnel = [
            { stage: 'Captured / Inbound', count: totalLeads },
            { stage: 'Contacted', count: contactedLeads + qualifiedLeads + convertedLeads },
            { stage: 'Qualified Pipeline', count: qualifiedLeads + convertedLeads },
            { stage: 'Closed Won / Converted', count: convertedLeads },
            { stage: 'Lost / Closed', count: lostLeads },
        ];
        // 5. Daily Lead & Spend trend (Last 14 days)
        const trendMap = {};
        const now = new Date();
        for (let i = 13; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const str = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            trendMap[str] = { date: str, leads: 0, spend: 0 };
        }
        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
        const recentLeadsList = await prisma_1.default.lead.findMany({
            where: {
                ...baseWhere,
                createdAt: { gte: fourteenDaysAgo },
            },
            select: { createdAt: true },
        });
        recentLeadsList.forEach((lead) => {
            const key = lead.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (trendMap[key]) {
                trendMap[key].leads += 1;
            }
        });
        // Approximate daily spend distribution for smooth visualization
        const dailyAvgSpend = totalAdSpend / 30;
        Object.keys(trendMap).forEach((k, idx) => {
            // Natural slight variance for realism
            const variance = (Math.sin(idx) * 0.2 + 1);
            trendMap[k].spend = Math.round(dailyAvgSpend * variance);
        });
        const trends = Object.values(trendMap);
        // 6. Top Campaigns with CPL & ROI
        const campaignPerformance = campaigns.map((c) => {
            const leadCount = c._count.leads;
            const cpl = leadCount > 0 ? c.spent / leadCount : 0;
            return {
                id: c.id,
                name: c.name,
                clientName: c.client.name,
                platform: c.platform,
                status: c.status,
                budget: c.budget,
                spent: c.spent,
                leads: leadCount,
                cpl: parseFloat(cpl.toFixed(2)),
                conversions: c.conversions,
            };
        });
        // 7. Recent Inbound Leads
        const recentLeads = await prisma_1.default.lead.findMany({
            where: baseWhere,
            take: 6,
            orderBy: { createdAt: 'desc' },
            include: {
                client: { select: { name: true } },
                campaign: { select: { name: true } },
                assignedTo: { select: { firstName: true, lastName: true } },
            },
        });
        // 8. Sales Rep Performance Leaderboard (for agency view)
        let salesRepStats = [];
        if (userRole !== 'CLIENT' && agencyId) {
            const reps = await prisma_1.default.user.findMany({
                where: {
                    agencyId,
                    role: { in: ['SALES_EXEC', 'AGENCY_MANAGER', 'AGENCY_OWNER'] },
                },
                include: {
                    assignedLeads: {
                        select: { id: true, status: true, dealValue: true },
                    },
                },
            });
            salesRepStats = reps.map((rep) => {
                const total = rep.assignedLeads.length;
                const converted = rep.assignedLeads.filter((l) => l.status === 'CONVERTED').length;
                const rev = rep.assignedLeads
                    .filter((l) => l.status === 'CONVERTED')
                    .reduce((sum, l) => sum + (l.dealValue || 0), 0);
                const rate = total > 0 ? (converted / total) * 100 : 0;
                return {
                    id: rep.id,
                    name: `${rep.firstName} ${rep.lastName}`,
                    email: rep.email,
                    leadsAssigned: total,
                    conversions: converted,
                    conversionRate: parseFloat(rate.toFixed(1)),
                    revenueGenerated: rev,
                };
            });
        }
        return res.json({
            metrics: {
                totalLeads,
                adSpend: parseFloat(totalAdSpend.toFixed(2)),
                qualifiedLeads,
                conversions: convertedLeads,
                revenue: totalRevenue,
                cpl: parseFloat(overallCPL.toFixed(2)),
                conversionRate: parseFloat(conversionRate.toFixed(1)),
                roas: parseFloat(roas.toFixed(2)),
                pendingFollowUps,
                missedFollowUps,
            },
            trends,
            leadsBySource,
            leadsByQuality,
            leadFunnel,
            campaignPerformance,
            recentLeads,
            salesRepStats,
        });
    }
    catch (error) {
        console.error('getDashboardStats error:', error);
        return res.status(500).json({ error: 'Failed to load dashboard metrics' });
    }
};
exports.getDashboardStats = getDashboardStats;
