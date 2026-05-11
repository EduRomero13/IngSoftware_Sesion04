import { Router } from 'express';
import { PdfController } from '../controllers/pdfController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/recibo/:id', PdfController.generarRecibo);
router.get('/voucher/:id', PdfController.generarVoucher);

export default router;
