import { Router } from 'express';
import {
  login,
  registerAgency,
  getCurrentUser,
  getDemoAccounts,
} from '../controllers/authController';
import { getDashboardStats } from '../controllers/dashboardController';
import {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  assignLead,
  addLeadActivity,
  createFollowUp,
  updateFollowUp,
} from '../controllers/leadController';
import {
  getClients,
  getClientById,
  createClient,
  updateClient,
} from '../controllers/clientController';
import {
  getCampaigns,
  createCampaign,
  updateCampaign,
  syncCampaignMetrics,
} from '../controllers/campaignController';
import {
  getRules,
  createRule,
  toggleRule,
  deleteRule,
  getFollowUps,
} from '../controllers/automationController';
import {
  getReportSummary,
  downloadPDFReport,
  getReportSchedules,
  createReportSchedule,
} from '../controllers/reportController';
import {
  getIntegrations,
  updateIntegration,
  testIntegration,
} from '../controllers/integrationController';
import {
  handleMetaWebhook,
  handleGoogleWebhook,
  simulateIncomingLead,
} from '../controllers/webhookController';
import {
  getTeamMembers,
  inviteTeamMember,
  updateTeamMember,
} from '../controllers/teamController';
import {
  getBranding,
  updateBranding,
} from '../controllers/whiteLabelController';
import { authenticate, requireRole, requireTenant } from '../middleware/auth';

const router = Router();

// --- Public Auth & Demo Routes ---
router.post('/auth/login', login);
router.post('/auth/register', registerAgency);
router.get('/auth/demo-accounts', getDemoAccounts);

// --- Public Webhooks & Simulator ---
router.all('/webhooks/meta', handleMetaWebhook);
router.post('/webhooks/google', handleGoogleWebhook);
router.post('/webhooks/simulate-lead', simulateIncomingLead);

// --- Protected Routes (JWT required) ---
router.use(authenticate);

// Current User & Profile
router.get('/auth/me', getCurrentUser);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// Lead Management
router.get('/leads', getLeads);
router.get('/leads/:id', getLeadById);
router.post('/leads', createLead);
router.put('/leads/:id', updateLead);
router.post('/leads/:id/assign', assignLead);
router.post('/leads/:id/activities', addLeadActivity);
router.post('/leads/:id/follow-ups', createFollowUp);
router.put('/follow-ups/:followUpId', updateFollowUp);

// Client Management
router.get('/clients', getClients);
router.get('/clients/:id', getClientById);
router.post('/clients', requireRole(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), createClient);
router.put('/clients/:id', requireRole(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), updateClient);

// Campaign Performance
router.get('/campaigns', getCampaigns);
router.post('/campaigns', requireRole(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'MARKETING_EXEC']), createCampaign);
router.put('/campaigns/:id', requireRole(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'MARKETING_EXEC']), updateCampaign);
router.post('/campaigns/:id/sync', syncCampaignMetrics);

// Lead Automation & Follow-ups
router.get('/automation/rules', getRules);
router.post('/automation/rules', requireRole(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), createRule);
router.put('/automation/rules/:id/toggle', toggleRule);
router.delete('/automation/rules/:id', deleteRule);
router.get('/automation/follow-ups', getFollowUps);

// Reporting & PDF
router.get('/reports/summary', getReportSummary);
router.get('/reports/download-pdf', downloadPDFReport);
router.get('/reports/schedules', getReportSchedules);
router.post('/reports/schedules', createReportSchedule);

// Integrations Hub
router.get('/integrations', getIntegrations);
router.put('/integrations/:id', updateIntegration);
router.post('/integrations/:id/test', testIntegration);

// Team & Sales Rep Management
router.get('/team', getTeamMembers);
router.post('/team/invite', requireRole(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), inviteTeamMember);
router.put('/team/:id', requireRole(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), updateTeamMember);

// White-Label & Branding
router.get('/white-label', getBranding);
router.put('/white-label', requireRole(['SUPER_ADMIN', 'AGENCY_OWNER']), updateBranding);

export default router;
