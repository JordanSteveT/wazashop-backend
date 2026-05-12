import { Router, Response } from 'express';
import { CategoryService } from '../services/category.service';
import { ShopService } from '../services/shop.service';
import { authenticateToken, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/categories/global:
 *   get:
 *     summary: Liste les catégories globales (système)
 *     tags: [Catégorie]
 *     responses:
 *       200:
 *         description: Liste des catégories globales
 */
router.get('/global', async (req, res) => {
  try {
    const categories = await CategoryService.getAllGlobalCategories();
    res.json(categories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/categories/mine:
 *   get:
 *     summary: Liste les catégories privées du marchand
 *     tags: [Catégorie]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des catégories privées
 */
router.get('/mine', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const shop = await ShopService.getShopByUser(userId);
    if (!shop) return res.status(404).json({ error: "Shop not found" });

    const categories = await CategoryService.getMerchantCategoriesByShop(shop.id);
    res.json(categories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/categories/mine:
 *   post:
 *     summary: Crée une nouvelle catégorie privée
 *     tags: [Catégorie]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Catégorie créée
 */
router.post('/mine', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    const shop = await ShopService.getShopByUser(userId);
    if (!shop) return res.status(404).json({ error: "Shop not found" });

    const category = await CategoryService.createMerchantCategory(shop.id, name);
    res.status(201).json(category);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/categories/mine/{id}:
 *   delete:
 *     summary: Supprime une catégorie privée
 *     tags: [Catégorie]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Catégorie supprimée
 */
router.delete('/mine/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const shop = await ShopService.getShopByUser(userId);
    if (!shop) return res.status(404).json({ error: "Shop not found" });

    await CategoryService.deleteMerchantCategory(req.params.id, shop.id);
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
