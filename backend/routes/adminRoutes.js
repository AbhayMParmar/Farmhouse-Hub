import express from 'express';
import { 
  getAdminStats, 
  getAllFarmhouses, 
  getAllUsers, 
  getAllOwners,
  deleteUser,
  deleteOwner
} from '../controllers/adminControllers.js';

const router = express.Router();

router.get('/stats', getAdminStats);
router.get('/farmhouses', getAllFarmhouses);
router.get('/users', getAllUsers);
router.get('/owners', getAllOwners);
router.delete('/users/:userId', deleteUser);
router.delete('/owners/:ownerId', deleteOwner);

export default router;