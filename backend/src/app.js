import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import productsRoutes from './routes/productsRoutes.js';
import { asyncHandler } from './utils/asyncHandler.js';
import { listCategories } from './controllers/productsController.js';
import authRoutes from './routes/authRoutes.js';
import ordersRoutes from './routes/ordersRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: config.clientOrigins, credentials: false }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_request, response) => response.json({ ok: true, name: 'NovaCart API' }));
app.use('/api/products', productsRoutes);
app.get('/api/categories', asyncHandler(listCategories));
app.use('/api/auth', authRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/admin', adminRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
