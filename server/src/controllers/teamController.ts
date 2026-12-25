import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import prisma from '../config/prisma';
import { hashPassword } from '../utils/jwt';
import { Role } from '@prisma/client';

export const getTeamMembers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    if (!agencyId && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(400).json({ error: 'Agency context required' });
    }

    const users = await prisma.user.findMany({
      where: {
        ...(agencyId ? { agencyId } : {}),
        role: { not: 'CLIENT' },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        assignedLeads: {
          select: { id: true, status: true, dealValue: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const enriched = users.map((u) => {
      const totalLeads = u.assignedLeads.length;
      const converted = u.assignedLeads.filter((l) => l.status === 'CONVERTED').length;
      const totalRevenue = u.assignedLeads
        .filter((l) => l.status === 'CONVERTED')
        .reduce((sum, l) => sum + (l.dealValue || 0), 0);
      const conversionRate = totalLeads > 0 ? (converted / totalLeads) * 100 : 0;

      return {
        id: u.id,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        phone: u.phone,
        role: u.role,
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt,
        leadsAssigned: totalLeads,
        conversions: converted,
        conversionRate: parseFloat(conversionRate.toFixed(1)),
        revenueGenerated: totalRevenue,
      };
    });

    return res.json({ team: enriched });
  } catch (error) {
    console.error('getTeamMembers error:', error);
    return res.status(500).json({ error: 'Failed to fetch team members' });
  }
};

export const inviteTeamMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    if (!agencyId) return res.status(400).json({ error: 'Agency context required' });

    const { firstName, lastName, email, role = 'SALES_EXEC', phone, password = 'Password@123' } = req.body;

    if (!firstName || !email) {
      return res.status(400).json({ error: 'First name and email are required' });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const passwordHash = await hashPassword(password);

    const newUser = await prisma.user.create({
      data: {
        agencyId,
        firstName,
        lastName: lastName || '',
        email: email.toLowerCase(),
        phone,
        role: role as Role,
        passwordHash,
      },
    });

    return res.status(201).json({
      message: 'Team member added successfully',
      user: {
        id: newUser.id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('inviteTeamMember error:', error);
    return res.status(500).json({ error: 'Failed to invite team member' });
  }
};

export const updateTeamMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { role, isActive, phone } = req.body;

    const data: any = {};
    if (role) data.role = role;
    if (isActive !== undefined) data.isActive = isActive;
    if (phone) data.phone = phone;

    const updated = await prisma.user.update({
      where: { id },
      data,
    });

    return res.json({ user: updated });
  } catch (error) {
    console.error('updateTeamMember error:', error);
    return res.status(500).json({ error: 'Failed to update team member' });
  }
};
