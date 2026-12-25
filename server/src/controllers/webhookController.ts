import { Request, Response } from 'express';
import prisma from '../config/prisma';
import { LeadEngine } from '../services/leadEngine';

export const handleMetaWebhook = async (req: Request, res: Response) => {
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
    const agencyId = req.headers['x-agency-id'] as string || (await getDefaultAgencyId());
    const client = await prisma.client.findFirst({ where: { agencyId } });

    if (!client) {
      return res.status(400).json({ error: 'No client configured for incoming webhook' });
    }

    // Extract lead details from Meta structure or simplified body
    const firstName = body.firstName || body.full_name?.split(' ')[0] || 'Meta';
    const lastName = body.lastName || body.full_name?.split(' ')[1] || 'Inbound';
    const email = body.email || `meta_${Date.now()}@example.com`;
    const phone = body.phone || body.phone_number || '+14155552671';
    const campaignId = body.campaignId;

    const lead = await LeadEngine.processNewLead({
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
  } catch (error) {
    console.error('Meta webhook error:', error);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
};

export const handleGoogleWebhook = async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const agencyId = req.headers['x-agency-id'] as string || (await getDefaultAgencyId());
    const client = await prisma.client.findFirst({ where: { agencyId } });

    if (!client) {
      return res.status(400).json({ error: 'No client configured for incoming webhook' });
    }

    const firstName = body.firstName || 'Google';
    const lastName = body.lastName || 'Search Lead';
    const email = body.email || `google_${Date.now()}@example.com`;
    const phone = body.phone || '+14155559812';

    const lead = await LeadEngine.processNewLead({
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
  } catch (error) {
    console.error('Google webhook error:', error);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
};

export const simulateIncomingLead = async (req: Request, res: Response) => {
  try {
    const { agencyId, clientId, source = 'META_ADS', quality = 'HOT', firstName, lastName, email, phone, company } = req.body;

    const targetAgencyId = agencyId || (await getDefaultAgencyId());
    const client = clientId
      ? await prisma.client.findUnique({ where: { id: clientId } })
      : await prisma.client.findFirst({ where: { agencyId: targetAgencyId } });

    if (!client) {
      return res.status(400).json({ error: 'Client target not found' });
    }

    const campaign = await prisma.campaign.findFirst({
      where: { agencyId: targetAgencyId, clientId: client.id },
    });

    const lead = await LeadEngine.processNewLead({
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
  } catch (error) {
    console.error('simulateIncomingLead error:', error);
    return res.status(500).json({ error: 'Failed to simulate incoming lead' });
  }
};

async function getDefaultAgencyId(): Promise<string> {
  const agency = await prisma.agency.findFirst({ select: { id: true } });
  return agency?.id || '';
}
