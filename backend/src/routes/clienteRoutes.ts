import { Router } from 'express';
import { ClienteController, clienteValidation } from '../controllers/clienteController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

router.use(authMiddleware);

router.post('/', clienteValidation, validateRequest, ClienteController.crear);
router.get('/buscar', ClienteController.buscar);
router.get('/', ClienteController.listar);
router.get('/:id', ClienteController.obtenerPorId);
router.put('/:id', ClienteController.actualizar);
router.delete('/:id', ClienteController.eliminar);

export default router;
