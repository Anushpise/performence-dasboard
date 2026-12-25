"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const dashboardController_1 = require("../controllers/dashboardController");
const leadController_1 = require("../controllers/leadController");
const clientController_1 = require("../controllers/clientController");
const campaignController_1 = require("../controllers/campaignController");
const automationController_1 = require("../controllers/automationController");
const reportController_1 = require("../controllers/reportController");
const integrationController_1 = require("../controllers/integrationController");
const webhookController_1 = require("../controllers/webhookController");
const teamController_1 = require("../controllers/teamController");
const whiteLabelController_1 = require("../controllers/whiteLabelController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// --- Public Auth & Demo Routes ---
router.post('/auth/login', authController_1.login);
router.post('/auth/register', authController_1.registerAgency);
router.get('/auth/demo-accounts', authController_1.getDemoAccounts);
// --- Public Webhooks & Simulator ---
router.all('/webhooks/meta', webhookController_1.handleMetaWebhook);
router.post('/webhooks/google', webhookController_1.handleGoogleWebhook);
router.post('/webhooks/simulate-lead', webhookController_1.simulateIncomingLead);
// --- Protected Routes (JWT required) ---
router.use(auth_1.authenticate);
// Current User & Profile
router.get('/auth/me', authController_1.getCurrentUser);
// Dashboard
router.get('/dashboard/stats', dashboardController_1.getDashboardStats);
// Lead Management
router.get('/leads', leadController_1.getLeads);
router.get('/leads/:id', leadController_1.getLeadById);
router.post('/leads', leadController_1.createLead);
router.put('/leads/:id', leadController_1.updateLead);
router.post('/leads/:id/assign', leadController_1.assignLead);
router.post('/leads/:id/activities', leadController_1.addLeadActivity);
router.post('/leads/:id/follow-ups', leadController_1.createFollowUp);
router.put('/follow-ups/:followUpId', leadController_1.updateFollowUp);
// Client Management
router.get('/clients', clientController_1.getClients);
router.get('/clients/:id', clientController_1.getClientById);
router.post('/clients', (0, auth_1.requireRole)(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), clientController_1.createClient);
router.put('/clients/:id', (0, auth_1.requireRole)(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), clientController_1.updateClient);
// Campaign Performance
router.get('/campaigns', campaignController_1.getCampaigns);
router.post('/campaigns', (0, auth_1.requireRole)(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'MARKETING_EXEC']), campaignController_1.createCampaign);
router.put('/campaigns/:id', (0, auth_1.requireRole)(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'MARKETING_EXEC']), campaignController_1.updateCampaign);
router.post('/campaigns/:id/sync', campaignController_1.syncCampaignMetrics);
// Lead Automation & Follow-ups
router.get('/automation/rules', automationController_1.getRules);
router.post('/automation/rules', (0, auth_1.requireRole)(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), automationController_1.createRule);
router.put('/automation/rules/:id/toggle', automationController_1.toggleRule);
router.delete('/automation/rules/:id', automationController_1.deleteRule);
router.get('/automation/follow-ups', automationController_1.getFollowUps);
// Reporting & PDF
router.get('/reports/summary', reportController_1.getReportSummary);
router.get('/reports/download-pdf', reportController_1.downloadPDFReport);
router.get('/reports/schedules', reportController_1.getReportSchedules);
router.post('/reports/schedules', reportController_1.createReportSchedule);
// Integrations Hub
router.get('/integrations', integrationController_1.getIntegrations);
router.put('/integrations/:id', integrationController_1.updateIntegration);
router.post('/integrations/:id/test', integrationController_1.testIntegration);
// Team & Sales Rep Management
router.get('/team', teamController_1.getTeamMembers);
router.post('/team/invite', (0, auth_1.requireRole)(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), teamController_1.inviteTeamMember);
router.put('/team/:id', (0, auth_1.requireRole)(['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER']), teamController_1.updateTeamMember);
// White-Label & Branding
router.get('/white-label', whiteLabelController_1.getBranding);
router.put('/white-label', (0, auth_1.requireRole)(['SUPER_ADMIN', 'AGENCY_OWNER']), whiteLabelController_1.updateBranding);
exports.default = router;
