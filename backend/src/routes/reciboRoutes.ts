import { Router } from 'express';
import { ReciboController } from '../controllers/reciboController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.post('/', ReciboController.crear);
router.get('/cliente/:clienteId', ReciboController.listarPorCliente);
router.get('/:id', ReciboController.obtenerPorId);
router.post('/:id/pago', ReciboController.registrarPago);

export default router;
