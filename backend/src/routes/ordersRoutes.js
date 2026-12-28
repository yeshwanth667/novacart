import { Router } from 'express';
import { createOrder, listMyOrders } from '../controllers/ordersController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(requireAuth);
router.get('/', asyncHandler(listMyOrders));
router.post('/', asyncHandler(createOrder));
export default router;
