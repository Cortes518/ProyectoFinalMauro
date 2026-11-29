const reporteFacade = require('../services/ReporteFacade');

// GET /api/reportes/personas -> descarga el PDF
async function personas(req, res, next) {
  try {
    const token = req.headers.authorization.split(' ')[1]; // ya validado por el middleware
    const { pdf, nombreArchivo } = await reporteFacade.generarReporte({ token, correo: req.cuenta.correo });
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
      'Content-Length': pdf.length
    });
    res.send(pdf);
  } catch (error) {
    next(error);
  }
}

module.exports = { personas };
