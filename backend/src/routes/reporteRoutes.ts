import { Router } from 'express';
import { ReporteController } from '../controllers/reporteController';
import { authMiddleware } from '../middleware/auth';
import { roleMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/dashboard', ReporteController.dashboard);
router.get('/citas', roleMiddleware(['administrador', 'recepcionista']), ReporteController.citasPorPeriodo);
router.get('/ingresos', roleMiddleware(['administrador']), ReporteController.ingresosPorPeriodo);
router.get('/ranking-clientes', roleMiddleware(['administrador']), ReporteController.rankingClientes);
router.get('/poblacion-mascotas', roleMiddleware(['administrador']), ReporteController.poblacionMascotas);

export default router;
