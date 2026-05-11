import { Router } from 'express';
import { ServicioController, servicioValidation } from '../controllers/servicioController';
import { authMiddleware } from '../middleware/auth';
import { roleMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

router.use(authMiddleware);

router.post('/', roleMiddleware(['administrador']), servicioValidation, validateRequest, ServicioController.crear);
router.get('/activos', ServicioController.listar);
router.get('/', ServicioController.listarTodos);
router.get('/:id', ServicioController.obtenerPorId);
router.put('/:id', roleMiddleware(['administrador']), ServicioController.actualizar);
router.delete('/:id', roleMiddleware(['administrador']), ServicioController.eliminar);

export default router;
