import { Router } from 'express';
import * as ctrl from '../controllers/agendamento.controller.js';
import { autenticar, autorizar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import {
  atualizarAgendamentoSchema,
  criarAgendamentoSchema,
  listarAgendamentosQuery,
  statusSchema,
} from '../validators/agendamento.js';
import { idParams } from '../validators/comum.js';

const router = Router();
router.use(autenticar); // todas as rotas exigem login

router.get('/', validar({ query: listarAgendamentosQuery }), ctrl.listar);
router.get('/:id', validar({ params: idParams }), ctrl.obter);
router.post('/', validar({ body: criarAgendamentoSchema }), ctrl.criar);
router.put('/:id', validar({ params: idParams, body: atualizarAgendamentoSchema }), ctrl.atualizar);
router.put('/:id/status', autorizar('admin'), validar({ params: idParams, body: statusSchema }), ctrl.alterarStatus);
router.delete('/:id', validar({ params: idParams }), ctrl.cancelar);
export default router;
