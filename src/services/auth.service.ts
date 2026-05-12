import { createClient } from 'redis';
import { prisma } from '../lib/prisma';
import jwt from 'jsonwebtoken';
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));
redisClient.connect();

export class AuthService {
  /**
   * Generates an OTP, stores it in Redis and "sends" it (simulation)
   */
  static async requestOtp(phone: string) {
    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store in Redis with a 5 minutes TTL
    await redisClient.setEx(`otp:${phone}`, 300, otp);
    
    // In production, we would call the WhatsApp Meta API here
    console.log(`[SIMULATION WHATSAPP] Le code OTP pour ${phone} est : ${otp}`);
    
    return { success: true, message: "Code OTP généré et envoyé" };
  }

  /**
   * Verifies the OTP, creates user if not exists, and returns JWT
   */
  static async verifyOtp(phone: string, otp: string) {
    const storedOtp = await redisClient.get(`otp:${phone}`);
    
    if (!storedOtp || storedOtp !== otp) {
      throw new Error("Code OTP invalide ou expiré");
    }
    
    // OTP is valid, remove it from Redis
    await redisClient.del(`otp:${phone}`);
    
    // Find or Create the User in PostgreSQL
    let user = await prisma.user.findUnique({
      where: { phone }
    });
    
    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          role: 'MERCHANT' // Default role
        }
      });
    }
    
    // Generate JWT
    const token = jwt.sign(
      { id: user.id, phone: user.phone, role: user.role },
      process.env.JWT_SECRET || 'wazashop-super-secret-key-2024',
      { expiresIn: '30d' } // Session de 30 jours (No-Password approach)
    );
    
    return { success: true, token, user };
  }
}
