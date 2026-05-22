import { Router, Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

const router = Router();

/**
 * @swagger
 * /api/auth/request-otp:
 *   post:
 *     summary: Demande un code OTP (One-Time Password) pour un numéro de téléphone
 *     description: Génère un code à 6 chiffres, le stocke dans Redis avec une validité de 5 minutes, et l'affiche dans la console (simulation d'envoi WhatsApp).
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "+237699572790"
 *                 description: Numéro de téléphone au format E.164
 *     responses:
 *       200:
 *         description: OTP généré avec succès
 *       400:
 *         description: Requête invalide (numéro manquant)
 *       500:
 *         description: Erreur serveur
 */
router.post('/request-otp', async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      res.status(400).json({ error: "Numéro de téléphone requis" });
      return;
    }
    const result = await AuthService.requestOtp(phone);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     summary: Vérifie le code OTP et connecte l'utilisateur
 *     description: Compare le code OTP fourni avec celui stocké dans Redis. S'il est valide, retourne un token JWT de session (validité 30 jours) et les informations de l'utilisateur. Si l'utilisateur n'existe pas, il est créé.
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *               - otp
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "+237699572790"
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Authentification réussie
 *       400:
 *         description: Code OTP invalide ou expiré
 */
router.post('/verify-otp', async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      res.status(400).json({ error: "Numéro de téléphone et code OTP requis" });
      return;
    }
    const result = await AuthService.verifyOtp(phone, otp);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
