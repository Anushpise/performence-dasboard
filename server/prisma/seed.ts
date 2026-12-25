import prisma from '../src/config/prisma';
import { hashPassword } from '../src/utils/jwt';

async function main() {
  console.log('🌱 Starting database seeding for NexOpps AgencyOS...');

  // 1. Clean existing data in reverse order of foreign keys
  await prisma.auditLog.deleteMany();
  await prisma.followUp.deleteMany();
  await prisma.leadActivity.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.reportSchedule.deleteMany();
  await prisma.automationRule.deleteMany();
  await prisma.integration.deleteMany();
  await prisma.user.deleteMany();
  await prisma.client.deleteMany();
  await prisma.agency.deleteMany();

  const defaultPasswordHash = await hashPassword('Password@123');

  // 2. Create Primary Tenant Agency
  const agency = await prisma.agency.create({
    data: {
      name: 'Apex Growth Media',
      slug: 'apex-growth',
      logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
      primaryColor: '#2563EB',
      secondaryColor: '#0F172A',
      tagline: 'High-Impact Performance Marketing & Revenue Scaling',
      website: 'https://apexgrowth.agency',
      plan: 'ENTERPRISE',
      customDomain: 'growth.apexgrowth.agency',
    },
  });

  console.log('✅ Agency created:', agency.name);

  // 3. Create Clients
  const clientStarlight = await prisma.client.create({
    data: {
      agencyId: agency.id,
      name: 'Starlight E-Commerce',
      companyName: 'Starlight Brands Global LLC',
      email: 'client@starlight.io',
      phone: '+1 (415) 880-3211',
      industry: 'D2C Retail & Apparel',
      website: 'https://starlightbrands.shop',
      currency: 'USD',
      status: 'ACTIVE',
      portalAccessEnabled: true,
      notes: 'High volume Meta Ads account. Key target: CPL under $18 and ROAS > 3.2x',
    },
  });

  const clientNexus = await prisma.client.create({
    data: {
      agencyId: agency.id,
      name: 'Nexus FinTech',
      companyName: 'Nexus Global Wealth Inc.',
      email: 'growth@nexusfintech.co',
      phone: '+1 (212) 555-7489',
      industry: 'B2B SaaS / WealthTech',
      website: 'https://nexusfintech.co',
      currency: 'USD',
      status: 'ACTIVE',
      portalAccessEnabled: true,
      notes: 'B2B Google Ads search & intent leads. ACV is $15k+.',
    },
  });

  const clientOmni = await prisma.client.create({
    data: {
      agencyId: agency.id,
      name: 'Omni Health Clinics',
      companyName: 'Omni Telehealth Group',
      email: 'marketing@omnihealth.care',
      phone: '+1 (312) 777-9022',
      industry: 'Healthcare / Telemedicine',
      website: 'https://omnihealth.care',
      currency: 'USD',
      status: 'ACTIVE',
      portalAccessEnabled: true,
      notes: 'Local patient lead generation with instant WhatsApp confirmations.',
    },
  });

  console.log('✅ Clients created: 3 clients');

  // 4. Create Users across all roles
  const superAdmin = await prisma.user.create({
    data: {
      email: 'admin@nexopps.io',
      passwordHash: defaultPasswordHash,
      firstName: 'Alex',
      lastName: 'Rivera',
      role: 'SUPER_ADMIN',
      phone: '+1 (555) 000-1111',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
  });

  const agencyOwner = await prisma.user.create({
    data: {
      agencyId: agency.id,
      email: 'owner@apexgrowth.io',
      passwordHash: defaultPasswordHash,
      firstName: 'Marcus',
      lastName: 'Sterling',
      role: 'AGENCY_OWNER',
      phone: '+1 (555) 222-3333',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    },
  });

  const agencyManager = await prisma.user.create({
    data: {
      agencyId: agency.id,
      email: 'manager@apexgrowth.io',
      passwordHash: defaultPasswordHash,
      firstName: 'Elena',
      lastName: 'Rostova',
      role: 'AGENCY_MANAGER',
      phone: '+1 (555) 333-4444',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    },
  });

  const marketingExec = await prisma.user.create({
    data: {
      agencyId: agency.id,
      email: 'marketing@apexgrowth.io',
      passwordHash: defaultPasswordHash,
      firstName: 'David',
      lastName: 'Chen',
      role: 'MARKETING_EXEC',
      phone: '+1 (555) 444-5555',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    },
  });

  const salesExec = await prisma.user.create({
    data: {
      agencyId: agency.id,
      email: 'sales@apexgrowth.io',
      passwordHash: defaultPasswordHash,
      firstName: 'Jordan',
      lastName: 'Vance',
      role: 'SALES_EXEC',
      phone: '+1 (555) 666-7777',
      avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&auto=format&fit=crop&q=80',
    },
  });

  const clientUser = await prisma.user.create({
    data: {
      agencyId: agency.id,
      clientId: clientStarlight.id,
      email: 'client@starlight.io',
      passwordHash: defaultPasswordHash,
      firstName: 'Sophia',
      lastName: 'Miller',
      role: 'CLIENT',
      phone: '+1 (415) 880-3211',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    },
  });

  console.log('✅ Users created: Super Admin, Owner, Manager, Marketing, Sales, Client');

  // 5. Create Campaigns
  const campMetaStarlight = await prisma.campaign.create({
    data: {
      agencyId: agency.id,
      clientId: clientStarlight.id,
      name: 'Starlight Meta Scale - Video UGC & Lead Ads',
      platform: 'META',
      externalCampaignId: 'meta_camp_9921',
      status: 'ACTIVE',
      budget: 6500,
      spent: 4950,
      impressions: 245000,
      clicks: 8600,
      conversions: 54,
      ctr: 3.51,
      cplTarget: 16.5,
    },
  });

  const campGoogleNexus = await prisma.campaign.create({
    data: {
      agencyId: agency.id,
      clientId: clientNexus.id,
      name: 'Nexus FinTech Google Search Intent & P-Max',
      platform: 'GOOGLE',
      externalCampaignId: 'google_camp_4412',
      status: 'ACTIVE',
      budget: 8000,
      spent: 6420,
      impressions: 112000,
      clicks: 4300,
      conversions: 41,
      ctr: 3.84,
      cplTarget: 35.0,
    },
  });

  const campOmniMeta = await prisma.campaign.create({
    data: {
      agencyId: agency.id,
      clientId: clientOmni.id,
      name: 'Omni Telehealth Instant Booking Inbound',
      platform: 'META',
      externalCampaignId: 'meta_camp_7734',
      status: 'ACTIVE',
      budget: 4200,
      spent: 3100,
      impressions: 168000,
      clicks: 5200,
      conversions: 38,
      ctr: 3.10,
      cplTarget: 18.0,
    },
  });

  const campGoogleStarlight = await prisma.campaign.create({
    data: {
      agencyId: agency.id,
      clientId: clientStarlight.id,
      name: 'Starlight Google High-ROAS Shopping & Search',
      platform: 'GOOGLE',
      externalCampaignId: 'google_camp_3389',
      status: 'ACTIVE',
      budget: 3500,
      spent: 2650,
      impressions: 89000,
      clicks: 3400,
      conversions: 28,
      ctr: 3.82,
      cplTarget: 22.0,
    },
  });

  console.log('✅ Campaigns created: 4 multi-channel campaigns');

  // 6. Create Realistic Leads
  const leadsData = [
    {
      firstName: 'Emily',
      lastName: 'Watson',
      email: 'emily.watson@luminafashion.com',
      phone: '+1 (415) 392-8819',
      company: 'Lumina Boutique',
      source: 'META_ADS',
      quality: 'HOT',
      status: 'CONVERTED',
      dealValue: 12500,
      clientId: clientStarlight.id,
      campaignId: campMetaStarlight.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Starlight Meta Scale - Video UGC',
    },
    {
      firstName: 'Robert',
      lastName: 'Sterling',
      email: 'rsterling@vanguardcapital.org',
      phone: '+1 (212) 789-4100',
      company: 'Vanguard Capital Partners',
      source: 'GOOGLE_ADS',
      quality: 'HOT',
      status: 'CONVERTED',
      dealValue: 24000,
      clientId: clientNexus.id,
      campaignId: campGoogleNexus.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Nexus FinTech Google Search',
    },
    {
      firstName: 'Dr. Michael',
      lastName: 'Chang',
      email: 'mchang@pacifichealth.net',
      phone: '+1 (415) 662-9011',
      company: 'Pacific Medical Network',
      source: 'META_ADS',
      quality: 'HOT',
      status: 'QUALIFIED',
      dealValue: 8500,
      clientId: clientOmni.id,
      campaignId: campOmniMeta.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Omni Telehealth Instant Booking',
    },
    {
      firstName: 'Jessica',
      lastName: 'Alba-Torres',
      email: 'jessica@pureglowskincare.io',
      phone: '+1 (310) 459-2811',
      company: 'PureGlow Organics',
      source: 'META_ADS',
      quality: 'HOT',
      status: 'IN_PROGRESS',
      dealValue: 6200,
      clientId: clientStarlight.id,
      campaignId: campMetaStarlight.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Starlight Meta Scale',
    },
    {
      firstName: 'Thomas',
      lastName: 'Kovacs',
      email: 'tkovacs@assetflow.de',
      phone: '+49 171 492019',
      company: 'AssetFlow Solutions',
      source: 'GOOGLE_ADS',
      quality: 'HOT',
      status: 'QUALIFIED',
      dealValue: 18000,
      clientId: clientNexus.id,
      campaignId: campGoogleNexus.id,
      assignedUserId: agencyManager.id,
      utmCampaign: 'Nexus FinTech Google Search',
    },
    {
      firstName: 'Amanda',
      lastName: 'Baird',
      email: 'abaird@wellnessfirst.org',
      phone: '+1 (312) 992-1488',
      company: 'Wellness First Clinics',
      source: 'META_ADS',
      quality: 'WARM',
      status: 'CONTACTED',
      dealValue: 4500,
      clientId: clientOmni.id,
      campaignId: campOmniMeta.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Omni Telehealth Instant Booking',
    },
    {
      firstName: 'Oliver',
      lastName: 'Wright',
      email: 'owright@urbanthreads.co.uk',
      phone: '+44 20 7946 0912',
      company: 'Urban Threads UK',
      source: 'WEBSITE',
      quality: 'WARM',
      status: 'CONTACTED',
      dealValue: 7800,
      clientId: clientStarlight.id,
      campaignId: campGoogleStarlight.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Organic Brand Direct',
    },
    {
      firstName: 'Hannah',
      lastName: 'Goldberg',
      email: 'hgoldberg@quantumwealth.co',
      phone: '+1 (646) 322-8711',
      company: 'Quantum Wealth Advisors',
      source: 'API_WEBHOOK',
      quality: 'HOT',
      status: 'NEW',
      dealValue: 15000,
      clientId: clientNexus.id,
      campaignId: campGoogleNexus.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Partner API Referral Inbound',
    },
    {
      firstName: 'Lucas',
      lastName: 'Moretti',
      email: 'lmoretti@veloce-apparel.it',
      phone: '+39 02 8847 2190',
      company: 'Veloce Activewear',
      source: 'META_ADS',
      quality: 'WARM',
      status: 'NEW',
      dealValue: 5500,
      clientId: clientStarlight.id,
      campaignId: campMetaStarlight.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Starlight Meta Scale',
    },
    {
      firstName: 'Samantha',
      lastName: 'Reed',
      email: 'sreed@zenithhealth.org',
      phone: '+1 (206) 555-4921',
      company: 'Zenith Care Partners',
      source: 'GOOGLE_ADS',
      quality: 'COLD',
      status: 'LOST',
      lostReason: 'Budget constraints for current quarter',
      dealValue: 3500,
      clientId: clientOmni.id,
      campaignId: campOmniMeta.id,
      assignedUserId: salesExec.id,
      utmCampaign: 'Omni Telehealth Instant Booking',
    },
  ];

  for (const item of leadsData) {
    const lead = await prisma.lead.create({
      data: {
        agencyId: agency.id,
        clientId: item.clientId,
        campaignId: item.campaignId,
        assignedUserId: item.assignedUserId,
        firstName: item.firstName,
        lastName: item.lastName,
        email: item.email,
        phone: item.phone,
        company: item.company,
        source: item.source as any,
        quality: item.quality as any,
        status: item.status as any,
        dealValue: item.dealValue,
        lostReason: item.lostReason,
        utmSource: item.source.toLowerCase(),
        utmCampaign: item.utmCampaign,
      },
    });

    // Create Activity Logs
    await prisma.leadActivity.create({
      data: {
        agencyId: agency.id,
        leadId: lead.id,
        type: 'SYSTEM_AUTOMATION',
        title: `Inbound lead captured via ${item.source.replace('_', ' ')}`,
        description: `Campaign: ${item.utmCampaign}. Automated notification sent.`,
      },
    });

    if (item.status === 'CONVERTED' || item.status === 'QUALIFIED') {
      await prisma.leadActivity.create({
        data: {
          agencyId: agency.id,
          leadId: lead.id,
          userId: item.assignedUserId,
          type: 'STATUS_CHANGE',
          title: `Status progressed to ${item.status}`,
          description: `Deal Value: $${item.dealValue.toLocaleString()}`,
        },
      });
    }

    // Create follow-up tasks
    if (item.status === 'NEW' || item.status === 'QUALIFIED') {
      await prisma.followUp.create({
        data: {
          agencyId: agency.id,
          leadId: lead.id,
          assignedUserId: item.assignedUserId,
          title: `Discovery & Demo Call with ${lead.firstName}`,
          description: `Review marketing budget and campaign roadmap. Reach out via WhatsApp & Phone.`,
          type: 'CALL',
          scheduledAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // in 2 hours
          status: 'PENDING',
        },
      });
    } else if (item.status === 'CONTACTED') {
      // Create a missed follow up for demonstration of missed SLA alerts
      await prisma.followUp.create({
        data: {
          agencyId: agency.id,
          leadId: lead.id,
          assignedUserId: item.assignedUserId,
          title: `Follow-up SLA Call with ${lead.firstName}`,
          description: `SLA Alert: First contact attempt overdue.`,
          type: 'CALL',
          scheduledAt: new Date(Date.now() - 30 * 60 * 1000), // 30 mins ago (missed!)
          status: 'MISSED',
        },
      });
    }
  }

  console.log(`✅ Leads created: ${leadsData.length} leads with activities and follow-ups`);

  // 7. Create Automation Rules
  await prisma.automationRule.create({
    data: {
      agencyId: agency.id,
      name: 'Instant WhatsApp & 15-Min SLA Call on Meta Inbound',
      description: 'Dispatches instant WhatsApp template to new Meta Lead Ads and schedules a mandatory 15-minute SLA call for sales reps.',
      triggerType: 'LEAD_CREATED',
      conditions: { source: 'META_ADS', quality: 'ALL' },
      actions: {
        sendWhatsApp: true,
        createFollowUp: true,
        followUpMinutes: 15,
        followUpTitle: 'Priority Inbound SLA Call',
      },
      isActive: true,
      executionCount: 142,
      lastExecutedAt: new Date(),
    },
  });

  await prisma.automationRule.create({
    data: {
      agencyId: agency.id,
      name: 'High-Value Lead Alert & Email Introduction',
      description: 'Sends executive pitch deck via email and flags lead as HOT for any lead with deal value exceeding $10,000.',
      triggerType: 'QUALITY_SCORE_HOT',
      conditions: { source: 'ALL', quality: 'HOT' },
      actions: {
        sendEmail: true,
        notifyManager: true,
      },
      isActive: true,
      executionCount: 56,
      lastExecutedAt: new Date(),
    },
  });

  console.log('✅ Automation Rules created: 2 active workflows');

  // 8. Create Report Schedules
  await prisma.reportSchedule.create({
    data: {
      agencyId: agency.id,
      clientId: clientStarlight.id,
      title: 'Weekly Executive ROI & CPL Report - Starlight',
      frequency: 'WEEKLY',
      recipients: ['client@starlight.io', 'manager@apexgrowth.io'],
      metrics: { includeCpl: true, includeRoas: true, includeCampaignBreakdown: true },
      isEnabled: true,
      nextRunAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
  });

  // 9. Create Integrations
  await prisma.integration.createMany({
    data: [
      {
        agencyId: agency.id,
        provider: 'META_ADS',
        name: 'Meta Marketing API (Facebook & Instagram Ads)',
        status: 'CONNECTED',
        accountId: 'act_99812401',
        lastSyncAt: new Date(),
        config: {
          pixelId: 'pix_7728190',
          autoSyncLeads: true,
          leadFormWebhooksActive: true,
          accessToken: 'EAAXx901841923182391023_MOCK',
        },
      },
      {
        agencyId: agency.id,
        provider: 'GOOGLE_ADS',
        name: 'Google Ads API (Search, Shopping, P-Max)',
        status: 'CONNECTED',
        accountId: '381-992-1049',
        lastSyncAt: new Date(),
        config: {
          developerToken: 'dev_goog_991823',
          leadFormExtensions: true,
          autoSyncLeads: true,
        },
      },
      {
        agencyId: agency.id,
        provider: 'WHATSAPP_CLOUD',
        name: 'WhatsApp Business Cloud API (Meta Graph v19.0)',
        status: 'CONNECTED',
        accountId: 'waba_9912084',
        lastSyncAt: new Date(),
        config: {
          phoneNumberId: '109283749102938',
          templateNamespace: 'nexopps_agency_templates',
          instantAutoReply: true,
        },
      },
      {
        agencyId: agency.id,
        provider: 'WEBHOOK',
        name: 'Custom Webhook Ingestion & Form Capture',
        status: 'CONNECTED',
        accountId: 'wh_nexopps_core',
        lastSyncAt: new Date(),
        config: {
          endpoint: '/api/webhooks/simulate-lead',
          secret: 'whsec_908129381293812',
        },
      },
    ],
  });

  console.log('✅ Integrations connected: Meta, Google, WhatsApp, Webhooks');
  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
