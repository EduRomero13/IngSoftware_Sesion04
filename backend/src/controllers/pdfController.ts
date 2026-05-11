import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import { ReciboModel } from '../models/reciboModel';

export const PdfController = {
  async generarRecibo(req: Request, res: Response): Promise<void> {
    try {
      const reciboId = parseInt(req.params.id);
      const recibo = await ReciboModel.obtenerPorId(reciboId);

      if (!recibo) {
        res.status(404).json({ message: 'Recibo no encontrado' });
        return;
      }

      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => {
        const pdf = Buffer.concat(chunks);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=recibo_${recibo.codigo_unico}.pdf`);
        res.send(pdf);
      });

      // Encabezado
      doc.fontSize(20).text('CLÍNICA VETERINARIA', { align: 'center' });
      doc.fontSize(14).text('RECIBO DE SERVICIOS', { align: 'center' });
      doc.moveDown();

      // Info del recibo
      doc.fontSize(10).text(`Código: ${recibo.codigo_unico}`);
      doc.text(`Fecha: ${new Date(recibo.created_at).toLocaleDateString()}`);
      doc.moveDown();

      // Detalles
      doc.fontSize(12).text('Detalle de Servicios:', { underline: true });
      doc.moveDown(0.5);

      recibo.detalles.forEach((detalle: any) => {
        doc.fontSize(10).text(`${detalle.servicio_nombre} x${detalle.cantidad}`);
        doc.text(`  Precio: S/ ${parseFloat(detalle.precio_unitario).toFixed(2)}  Subtotal: S/ ${parseFloat(detalle.subtotal).toFixed(2)}`);
      });

      doc.moveDown();
      doc.fontSize(14).text(`TOTAL: S/ ${parseFloat(recibo.total).toFixed(2)}`, { align: 'right' });
      doc.moveDown();
      doc.fontSize(10).text(`Estado: ${recibo.estado.toUpperCase()}`, { align: 'right' });

      doc.end();
    } catch (error) {
      console.error('Error al generar recibo PDF:', error);
      res.status(500).json({ message: 'Error al generar PDF' });
    }
  },

  async generarVoucher(req: Request, res: Response): Promise<void> {
    try {
      const reciboId = parseInt(req.params.id);
      const recibo = await ReciboModel.obtenerPorId(reciboId);

      if (!recibo) {
        res.status(404).json({ message: 'Recibo no encontrado' });
        return;
      }

      const doc = new PDFDocument({ size: [226, 400] }); // Tamaño ticket
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => {
        const pdf = Buffer.concat(chunks);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=voucher_${recibo.codigo_unico}.pdf`);
        res.send(pdf);
      });

      doc.fontSize(12).text('VETERINARIA', { align: 'center' });
      doc.fontSize(10).text('Voucher de Pago', { align: 'center' });
      doc.moveDown();
      doc.fontSize(8).text(`Cod: ${recibo.codigo_unico}`, { align: 'center' });
      doc.text(`${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, { align: 'center' });
      doc.moveDown();

      recibo.detalles.forEach((detalle: any) => {
        doc.fontSize(8).text(`${detalle.servicio_nombre}`);
        doc.text(`S/ ${parseFloat(detalle.subtotal).toFixed(2)}`, { align: 'right' });
      });

      doc.moveDown();
      doc.fontSize(10).text(`TOTAL: S/ ${parseFloat(recibo.total).toFixed(2)}`, { align: 'right', bold: true });

      doc.end();
    } catch (error) {
      console.error('Error al generar voucher PDF:', error);
      res.status(500).json({ message: 'Error al generar PDF' });
    }
  }
};
