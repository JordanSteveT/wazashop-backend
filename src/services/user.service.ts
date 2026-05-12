import { prisma } from '../lib/prisma';

export class UserService {
  static async getUserById(id: string) {
    return prisma.user.findUnique({
      where: { id }
    });
  }

  static async updateUser(id: string, data: { firstName?: string, lastName?: string, email?: string, bio?: string, avatar_url?: string }) {
    return prisma.user.update({
      where: { id },
      data
    });
  }
}
