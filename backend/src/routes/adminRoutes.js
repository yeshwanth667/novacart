import { Router } from 'express';
import { listAllOrders, updateOrderStatus } from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(requireAuth, requireAdmin);
router.get('/orders', asyncHandler(listAllOrders));
router.patch('/orders/:id', asyncHandler(updateOrderStatus));
export default router;
