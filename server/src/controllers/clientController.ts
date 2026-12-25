import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import prisma from '../config/prisma';
import { hashPassword } from '../utils/jwt';

export const getClients = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    const userRole = req.user?.role;
    const clientId = req.user?.clientId;

    const where: any = {};
    if (agencyId) {
      where.agencyId = agencyId;
    }
    if (userRole === 'CLIENT' && clientId) {
      where.id = clientId;
    }

    const clients = await prisma.client.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            campaigns: true,
            leads: true,
            users: true,
          },
        },
        campaigns: {
          select: { spent: true, budget: true, status: true },
        },
      },
    });

    const enriched = clients.map((c) => {
      const totalSpent = c.campaigns.reduce((sum, camp) => sum + camp.spent, 0);
      const totalBudget = c.campaigns.reduce((sum, camp) => sum + camp.budget, 0);
      return {
        id: c.id,
        name: c.name,
        companyName: c.companyName,
        email: c.email,
        phone: c.phone,
        industry: c.industry,
        website: c.website,
        currency: c.currency,
        status: c.status,
        portalAccessEnabled: c.portalAccessEnabled,
        campaignsCount: c._count.campaigns,
        leadsCount: c._count.leads,
        totalSpent,
        totalBudget,
        createdAt: c.createdAt,
      };
    });

    return res.json({ clients: enriched });
  } catch (error) {
    console.error('getClients error:', error);
    return res.status(500).json({ error: 'Failed to fetch clients' });
  }
};

export const getClientById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        campaigns: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: { select: { leads: true } },
          },
        },
        users: {
          select: { id: true, firstName: true, lastName: true, email: true, role: true, lastLoginAt: true },
        },
        _count: { select: { leads: true } },
      },
    });

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    return res.json({ client });
  } catch (error) {
    console.error('getClientById error:', error);
    return res.status(500).json({ error: 'Failed to fetch client details' });
  }
};

export const createClient = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    if (!agencyId) {
      return res.status(400).json({ error: 'Agency context required' });
    }

    const {
      name,
      companyName,
      email,
      phone,
      website,
      industry,
      currency = 'USD',
      createPortalUser,
      clientUserPassword,
    } = req.body;

    if (!name || !companyName || !email) {
      return res.status(400).json({ error: 'Client Name, Company Name and Email are required' });
    }

    const client = await prisma.$transaction(async (tx) => {
      const newClient = await tx.client.create({
        data: {
          agencyId,
          name,
          companyName,
          email,
          phone,
          website,
          industry,
          currency,
          portalAccessEnabled: Boolean(createPortalUser),
        },
      });

      // Optionally create client portal login
      if (createPortalUser && clientUserPassword) {
        const passwordHash = await hashPassword(clientUserPassword);
        await tx.user.create({
          data: {
            agencyId,
            clientId: newClient.id,
            email: email.toLowerCase(),
            firstName: name.split(' ')[0] || name,
            lastName: name.split(' ')[1] || 'Client',
            passwordHash,
            role: 'CLIENT',
          },
        });
      }

      return newClient;
    });

    return res.status(201).json({ client });
  } catch (error) {
    console.error('createClient error:', error);
    return res.status(500).json({ error: 'Failed to create client' });
  }
};

export const updateClient = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, companyName, email, phone, website, industry, status, portalAccessEnabled } = req.body;

    const client = await prisma.client.update({
      where: { id },
      data: {
        name,
        companyName,
        email,
        phone,
        website,
        industry,
        status,
        portalAccessEnabled,
      },
    });

    return res.json({ client });
  } catch (error) {
    console.error('updateClient error:', error);
    return res.status(500).json({ error: 'Failed to update client' });
  }
};
