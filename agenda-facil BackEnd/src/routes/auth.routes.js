import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { autenticar } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { loginSchema, registerSchema } from '../validators/auth.js';

const router = Router();
router.post('/register', validar({ body: registerSchema }), ctrl.register);
router.post('/login', validar({ body: loginSchema }), ctrl.login);
router.get('/me', autenticar, ctrl.me);
export default router;
