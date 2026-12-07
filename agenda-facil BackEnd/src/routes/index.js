import { Router } from 'express';
import agendamentoRoutes from './agendamento.routes.js';
import authRoutes from './auth.routes.js';
import servicoRoutes from './servico.routes.js';

const router = Router();
router.use('/auth', authRoutes);
router.use('/servicos', servicoRoutes);
router.use('/agendamentos', agendamentoRoutes);
export default router;
