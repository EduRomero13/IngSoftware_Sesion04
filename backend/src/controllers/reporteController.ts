import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import pool from '../config/database';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const ReporteController = {
  async citasPorPeriodo(req: Request, res: Response): Promise<void> {
    try {
      const { fechaInicio, fechaFin, servicio_id } = req.query;
      
      let query = `
        SELECT c.*, 
          cli.nombre as cliente_nombre, cli.apellidos as cliente_apellidos,
          m.nombre as mascota_nombre,
          s.nombre as servicio_nombre
        FROM citas c
        JOIN clientes cli ON c.cliente_id = cli.id
        JOIN mascotas m ON c.mascota_id = m.id
        JOIN servicios s ON c.servicio_id = s.id
        WHERE c.fecha BETWEEN $1 AND $2
      `;
      const params: any[] = [fechaInicio, fechaFin];

      if (servicio_id) {
        query += ` AND c.servicio_id = $3`;
        params.push(servicio_id);
      }

      query += ` ORDER BY c.fecha, c.hora_inicio`;

      const result = await pool.query(query, params);
      
      // Generar PDF
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => {
        const pdf = Buffer.concat(chunks);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=citas_${fechaInicio}_${fechaFin}.pdf`);
        res.send(pdf);
      });

      doc.fontSize(20).text('Reporte de Citas', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Período: ${fechaInicio} al ${fechaFin}`);
      doc.moveDown();

      result.rows.forEach((cita: any) => {
        doc.fontSize(10).text(`Fecha: ${cita.fecha} | Hora: ${cita.hora_inicio}`);
        doc.text(`Cliente: ${cita.cliente_apellidos}, ${cita.cliente_nombre}`);
        doc.text(`Mascota: ${cita.mascota_nombre} | Servicio: ${cita.servicio_nombre}`);
        doc.text(`Estado: ${cita.estado}`);
        doc.moveDown(0.5);
      });

      doc.end();
    } catch (error) {
      console.error('Error al generar reporte de citas:', error);
      res.status(500).json({ message: 'Error al generar reporte' });
    }
  },

  async ingresosPorPeriodo(req: Request, res: Response): Promise<void> {
    try {
      const { fechaInicio, fechaFin } = req.query;

      const query = `
        SELECT 
          DATE_TRUNC('month', r.created_at) as mes,
          SUM(r.total) as total_ingresos,
          COUNT(*) as cantidad_recibos
        FROM recibos r
        WHERE DATE(r.created_at) BETWEEN $1 AND $2
        AND r.estado = 'pagado'
        GROUP BY DATE_TRUNC('month', r.created_at)
        ORDER BY mes
      `;

      const result = await pool.query(query, [fechaInicio, fechaFin]);

      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => {
        const pdf = Buffer.concat(chunks);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=ingresos_${fechaInicio}_${fechaFin}.pdf`);
        res.send(pdf);
      });

      doc.fontSize(20).text('Reporte de Ingresos', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Período: ${fechaInicio} al ${fechaFin}`);
      doc.moveDown();

      result.rows.forEach((row: any) => {
        const mes = format(new Date(row.mes), 'MMMM yyyy', { locale: es });
        doc.fontSize(12).text(`${mes}`);
        doc.fontSize(10).text(`Total ingresos: S/ ${parseFloat(row.total_ingresos).toFixed(2)}`);
        doc.text(`Recibos pagados: ${row.cantidad_recibos}`);
        doc.moveDown();
      });

      doc.end();
    } catch (error) {
      console.error('Error al generar reporte de ingresos:', error);
      res.status(500).json({ message: 'Error al generar reporte' });
    }
  },

  async rankingClientes(req: Request, res: Response): Promise<void> {
    try {
      const query = `
        SELECT 
          cli.id,
          cli.nombre,
          cli.apellidos,
          COUNT(c.id) as total_visitas
        FROM clientes cli
        JOIN citas c ON cli.id = c.cliente_id
        WHERE c.estado = 'atendida'
        GROUP BY cli.id, cli.nombre, cli.apellidos
        ORDER BY total_visitas DESC
        LIMIT 20
      `;

      const result = await pool.query(query);

      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => {
        const pdf = Buffer.concat(chunks);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=ranking_clientes.pdf');
        res.send(pdf);
      });

      doc.fontSize(20).text('Ranking de Clientes Frecuentes', { align: 'center' });
      doc.moveDown();

      result.rows.forEach((row: any, index: number) => {
        doc.fontSize(12).text(`${index + 1}. ${row.apellidos}, ${row.nombre}`);
        doc.fontSize(10).text(`   Visitas: ${row.total_visitas}`);
        doc.moveDown(0.5);
      });

      doc.end();
    } catch (error) {
      console.error('Error al generar ranking:', error);
      res.status(500).json({ message: 'Error al generar reporte' });
    }
  },

  async poblacionMascotas(req: Request, res: Response): Promise<void> {
    try {
      const query = `
        SELECT 
          especie,
          COUNT(*) as cantidad
        FROM mascotas
        GROUP BY especie
        ORDER BY cantidad DESC
      `;

      const result = await pool.query(query);

      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => {
        const pdf = Buffer.concat(chunks);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=poblacion_mascotas.pdf');
        res.send(pdf);
      });

      doc.fontSize(20).text('Población de Mascotas por Especie', { align: 'center' });
      doc.moveDown();

      result.rows.forEach((row: any) => {
        doc.fontSize(14).text(`${row.especie}: ${row.cantidad}`);
        doc.moveDown(0.5);
      });

      doc.end();
    } catch (error) {
      console.error('Error al generar reporte de población:', error);
      res.status(500).json({ message: 'Error al generar reporte' });
    }
  },

  async dashboard(req: Request, res: Response): Promise<void> {
    try {
      const hoy = format(new Date(), 'yyyy-MM-dd');
      const inicioSemana = format(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd');

      // Citas del día
      const citasHoyQuery = `SELECT COUNT(*) as count FROM citas WHERE fecha = $1 AND estado != 'cancelada'`;
      const citasHoy = await pool.query(citasHoyQuery, [hoy]);

      // Ingresos diarios
      const ingresosHoyQuery = `
        SELECT COALESCE(SUM(total), 0) as total 
        FROM recibos 
        WHERE DATE(created_at) = $1 AND estado = 'pagado'
      `;
      const ingresosHoy = await pool.query(ingresosHoyQuery, [hoy]);

      // Ingresos semanales
      const ingresosSemanaQuery = `
        SELECT COALESCE(SUM(total), 0) as total 
        FROM recibos 
        WHERE DATE(created_at) BETWEEN $1 AND $2 AND estado = 'pagado'
      `;
      const ingresosSemana = await pool.query(ingresosSemanaQuery, [inicioSemana, hoy]);

      // Mascotas atendidas hoy
      const mascotasHoyQuery = `
        SELECT COUNT(DISTINCT mascota_id) as count 
        FROM citas 
        WHERE fecha = $1 AND estado = 'atendida'
      `;
      const mascotasHoy = await pool.query(mascotasHoyQuery, [hoy]);

      // Servicios más demandados
      const serviciosQuery = `
        SELECT s.nombre, COUNT(*) as count 
        FROM citas c
        JOIN servicios s ON c.servicio_id = s.id
        WHERE c.estado = 'atendida'
        GROUP BY s.nombre
        ORDER BY count DESC
        LIMIT 5
      `;
      const servicios = await pool.query(serviciosQuery);

      res.json({
        citasHoy: parseInt(citasHoy.rows[0].count),
        ingresosHoy: parseFloat(ingresosHoy.rows[0].total),
        ingresosSemana: parseFloat(ingresosSemana.rows[0].total),
        mascotasAtendidasHoy: parseInt(mascotasHoy.rows[0].count),
        serviciosMasDemandados: servicios.rows
      });
    } catch (error) {
      console.error('Error al obtener dashboard:', error);
      res.status(500).json({ message: 'Error al obtener dashboard' });
    }
  }
};
