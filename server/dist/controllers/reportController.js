"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReportSchedule = exports.getReportSchedules = exports.downloadPDFReport = exports.getReportSummary = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const reportGenerator_1 = require("../services/reportGenerator");
const getReportSummary = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        const { clientId } = req.query;
        const where = {};
        if (agencyId)
            where.agencyId = agencyId;
        if (clientId && clientId !== 'ALL')
            where.clientId = clientId;
        const [agency, client, campaigns, leads] = await Promise.all([
            agencyId ? prisma_1.default.agency.findUnique({ where: { id: agencyId } }) : null,
            clientId && clientId !== 'ALL'
                ? prisma_1.default.client.findUnique({ where: { id: clientId } })
                : null,
            prisma_1.default.campaign.findMany({
                where,
                include: { _count: { select: { leads: true } } },
            }),
            prisma_1.default.lead.findMany({
                where,
                select: { status: true, dealValue: true },
            }),
        ]);
        const totalLeads = leads.length;
        const qualifiedLeads = leads.filter((l) => l.status === 'QUALIFIED' || l.status === 'CONVERTED').length;
        const conversions = leads.filter((l) => l.status === 'CONVERTED').length;
        const revenue = leads
            .filter((l) => l.status === 'CONVERTED')
            .reduce((sum, l) => sum + (l.dealValue || 0), 0);
        const adSpend = campaigns.reduce((sum, c) => sum + c.spent, 0);
        const cpl = totalLeads > 0 ? adSpend / totalLeads : 0;
        const conversionRate = totalLeads > 0 ? (conversions / totalLeads) * 100 : 0;
        const roas = adSpend > 0 ? revenue / adSpend : 0;
        return res.json({
            agencyName: agency?.name || 'NexOpps Performance Media',
            clientName: client?.name || 'All Consolidated Clients',
            period: 'Last 30 Days',
            totalLeads,
            adSpend,
            qualifiedLeads,
            conversions,
            cpl,
            conversionRate,
            revenue,
            roas,
            campaigns: campaigns.map((c) => ({
                name: c.name,
                platform: c.platform,
                spent: c.spent,
                leads: c._count.leads,
                cpl: c._count.leads > 0 ? c.spent / c._count.leads : 0,
                conversions: c.conversions,
            })),
        });
    }
    catch (error) {
        console.error('getReportSummary error:', error);
        return res.status(500).json({ error: 'Failed to generate report summary' });
    }
};
exports.getReportSummary = getReportSummary;
const downloadPDFReport = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        const { clientId } = req.query;
        const where = {};
        if (agencyId)
            where.agencyId = agencyId;
        if (clientId && clientId !== 'ALL')
            where.clientId = clientId;
        const [agency, client, campaigns, leads] = await Promise.all([
            agencyId ? prisma_1.default.agency.findUnique({ where: { id: agencyId } }) : null,
            clientId && clientId !== 'ALL'
                ? prisma_1.default.client.findUnique({ where: { id: clientId } })
                : null,
            prisma_1.default.campaign.findMany({
                where,
                include: { _count: { select: { leads: true } } },
            }),
            prisma_1.default.lead.findMany({
                where,
                select: { status: true, dealValue: true },
            }),
        ]);
        const totalLeads = leads.length;
        const qualifiedLeads = leads.filter((l) => l.status === 'QUALIFIED' || l.status === 'CONVERTED').length;
        const conversions = leads.filter((l) => l.status === 'CONVERTED').length;
        const revenue = leads
            .filter((l) => l.status === 'CONVERTED')
            .reduce((sum, l) => sum + (l.dealValue || 0), 0);
        const adSpend = campaigns.reduce((sum, c) => sum + c.spent, 0);
        const cpl = totalLeads > 0 ? adSpend / totalLeads : 0;
        const conversionRate = totalLeads > 0 ? (conversions / totalLeads) * 100 : 0;
        const roas = adSpend > 0 ? revenue / adSpend : 0;
        const pdfBuffer = await reportGenerator_1.ReportGenerator.generatePDF({
            agencyName: agency?.name || 'NexOpps Performance Media',
            clientName: client?.name || 'Consolidated Portfolio Report',
            period: 'Monthly Executive Audit',
            totalLeads,
            adSpend,
            qualifiedLeads,
            conversions,
            cpl,
            conversionRate,
            revenue,
            roas,
            campaigns: campaigns.map((c) => ({
                name: c.name,
                platform: c.platform,
                spent: c.spent,
                leads: c._count.leads,
                cpl: c._count.leads > 0 ? c.spent / c._count.leads : 0,
                conversions: c.conversions,
            })),
        });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=NexOpps-Report-${Date.now()}.pdf`);
        return res.send(pdfBuffer);
    }
    catch (error) {
        console.error('downloadPDFReport error:', error);
        return res.status(500).json({ error: 'Failed to generate PDF report' });
    }
};
exports.downloadPDFReport = downloadPDFReport;
const getReportSchedules = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        if (!agencyId)
            return res.status(400).json({ error: 'Agency context required' });
        const schedules = await prisma_1.default.reportSchedule.findMany({
            where: { agencyId },
            include: { client: { select: { name: true } } },
            orderBy: { createdAt: 'desc' },
        });
        return res.json({ schedules });
    }
    catch (error) {
        console.error('getReportSchedules error:', error);
        return res.status(500).json({ error: 'Failed to fetch schedules' });
    }
};
exports.getReportSchedules = getReportSchedules;
const createReportSchedule = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        if (!agencyId)
            return res.status(400).json({ error: 'Agency context required' });
        const { title, clientId, frequency = 'WEEKLY', recipients } = req.body;
        const schedule = await prisma_1.default.reportSchedule.create({
            data: {
                agencyId,
                clientId: clientId || null,
                title: title || 'Scheduled Weekly Executive Report',
                frequency,
                recipients: Array.isArray(recipients) ? recipients : [recipients],
                isEnabled: true,
                nextRunAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
        return res.status(201).json({ schedule });
    }
    catch (error) {
        console.error('createReportSchedule error:', error);
        return res.status(500).json({ error: 'Failed to create report schedule' });
    }
};
exports.createReportSchedule = createReportSchedule;
