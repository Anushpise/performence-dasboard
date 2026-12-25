import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import prisma from '../config/prisma';

export const getBranding = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    if (!agencyId) return res.status(400).json({ error: 'Agency context required' });

    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        primaryColor: true,
        secondaryColor: true,
        tagline: true,
        website: true,
        plan: true,
        customDomain: true,
      },
    });

    if (!agency) return res.status(404).json({ error: 'Agency not found' });

    return res.json({ branding: agency });
  } catch (error) {
    console.error('getBranding error:', error);
    return res.status(500).json({ error: 'Failed to fetch branding' });
  }
};

export const updateBranding = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agencyId = req.agencyId;
    if (!agencyId) return res.status(400).json({ error: 'Agency context required' });

    const { name, logoUrl, primaryColor, secondaryColor, tagline, website, customDomain } = req.body;

    const updated = await prisma.agency.update({
      where: { id: agencyId },
      data: {
        name,
        logoUrl,
        primaryColor,
        secondaryColor,
        tagline,
        website,
        customDomain,
      },
    });

    return res.json({
      message: 'Branding and White-Label preferences updated successfully',
      branding: updated,
    });
  } catch (error) {
    console.error('updateBranding error:', error);
    return res.status(500).json({ error: 'Failed to update branding' });
  }
};
