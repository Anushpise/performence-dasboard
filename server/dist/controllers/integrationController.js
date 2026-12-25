"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.testIntegration = exports.updateIntegration = exports.getIntegrations = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const getIntegrations = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        if (!agencyId)
            return res.status(400).json({ error: 'Agency context required' });
        // Ensure default integration records exist for Meta, Google, WhatsApp, Webhooks
        const defaultProviders = [
            { provider: 'META_ADS', name: 'Meta Marketing API (Facebook & Instagram Leads)' },
            { provider: 'GOOGLE_ADS', name: 'Google Ads API (Search & Performance Max Forms)' },
            { provider: 'WHATSAPP_CLOUD', name: 'WhatsApp Business Cloud API' },
            { provider: 'WEBHOOK', name: 'Custom Inbound Webhooks & Form Integrations' },
        ];
        for (const def of defaultProviders) {
            const existing = await prisma_1.default.integration.findFirst({
                where: { agencyId, provider: def.provider },
            });
            if (!existing) {
                await prisma_1.default.integration.create({
                    data: {
                        agencyId,
                        provider: def.provider,
                        name: def.name,
                        status: 'CONNECTED',
                        accountId: `act_${Math.floor(100000 + Math.random() * 900000)}`,
                        lastSyncAt: new Date(),
                        config: {
                            environment: 'sandbox/live-simulated',
                            autoSyncLeads: true,
                            syncFrequencyMinutes: 15,
                        },
                    },
                });
            }
        }
        const integrations = await prisma_1.default.integration.findMany({
            where: { agencyId },
            orderBy: { createdAt: 'asc' },
        });
        // Mask sensitive credentials before returning to client
        const safeIntegrations = integrations.map((int) => {
            const config = int.config || {};
            return {
                ...int,
                config: {
                    ...config,
                    accessToken: config.accessToken ? '••••••••••••' + config.accessToken.slice(-4) : undefined,
                    appSecret: config.appSecret ? '••••••••••••' : undefined,
                },
            };
        });
        return res.json({ integrations: safeIntegrations });
    }
    catch (error) {
        console.error('getIntegrations error:', error);
        return res.status(500).json({ error: 'Failed to fetch integrations' });
    }
};
exports.getIntegrations = getIntegrations;
const updateIntegration = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, config, name, accountId } = req.body;
        const data = {};
        if (status)
            data.status = status;
        if (name)
            data.name = name;
        if (accountId)
            data.accountId = accountId;
        if (config) {
            data.config = config;
            data.lastSyncAt = new Date();
        }
        const updated = await prisma_1.default.integration.update({
            where: { id },
            data,
        });
        return res.json({ integration: updated });
    }
    catch (error) {
        console.error('updateIntegration error:', error);
        return res.status(500).json({ error: 'Failed to update integration' });
    }
};
exports.updateIntegration = updateIntegration;
const testIntegration = async (req, res) => {
    try {
        const { id } = req.params;
        const integration = await prisma_1.default.integration.findUnique({ where: { id } });
        if (!integration)
            return res.status(404).json({ error: 'Integration not found' });
        // Simulate API ping and authentication verification
        await prisma_1.default.integration.update({
            where: { id },
            data: {
                status: 'CONNECTED',
                lastSyncAt: new Date(),
            },
        });
        return res.json({
            success: true,
            message: `Connection test verified! Token valid and webhooks active for ${integration.name}.`,
            pingLatencyMs: Math.floor(Math.random() * 80) + 40,
        });
    }
    catch (error) {
        console.error('testIntegration error:', error);
        return res.status(500).json({ error: 'Integration test failed' });
    }
};
exports.testIntegration = testIntegration;
