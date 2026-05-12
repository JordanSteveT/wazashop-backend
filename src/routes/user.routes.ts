import { Router, Response } from 'express';
import { UserService } from '../services/user.service';
import { authenticateToken, AuthRequest } from '../middlewares/auth.middleware';
import { upload } from '../utils/multer.config';

const router = Router();

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Récupère les informations du profil utilisateur connecté
 *     tags: [Utilisateur]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Succès
 */
router.get('/me', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const user = await UserService.getUserById(userId);
    
    if (!user) {
      res.status(404).json({ error: "Utilisateur non trouvé" });
      return;
    }
    
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/users/me:
 *   put:
 *     summary: Met à jour le profil utilisateur (Nom, Prénom, Email, Bio, Avatar)
 *     tags: [Utilisateur]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               bio:
 *                 type: string
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profil mis à jour avec succès
 */
router.put('/me', authenticateToken, upload.single('avatar'), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { firstName, lastName, email, bio } = req.body;
    const file = req.file;
    
    const updateData: any = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (email !== undefined) updateData.email = email;
    if (bio !== undefined) updateData.bio = bio;
    
    if (file) {
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      updateData.avatar_url = `${baseUrl}/uploads/${file.filename}`;
    }

    const updatedUser = await UserService.updateUser(userId, updateData);
    res.json(updatedUser);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
