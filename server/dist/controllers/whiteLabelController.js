"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateBranding = exports.getBranding = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const getBranding = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        if (!agencyId)
            return res.status(400).json({ error: 'Agency context required' });
        const agency = await prisma_1.default.agency.findUnique({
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
        if (!agency)
            return res.status(404).json({ error: 'Agency not found' });
        return res.json({ branding: agency });
    }
    catch (error) {
        console.error('getBranding error:', error);
        return res.status(500).json({ error: 'Failed to fetch branding' });
    }
};
exports.getBranding = getBranding;
const updateBranding = async (req, res) => {
    try {
        const agencyId = req.agencyId;
        if (!agencyId)
            return res.status(400).json({ error: 'Agency context required' });
        const { name, logoUrl, primaryColor, secondaryColor, tagline, website, customDomain } = req.body;
        const updated = await prisma_1.default.agency.update({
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
    }
    catch (error) {
        console.error('updateBranding error:', error);
        return res.status(500).json({ error: 'Failed to update branding' });
    }
};
exports.updateBranding = updateBranding;
