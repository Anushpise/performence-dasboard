import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/jwt';
import prisma from '../config/prisma';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    agencyId?: string | null;
    clientId?: string | null;
    firstName: string;
    lastName: string;
  };
  agencyId?: string;
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded: TokenPayload = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        agencyId: true,
        clientId: true,
        firstName: true,
        lastName: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'User is inactive or no longer exists.' });
    }

    req.user = user;
    
    // For agency-level users, ensure req.agencyId is set
    if (user.agencyId) {
      req.agencyId = user.agencyId;
    } else if (req.headers['x-tenant-agency-id'] && user.role === 'SUPER_ADMIN') {
      // Super admin can impersonate or switch between agency workspaces
      req.agencyId = req.headers['x-tenant-agency-id'] as string;
    }

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: Access restricted. Requires one of [${allowedRoles.join(', ')}]`,
      });
    }

    next();
  };
};

export const requireTenant = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.agencyId && req.user?.role !== 'SUPER_ADMIN') {
    return res.status(400).json({ error: 'Missing agency tenant context.' });
  }
  next();
};
