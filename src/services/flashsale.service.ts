import { prisma } from '../lib/prisma';
import { v4 as uuidv4 } from 'uuid';

export class FlashSaleService {
  static async createFlashSale(shopId: string, name: string, discountPct: number, durationHours: number) {
    const code = uuidv4().substring(0, 8); // Lien court
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + durationHours);

    return prisma.flashSale.create({
      data: {
        shop_id: shopId,
        name,
        discount_pct: discountPct,
        code,
        expiresAt,
      }
    });
  }

  static async getFlashSalesByShop(shopId: string) {
    return prisma.flashSale.findMany({
      where: { shop_id: shopId },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getFlashSaleByCode(code: string) {
    const sale = await prisma.flashSale.findUnique({
      where: { code },
      include: { shop: true }
    });

    if (!sale) return null;
    
    // Check if expired or inactive
    if (!sale.isActive || sale.expiresAt < new Date()) {
      return { ...sale, isExpired: true };
    }

    return { ...sale, isExpired: false };
  }

  static async toggleActive(id: string, shopId: string, isActive: boolean) {
    return prisma.flashSale.updateMany({
      where: { id, shop_id: shopId },
      data: { isActive }
    });
  }
}
