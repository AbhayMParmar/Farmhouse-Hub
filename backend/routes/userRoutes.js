import express from 'express';
import { registerUser, loginUser, myProfile, logoutUser, createAdminUser } from '../controllers/userControllers.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', myProfile);
router.post('/logout', logoutUser);
router.post('/create-admin', createAdminUser);

export default router;