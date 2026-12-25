"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadEngine = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
class LeadEngine {
    /**
     * Process a newly captured lead, apply automation rules, round-robin assignment, and trigger alerts
     */
    static async processNewLead(input, triggeredByUserId) {
        const { agencyId, clientId, campaignId, firstName, lastName, email, phone, company, source = 'META_ADS', quality = 'WARM', status = 'NEW', dealValue = 0, utmSource, utmMedium, utmCampaign, customFields, } = input;
        let assignedUserId = input.assignedUserId;
        // 1. Fetch active sales reps in this agency for round-robin if not pre-assigned
        if (!assignedUserId) {
            const salesReps = await prisma_1.default.user.findMany({
                where: {
                    agencyId,
                    role: { in: ['SALES_EXEC', 'AGENCY_MANAGER', 'AGENCY_OWNER'] },
                    isActive: true,
                },
                include: {
                    assignedLeads: {
                        select: { id: true },
                    },
                },
            });
            if (salesReps.length > 0) {
                // Round-robin / Least loaded agent assignment
                salesReps.sort((a, b) => a.assignedLeads.length - b.assignedLeads.length);
                assignedUserId = salesReps[0].id;
            }
        }
        // 2. Create the Lead
        const lead = await prisma_1.default.lead.create({
            data: {
                agencyId,
                clientId,
                campaignId,
                assignedUserId,
                firstName,
                lastName,
                email,
                phone,
                company,
                source,
                quality,
                status,
                dealValue,
                utmSource,
                utmMedium,
                utmCampaign,
                customFields: customFields || {},
            },
            include: {
                client: true,
                campaign: true,
                assignedTo: {
                    select: { id: true, firstName: true, lastName: true, email: true, phone: true },
                },
            },
        });
        // 3. Create initial activity log
        await prisma_1.default.leadActivity.create({
            data: {
                agencyId,
                leadId: lead.id,
                userId: triggeredByUserId || assignedUserId,
                type: 'SYSTEM_AUTOMATION',
                title: `Lead captured via ${source.replace('_', ' ')}`,
                description: `Source: ${source} | Campaign: ${lead.campaign?.name || 'Direct'} | Initial Quality: ${quality}`,
                metadata: {
                    source,
                    campaign: lead.campaign?.name,
                    utmSource,
                    utmCampaign,
                },
            },
        });
        if (assignedUserId && lead.assignedTo) {
            await prisma_1.default.leadActivity.create({
                data: {
                    agencyId,
                    leadId: lead.id,
                    userId: triggeredByUserId,
                    type: 'ASSIGNMENT',
                    title: `Assigned to ${lead.assignedTo.firstName} ${lead.assignedTo.lastName}`,
                    description: `Automatic rule assignment based on agency round-robin distribution`,
                },
            });
        }
        // 4. Check & Execute Automation Rules for LEAD_CREATED
        const rules = await prisma_1.default.automationRule.findMany({
            where: {
                agencyId,
                isActive: true,
                triggerType: 'LEAD_CREATED',
            },
        });
        for (const rule of rules) {
            try {
                const conditions = rule.conditions;
                const actions = rule.actions;
                // Condition matching
                let matches = true;
                if (conditions?.source && conditions.source !== 'ALL' && conditions.source !== lead.source) {
                    matches = false;
                }
                if (conditions?.quality && conditions.quality !== 'ALL' && conditions.quality !== lead.quality) {
                    matches = false;
                }
                if (matches) {
                    // Action 1: Create immediate follow-up task
                    if (actions?.createFollowUp) {
                        const minutes = actions.followUpMinutes || 30;
                        const scheduledAt = new Date(Date.now() + minutes * 60 * 1000);
                        await prisma_1.default.followUp.create({
                            data: {
                                agencyId,
                                leadId: lead.id,
                                assignedUserId: lead.assignedUserId || (await this.getDefaultRep(agencyId)),
                                title: actions.followUpTitle || `Immediate Call: ${lead.firstName} (${lead.source})`,
                                description: `Automated SLA reminder: Reach out within ${minutes} minutes of lead generation.`,
                                type: 'CALL',
                                scheduledAt,
                                status: 'PENDING',
                            },
                        });
                        await prisma_1.default.leadActivity.create({
                            data: {
                                agencyId,
                                leadId: lead.id,
                                type: 'SYSTEM_AUTOMATION',
                                title: `Auto-scheduled ${actions.followUpTitle || 'Follow-up Call'}`,
                                description: `Follow-up set for ${scheduledAt.toLocaleTimeString()} via Automation Rule: "${rule.name}"`,
                            },
                        });
                    }
                    // Action 2: Simulate WhatsApp notification dispatch
                    if (actions?.sendWhatsApp) {
                        await prisma_1.default.leadActivity.create({
                            data: {
                                agencyId,
                                leadId: lead.id,
                                type: 'WHATSAPP',
                                title: 'WhatsApp Instant Notification Sent',
                                description: `Automated greeting & brochure link dispatched to ${lead.phone || lead.email}`,
                                metadata: {
                                    provider: 'WhatsApp Cloud API',
                                    status: 'DELIVERED',
                                    template: 'lead_welcome_v1',
                                },
                            },
                        });
                    }
                    // Action 3: Simulate Email notification dispatch
                    if (actions?.sendEmail) {
                        await prisma_1.default.leadActivity.create({
                            data: {
                                agencyId,
                                leadId: lead.id,
                                type: 'EMAIL',
                                title: 'Email Intro Dispatched',
                                description: `Welcome email with pitch deck sent to ${lead.email}`,
                                metadata: {
                                    status: 'SENT',
                                    subject: `Thank you for your interest - ${lead.client.name}`,
                                },
                            },
                        });
                    }
                    // Update rule execution stats
                    await prisma_1.default.automationRule.update({
                        where: { id: rule.id },
                        data: {
                            executionCount: { increment: 1 },
                            lastExecutedAt: new Date(),
                        },
                    });
                }
            }
            catch (err) {
                console.error('Error executing automation rule', rule.id, err);
            }
        }
        // 5. Update Campaign conversion / lead counter if linked
        if (campaignId) {
            await prisma_1.default.campaign.update({
                where: { id: campaignId },
                data: {
                    conversions: { increment: 1 },
                },
            });
        }
        return lead;
    }
    static async getDefaultRep(agencyId) {
        const user = await prisma_1.default.user.findFirst({
            where: { agencyId, isActive: true },
            select: { id: true },
        });
        return user?.id || '';
    }
}
exports.LeadEngine = LeadEngine;
