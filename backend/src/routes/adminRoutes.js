import { Router } from 'express';
import { updateOrderStatus } from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(requireAuth, requireAdmin);
router.patch('/orders/:id', asyncHandler(updateOrderStatus));
export default router;
