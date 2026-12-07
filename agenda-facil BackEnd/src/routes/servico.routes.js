import { Router } from 'express';
import * as ctrl from '../controllers/servico.controller.js';
import { autenticar, autenticarOpcional, autorizar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { idParams } from '../validators/comum.js';
import { listarServicosQuery, servicoSchema } from '../validators/servico.js';

const router = Router();
// Públicas (admin, se autenticado, também enxerga inativos)
router.get('/', autenticarOpcional, validar({ query: listarServicosQuery }), ctrl.listar);
router.get('/:id', autenticarOpcional, validar({ params: idParams }), ctrl.obter);
// Somente admin
router.post('/', autenticar, autorizar('admin'), validar({ body: servicoSchema }), ctrl.criar);
router.put('/:id', autenticar, autorizar('admin'), validar({ params: idParams, body: servicoSchema }), ctrl.atualizar);
router.delete('/:id', autenticar, autorizar('admin'), validar({ params: idParams }), ctrl.excluir);
export default router;
