// Dibuja el PDF con pdfkit (paquete de npm: npm install pdfkit).
// Todo se genera en memoria y se devuelve como Buffer: no se guardan archivos en el servidor.
const PDFDocument = require('pdfkit');

const AZUL = '#1f3a5f';
const GRIS = '#888888';

// Las fuentes estándar de PDF no tienen los espacios especiales que usa Intl ("a. m.")
const limpiar = texto => String(texto ?? '').replace(/[  ]/g, ' ');

function fechaCorta(aaaaMmDd) {
  const [anio, mes, dia] = String(aaaaMmDd || '').slice(0, 10).split('-');
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : 'Sin dato';
}

function lineaSeparadora(doc) {
  const y = doc.y;
  doc.moveTo(doc.page.margins.left, y).lineTo(doc.page.width - doc.page.margins.right, y)
    .lineWidth(0.5).strokeColor('#cccccc').stroke();
  doc.moveDown(0.6);
}

function encabezado(doc, { correo, generadoEn, total }) {
  doc.font('Helvetica-Bold').fontSize(18).fillColor(AZUL).text('Reporte de personal registrado', { align: 'center' });
  doc.moveDown(0.6);
  doc.font('Helvetica').fontSize(10).fillColor('black');
  doc.text(`Fecha y hora de generación: ${limpiar(generadoEn)}`);
  doc.text(`Solicitado por: ${limpiar(correo)}`);
  doc.text(`Total de personas activas: ${total}`);
  doc.moveDown(0.6);
  lineaSeparadora(doc);
}

// Texto con sangría en TODAS sus líneas (una URL larga baja alineada, no al margen)
function item(doc, texto) {
  const x = doc.page.margins.left + 15;
  doc.text(texto, x, doc.y, { width: doc.page.width - doc.page.margins.right - x });
  doc.x = doc.page.margins.left;
}

function seccion(doc, titulo, elementos, aTexto) {
  doc.font('Helvetica-Bold').fontSize(10).fillColor('black').text(titulo);
  doc.font('Helvetica').fontSize(10);
  if (!elementos.length) {
    doc.fillColor(GRIS);
    item(doc, 'Sin registros');
    doc.fillColor('black');
    return;
  }
  for (const elemento of elementos) item(doc, `•  ${limpiar(aTexto(elemento))}`);
}

function persona(doc, p, numero) {
  // Si no cabe el encabezado de la persona y algo de su contenido, empieza en página nueva
  const limite = doc.page.height - doc.page.margins.bottom - 110;
  if (doc.y > limite) doc.addPage();

  doc.font('Helvetica-Bold').fontSize(12).fillColor(AZUL).text(`${numero}. ${limpiar(p.nombreCompleto)}`);
  doc.font('Helvetica').fontSize(10).fillColor('black').text(
    `Fecha de nacimiento: ${fechaCorta(p.fechaNacimiento)}     Edad: ${p.edad ?? 'Sin dato'} años     ` +
    `Ciudad: ${limpiar(p.ciudadDomicilio) || 'Sin dato'}`
  );
  doc.moveDown(0.3);

  seccion(doc, 'Teléfonos', p.telefonos || [], t =>
    `${t.numeroTelefono}  ·  ${t.tipoTelefono}  ·  ${Number(t.activo) === 1 ? 'Activo' : 'Inactivo'}`);
  doc.moveDown(0.3);
  seccion(doc, 'Perfiles sociales', p.perfilesSociales || [], s => `${s.redSocialNombre}: ${s.urlPerfil}`);

  doc.moveDown(0.6);
  lineaSeparadora(doc);
}

// "Página X de Y" en todas las páginas (bufferPages permite volver a cada una al final)
function numerarPaginas(doc) {
  const { start, count } = doc.bufferedPageRange();
  for (let i = start; i < start + count; i++) {
    doc.switchToPage(i);
    const margenInferior = doc.page.margins.bottom;
    doc.page.margins.bottom = 0; // escribir en el margen sin que pdfkit cree otra página
    doc.font('Helvetica').fontSize(9).fillColor(GRIS).text(
      `Página ${i + 1} de ${count}`,
      doc.page.margins.left,
      doc.page.height - 35,
      { width: doc.page.width - doc.page.margins.left - doc.page.margins.right, align: 'center', lineBreak: false }
    );
    doc.page.margins.bottom = margenInferior;
  }
}

function generarPdfPersonas({ personas, correo, generadoEn }) {
  return new Promise((resolver, rechazar) => {
    const doc = new PDFDocument({
      size: 'LETTER',
      margins: { top: 50, bottom: 60, left: 50, right: 50 },
      bufferPages: true,
      info: { Title: 'Reporte de personal registrado', Author: 'srv-reportes' }
    });
    const partes = [];
    doc.on('data', parte => partes.push(parte));
    doc.on('end', () => resolver(Buffer.concat(partes)));
    doc.on('error', rechazar);

    try {
      encabezado(doc, { correo, generadoEn, total: personas.length });
      if (!personas.length) {
        doc.moveDown(2).font('Helvetica-Bold').fontSize(13).fillColor(GRIS)
          .text('No hay personas registradas.', { align: 'center' });
      }
      personas.forEach((p, i) => persona(doc, p, i + 1));
      numerarPaginas(doc);
      doc.end();
    } catch (error) {
      rechazar(error);
    }
  });
}

module.exports = { generarPdfPersonas };
