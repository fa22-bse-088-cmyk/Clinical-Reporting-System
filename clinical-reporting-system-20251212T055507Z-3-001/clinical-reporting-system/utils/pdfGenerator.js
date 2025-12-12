const PDFDocument = require('pdfkit');
const fs = require('fs');

function generatePdf(report, patientInfo, template, outputPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40 });
    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    doc.fontSize(16).text(`${template.testName} Report`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Patient: ${patientInfo.name}`);
    doc.text(`Age/Gender: ${patientInfo.age || ''} / ${patientInfo.gender || ''}`);
    doc.text(`Date: ${new Date(report.createdAt).toLocaleString()}`);
    doc.moveDown();

    doc.fontSize(13).text('Results:');
    doc.moveDown(0.5);
    (template.fields || []).forEach(f => {
      const val = (report.values || []).find(v => v.name === f.name);
      doc.fontSize(12).text(`${f.name}: ${val ? val.value : ''} ${f.unit || ''}  (Ref: ${f.referenceRange || ''})`);
    });

    doc.moveDown();
    doc.fontSize(12).text('Notes:');
    doc.text(report.notes || '-');

    doc.end();
    stream.on('finish', () => resolve(outputPath));
    stream.on('error', reject);
  });
}
module.exports = { generatePdf };
