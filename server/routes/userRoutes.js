import { Router } from 'express';
import { getProfile, updateProfile, uploadAvatar } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { avatarUpload } from '../middleware/upload.js';

const router = Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/profile/avatar', avatarUpload.single('avatar'), uploadAvatar);

export default router;
