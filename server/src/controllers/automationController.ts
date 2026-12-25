import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import prisma from '../config/prisma';

export const getRules = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    if (!agencyId) {
      return res.status(400).json({ error: 'Agency context required' });
    }

    const rules = await prisma.automationRule.findMany({
      where: { agencyId },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ rules });
  } catch (error) {
    console.error('getRules error:', error);
    return res.status(500).json({ error: 'Failed to fetch automation rules' });
  }
};

export const createRule = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    if (!agencyId) {
      return res.status(400).json({ error: 'Agency context required' });
    }

    const { name, description, triggerType = 'LEAD_CREATED', conditions, actions } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Rule name is required' });
    }

    const rule = await prisma.automationRule.create({
      data: {
        agencyId,
        name,
        description,
        triggerType,
        conditions: conditions || { source: 'ALL', quality: 'ALL' },
        actions: actions || { sendWhatsApp: true, createFollowUp: true, followUpMinutes: 15 },
        isActive: true,
      },
    });

    return res.status(201).json({ rule });
  } catch (error) {
    console.error('createRule error:', error);
    return res.status(500).json({ error: 'Failed to create automation rule' });
  }
};

export const toggleRule = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.automationRule.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({ error: 'Rule not found' });
    }

    const updated = await prisma.automationRule.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });

    return res.json({ rule: updated });
  } catch (error) {
    console.error('toggleRule error:', error);
    return res.status(500).json({ error: 'Failed to toggle rule' });
  }
};

export const deleteRule = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.automationRule.delete({ where: { id } });
    return res.json({ success: true, message: 'Rule deleted successfully' });
  } catch (error) {
    console.error('deleteRule error:', error);
    return res.status(500).json({ error: 'Failed to delete rule' });
  }
};

export const getFollowUps = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    const userRole = req.user?.role;
    const userId = req.user?.id;

    const { status, type } = req.query;

    const where: any = {};
    if (agencyId) {
      where.agencyId = agencyId;
    }
    if (userRole === 'SALES_EXEC') {
      where.assignedUserId = userId;
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (type && type !== 'ALL') {
      where.type = type;
    }

    // Auto-update pending followups that passed their scheduled time as MISSED
    const now = new Date();
    await prisma.followUp.updateMany({
      where: {
        ...(agencyId ? { agencyId } : {}),
        status: 'PENDING',
        scheduledAt: { lt: now },
      },
      data: {
        status: 'MISSED',
      },
    });

    const followUps = await prisma.followUp.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            source: true,
            client: { select: { name: true } },
          },
        },
        assignedTo: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });

    // Count missed alerts
    const missedCount = followUps.filter((f) => f.status === 'MISSED').length;

    return res.json({ followUps, missedAlertsCount: missedCount });
  } catch (error) {
    console.error('getFollowUps error:', error);
    return res.status(500).json({ error: 'Failed to fetch follow-ups' });
  }
};
