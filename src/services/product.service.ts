import { prisma } from '../lib/prisma';

export class ProductService {
  static async createProduct(
    shopId: string, 
    title: string, 
    pricePublic: number, 
    priceFloor: number, 
    stock: number, 
    mediaUrls: string[],
    globalCategoryId?: string,
    merchantCategoryId?: string,
    attributes: any = {},
    description?: string
  ) {
    return prisma.product.create({
      data: {
        shop_id: shopId,
        title,
        description,
        price_public: pricePublic,
        price_floor: priceFloor,
        stock,
        media_urls: mediaUrls,
        global_category_id: globalCategoryId,
        merchant_category_id: merchantCategoryId,
        attributes
      }
    });
  }

  static async getProductById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        globalCategory: true,
        merchantCategory: true
      }
    });
  }

  static async getProductsByShop(shopId: string) {
    return prisma.product.findMany({
      where: { shop_id: shopId },
      include: {
        globalCategory: true,
        merchantCategory: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async updateProduct(
    id: string,
    shopId: string,
    data: any
  ) {
    return prisma.product.update({
      where: { id, shop_id: shopId },
      data
    });
  }

  static async deleteProduct(id: string, shopId: string) {
    return prisma.product.delete({
      where: { id, shop_id: shopId }
    });
  }
}
