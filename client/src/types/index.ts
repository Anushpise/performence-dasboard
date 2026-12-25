export type UserRole =
  | 'SUPER_ADMIN'
  | 'AGENCY_OWNER'
  | 'AGENCY_MANAGER'
  | 'MARKETING_EXEC'
  | 'SALES_EXEC'
  | 'CLIENT';

export type LeadSource =
  | 'META_ADS'
  | 'GOOGLE_ADS'
  | 'WEBSITE'
  | 'API_WEBHOOK'
  | 'MANUAL'
  | 'REFERRAL';

export type LeadQuality = 'HOT' | 'WARM' | 'COLD';

export type LeadStatus =
  | 'NEW'
  | 'QUALIFIED'
  | 'CONTACTED'
  | 'IN_PROGRESS'
  | 'CONVERTED'
  | 'LOST';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  agencyId?: string | null;
  clientId?: string | null;
  agency?: Agency;
  client?: Client;
}

export interface Agency {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  tagline?: string;
  website?: string;
  plan: string;
  customDomain?: string;
}

export interface Client {
  id: string;
  name: string;
  companyName: string;
  email: string;
  phone?: string;
  industry?: string;
  website?: string;
  currency: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  portalAccessEnabled: boolean;
  campaignsCount?: number;
  leadsCount?: number;
  totalSpent?: number;
  totalBudget?: number;
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  platform: 'META' | 'GOOGLE' | 'WEBSITE_FORM' | 'LINKEDIN' | 'TIKTOK' | 'CUSTOM_API';
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  budget: number;
  spent: number;
  currency: string;
  startDate?: string;
  endDate?: string;
  cplTarget?: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  leadCount?: number;
  cpl?: number;
  client?: { id: string; name: string };
  createdAt: string;
}

export interface Lead {
  id: string;
  agencyId: string;
  clientId: string;
  campaignId?: string;
  assignedUserId?: string;
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  company?: string;
  source: LeadSource;
  quality: LeadQuality;
  status: LeadStatus;
  dealValue: number;
  lostReason?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  customFields?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  client?: { id: string; name: string };
  campaign?: { id: string; name: string; platform: string };
  assignedTo?: { id: string; firstName: string; lastName: string; email: string };
  activities?: LeadActivity[];
  followUps?: FollowUp[];
}

export interface LeadActivity {
  id: string;
  leadId: string;
  userId?: string;
  type: 'NOTE' | 'CALL' | 'EMAIL' | 'WHATSAPP' | 'STATUS_CHANGE' | 'ASSIGNMENT' | 'SYSTEM_AUTOMATION';
  title: string;
  description?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface FollowUp {
  id: string;
  leadId: string;
  assignedUserId: string;
  title: string;
  description?: string;
  type: 'CALL' | 'EMAIL' | 'WHATSAPP' | 'MEETING' | 'OTHER';
  scheduledAt: string;
  completedAt?: string;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'MISSED';
  lead?: {
    id: string;
    firstName: string;
    lastName?: string;
    email: string;
    phone?: string;
    source: string;
    client?: { name: string };
  };
  assignedTo?: { id: string; firstName: string; lastName: string };
}

export interface AutomationRule {
  id: string;
  name: string;
  description?: string;
  triggerType: 'LEAD_CREATED' | 'STATUS_CHANGED' | 'FOLLOWUP_MISSED' | 'QUALITY_SCORE_HOT';
  conditions: any;
  actions: any;
  isActive: boolean;
  executionCount: number;
  lastExecutedAt?: string;
  createdAt: string;
}

export interface Integration {
  id: string;
  provider: 'META_ADS' | 'GOOGLE_ADS' | 'WHATSAPP_CLOUD' | 'WEBHOOK';
  name: string;
  accountId?: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'ERROR';
  lastSyncAt?: string;
  config?: Record<string, any>;
}

export interface DashboardMetrics {
  totalLeads: number;
  adSpend: number;
  qualifiedLeads: number;
  conversions: number;
  revenue: number;
  cpl: number;
  conversionRate: number;
  roas: number;
  pendingFollowUps: number;
  missedFollowUps: number;
}
