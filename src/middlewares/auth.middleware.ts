import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    phone: string;
    role: string;
  };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

  if (!token) {
    res.status(401).json({ error: 'Accès non autorisé. Token manquant.' });
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET || 'wazashop-super-secret-key-2024', (err, user) => {
    if (err) {
      res.status(403).json({ error: 'Token invalide ou expiré.' });
      return;
    }

    req.user = user as AuthRequest['user'];
    next();
  });
};
