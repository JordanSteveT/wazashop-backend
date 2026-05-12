import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

/**
 * @swagger
 * /api/public/shops/{slug}:
 *   get:
 *     summary: Récupère les infos publiques d'une boutique par son slug
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Succès
 *       404:
 *         description: Boutique non trouvée
 */
router.get('/shops/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const shop = await prisma.shop.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        logoUrl: true,
        bannerUrl: true,
        whatsappBusiness: true,
        address: true,
        preferences: true,
        delivery_config_json: true,
        currency: true
      }
    });

    if (!shop) {
      res.status(404).json({ error: "Boutique non trouvée" });
      return;
    }

    res.json(shop);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/public/shops/{slug}/products:
 *   get:
 *     summary: Récupère le catalogue de produits d'une boutique
 *     tags: [Public]
 */
router.get('/shops/:slug/products', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const products = await prisma.product.findMany({
      where: { 
        shop: { slug }
      },
      select: {
        id: true,
        title: true,
        description: true,
        price_public: true,
        media_urls: true,
        stock: true,
        attributes: true,
        merchant_category_id: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(products);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/public/products/{id}:
 *   get:
 *     summary: Détails d'un produit spécifique
 *     tags: [Public]
 */
router.get('/products/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        shop: {
          select: {
            name: true,
            whatsappBusiness: true,
            logoUrl: true,
            slug: true
          }
        }
      }
    });

    if (!product) {
       res.status(404).json({ error: "Produit non trouvé" });
       return;
    }

    // Sécurité : Ne jamais renvoyer le price_floor au client public
    const { price_floor, ...publicProduct } = product as any;
    res.json(publicProduct);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/public/negotiate:
 *   post:
 *     summary: Vérifie si une offre de prix est acceptable
 *     tags: [Public]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId:
 *                 type: string
 *               offeredPrice:
 *                 type: number
 */
router.post('/negotiate', async (req: Request, res: Response) => {
  try {
    const { productId, offeredPrice } = req.body;
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { price_floor: true, price_public: true }
    });

    if (!product) {
      res.status(404).json({ error: "Produit non trouvé" });
      return;
    }

    const isAccepted = offeredPrice >= product.price_floor;
    const saving = product.price_public - offeredPrice;

    res.json({ 
      accepted: isAccepted,
      message: isAccepted ? "Offre acceptée !" : "Cette offre est trop basse.",
      saving: isAccepted ? saving : 0
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
