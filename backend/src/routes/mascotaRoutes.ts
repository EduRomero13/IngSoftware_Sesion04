import { Router } from 'express';
import { MascotaController, mascotaValidation } from '../controllers/mascotaController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

router.use(authMiddleware);

router.post('/', mascotaValidation, validateRequest, MascotaController.crear);
router.get('/cliente/:clienteId', MascotaController.obtenerPorCliente);
router.get('/:id', MascotaController.obtenerPorId);
router.put('/:id', MascotaController.actualizar);
router.delete('/:id', MascotaController.eliminar);

export default router;
