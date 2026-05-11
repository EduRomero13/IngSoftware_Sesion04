import { Router } from 'express';
import { CitaController, citaValidation } from '../controllers/citaController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

router.use(authMiddleware);

router.post('/', citaValidation, validateRequest, CitaController.crear);
router.get('/fecha', CitaController.listarPorFecha);
router.get('/rango', CitaController.listarPorRango);
router.get('/horarios-ocupados', CitaController.obtenerHorariosOcupados);
router.get('/pendientes-facturacion', CitaController.pendientesFacturacion);
router.get('/:id', CitaController.obtenerPorId);
router.put('/:id/reprogramar', CitaController.reprogramar);
router.put('/:id/estado', CitaController.cambiarEstado);

export default router;
