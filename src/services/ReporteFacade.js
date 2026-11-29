// Patrón Facade: el controlador solo llama generarReporte(). Por dentro se coordinan
// tres subsistemas: el cliente HTTP de gestión, la organización de los datos y pdfkit.
const AppError = require('../utils/AppError');
const gestionClient = require('../clients/gestionClient');
const { generarPdfPersonas } = require('../reportes/pdfPersonas');

const ZONA_HORARIA = 'America/Bogota';

class ReporteFacade {
  async generarReporte({ token, correo }) {
    // 1. Consultar (si gestión falla, aquí sale un 401/502/503 y NO se genera ningún PDF)
    const personas = await gestionClient.obtenerPersonas(token);

    // 2. Organizar: orden alfabético y listas siempre presentes
    const organizadas = personas
      .map(p => ({ ...p, telefonos: p.telefonos || [], perfilesSociales: p.perfilesSociales || [] }))
      .sort((a, b) => String(a.nombreCompleto).localeCompare(String(b.nombreCompleto), 'es'));

    // 3. Dibujar
    const ahora = new Date();
    try {
      const pdf = await generarPdfPersonas({
        personas: organizadas,
        correo,
        generadoEn: new Intl.DateTimeFormat('es-CO', { timeZone: ZONA_HORARIA, dateStyle: 'long', timeStyle: 'short' }).format(ahora)
      });
      const fecha = ahora.toLocaleDateString('en-CA', { timeZone: ZONA_HORARIA }); // AAAA-MM-DD
      return { pdf, nombreArchivo: `reporte_personas_${fecha}.pdf` };
    } catch (error) {
      throw new AppError(500, 'No se pudo generar el PDF', [], error);
    }
  }
}

module.exports = new ReporteFacade();
