import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getProduct, listCategories, listProducts } from '../controllers/productsController.js';

const router = Router();
router.get('/categories', asyncHandler(listCategories));
router.get('/', asyncHandler(listProducts));
router.get('/:id', asyncHandler(getProduct));
export default router;
