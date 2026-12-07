import { Router } from 'express';
import authRoutes from './auth.routes.js';
import servicoRoutes from './servico.routes.js';

const router = Router();
router.use('/auth', authRoutes);
router.use('/servicos', servicoRoutes);
export default router;
