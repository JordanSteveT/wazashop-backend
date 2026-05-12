import { Router, Response } from 'express';
import { AiService } from '../services/ai.service';
import { authenticateToken, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/ai/generate-description:
 *   post:
 *     summary: Génère une description marketing automatique via Gemini
 *     tags: [IA]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - price
 *             properties:
 *               title:
 *                 type: string
 *               price:
 *                 type: integer
 *               category:
 *                 type: string
 *               attributes:
 *                 type: object
 *     responses:
 *       200:
 *         description: Description générée
 */
router.post('/generate-description', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { title, price, category, attributes } = req.body;
    
    if (!title || !price) {
      return res.status(400).json({ error: "Titre et prix sont requis pour générer une description." });
    }

    const description = await AiService.generateDescription({
      title,
      price: parseInt(price, 10),
      category,
      attributes
    });

    res.json({ description });
  } catch (error: any) {
    console.error("AI Error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
