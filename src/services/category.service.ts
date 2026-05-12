import { prisma } from '../lib/prisma';

export class CategoryService {
  // --- Global Categories (Read only for Merchants) ---
  static async getAllGlobalCategories() {
    return prisma.globalCategory.findMany({
      orderBy: { name: 'asc' }
    });
  }

  static async getGlobalCategoryById(id: string) {
    return prisma.globalCategory.findUnique({
      where: { id }
    });
  }

  // --- Merchant Categories (CRUD) ---
  static async getMerchantCategoriesByShop(shopId: string) {
    return prisma.merchantCategory.findMany({
      where: { shop_id: shopId },
      orderBy: { name: 'asc' }
    });
  }

  static async createMerchantCategory(shopId: string, name: string) {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    return prisma.merchantCategory.create({
      data: {
        shop_id: shopId,
        name,
        slug
      }
    });
  }

  static async deleteMerchantCategory(id: string, shopId: string) {
    return prisma.merchantCategory.delete({
      where: { id, shop_id: shopId }
    });
  }
}
