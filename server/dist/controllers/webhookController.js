"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.simulateIncomingLead = exports.handleGoogleWebhook = exports.handleMetaWebhook = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const leadEngine_1 = require("../services/leadEngine");
const handleMetaWebhook = async (req, res) => {
    try {
        // Verification handshake for Meta Webhook
        if (req.method === 'GET') {
            const mode = req.query['hub.mode'];
            const token = req.query['hub.verify_token'];
            const challenge = req.query['hub.challenge'];
            if (mode === 'subscribe' && token === 'nexopps_meta_token') {
                return res.status(200).send(challenge);
            }
            return res.status(403).send('Verification failed');
        }
        // Inbound Lead Ad payload
        const body = req.body;
        const agencyId = req.headers['x-agency-id'] || (await getDefaultAgencyId());
        const client = await prisma_1.default.client.findFirst({ where: { agencyId } });
        if (!client) {
            return res.status(400).json({ error: 'No client configured for incoming webhook' });
        }
        // Extract lead details from Meta structure or simplified body
        const firstName = body.firstName || body.full_name?.split(' ')[0] || 'Meta';
        const lastName = body.lastName || body.full_name?.split(' ')[1] || 'Inbound';
        const email = body.email || `meta_${Date.now()}@example.com`;
        const phone = body.phone || body.phone_number || '+14155552671';
        const campaignId = body.campaignId;
        const lead = await leadEngine_1.LeadEngine.processNewLead({
            agencyId,
            clientId: client.id,
            campaignId,
            firstName,
            lastName,
            email,
            phone,
            source: 'META_ADS',
            quality: body.quality || 'HOT',
            utmSource: 'meta_lead_ads',
            utmCampaign: body.ad_name || 'Summer Growth Campaign',
        });
        return res.status(200).json({ success: true, leadId: lead.id });
    }
    catch (error) {
        console.error('Meta webhook error:', error);
        return res.status(500).json({ error: 'Webhook processing failed' });
    }
};
exports.handleMetaWebhook = handleMetaWebhook;
const handleGoogleWebhook = async (req, res) => {
    try {
        const body = req.body;
        const agencyId = req.headers['x-agency-id'] || (await getDefaultAgencyId());
        const client = await prisma_1.default.client.findFirst({ where: { agencyId } });
        if (!client) {
            return res.status(400).json({ error: 'No client configured for incoming webhook' });
        }
        const firstName = body.firstName || 'Google';
        const lastName = body.lastName || 'Search Lead';
        const email = body.email || `google_${Date.now()}@example.com`;
        const phone = body.phone || '+14155559812';
        const lead = await leadEngine_1.LeadEngine.processNewLead({
            agencyId,
            clientId: client.id,
            campaignId: body.campaignId,
            firstName,
            lastName,
            email,
            phone,
            source: 'GOOGLE_ADS',
            quality: 'HOT',
            utmSource: 'google_search_pmax',
        });
        return res.status(200).json({ success: true, leadId: lead.id });
    }
    catch (error) {
        console.error('Google webhook error:', error);
        return res.status(500).json({ error: 'Webhook processing failed' });
    }
};
exports.handleGoogleWebhook = handleGoogleWebhook;
const simulateIncomingLead = async (req, res) => {
    try {
        const { agencyId, clientId, source = 'META_ADS', quality = 'HOT', firstName, lastName, email, phone, company } = req.body;
        const targetAgencyId = agencyId || (await getDefaultAgencyId());
        const client = clientId
            ? await prisma_1.default.client.findUnique({ where: { id: clientId } })
            : await prisma_1.default.client.findFirst({ where: { agencyId: targetAgencyId } });
        if (!client) {
            return res.status(400).json({ error: 'Client target not found' });
        }
        const campaign = await prisma_1.default.campaign.findFirst({
            where: { agencyId: targetAgencyId, clientId: client.id },
        });
        const lead = await leadEngine_1.LeadEngine.processNewLead({
            agencyId: targetAgencyId,
            clientId: client.id,
            campaignId: campaign?.id,
            firstName: firstName || 'Sarah',
            lastName: lastName || 'Connor',
            email: email || `sarah_${Math.floor(Math.random() * 9000 + 1000)}@techdynamics.io`,
            phone: phone || '+1 (555) 732-9912',
            company: company || 'CyberTech Solutions',
            source,
            quality,
            status: 'NEW',
            utmSource: source.toLowerCase(),
            utmMedium: 'cpc',
            utmCampaign: campaign?.name || 'Performance Scaling Campaign',
        });
        return res.status(201).json({
            message: `Lead successfully simulated via ${source}! Inbound automation executed.`,
            lead,
        });
    }
    catch (error) {
        console.error('simulateIncomingLead error:', error);
        return res.status(500).json({ error: 'Failed to simulate incoming lead' });
    }
};
exports.simulateIncomingLead = simulateIncomingLead;
async function getDefaultAgencyId() {
    const agency = await prisma_1.default.agency.findFirst({ select: { id: true } });
    return agency?.id || '';
}
