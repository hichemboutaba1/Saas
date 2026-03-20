const PDFDocument = require('pdfkit');

// Générer un PDF professionnel pour un devis
function generateDevisPDF(devis, user, stream) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(stream);

  // Couleurs
  const primary = '#1a1a2e';
  const accent = '#4f46e5';
  const gray = '#6b7280';
  const lightGray = '#f3f4f6';

  // En-tête - Infos entreprise
  doc.fontSize(24).fillColor(primary).text(user.company || user.name, 50, 50);
  doc.fontSize(10).fillColor(gray).text(user.email, 50, 80);

  // Badge DEVIS
  doc.fontSize(28).fillColor(accent).text('DEVIS', 400, 50, { align: 'right' });
  doc.fontSize(11).fillColor(gray).text(`N° ${devis.number}`, 400, 85, { align: 'right' });
  doc.text(`Date: ${new Date(devis.created_at).toLocaleDateString('fr-FR')}`, 400, 100, { align: 'right' });

  // Statut
  const statusLabels = { brouillon: 'Brouillon', envoye: 'Envoyé', paye: 'Payé' };
  const statusColors = { brouillon: '#f59e0b', envoye: '#3b82f6', paye: '#10b981' };
  const statusColor = statusColors[devis.status] || '#6b7280';
  doc.fontSize(10).fillColor(statusColor).text(
    `Statut: ${statusLabels[devis.status] || devis.status}`, 400, 115, { align: 'right' }
  );

  // Ligne de séparation
  doc.moveTo(50, 145).lineTo(545, 145).strokeColor(accent).lineWidth(2).stroke();

  // Infos client
  doc.fontSize(11).fillColor(accent).text('DESTINATAIRE', 50, 165);
  doc.fontSize(11).fillColor(primary).text(devis.client_name, 50, 185);
  if (devis.client_company) doc.fillColor(gray).text(devis.client_company, 50, 200);
  if (devis.client_email) doc.text(devis.client_email);
  if (devis.client_phone) doc.text(devis.client_phone);
  if (devis.client_address) doc.text(devis.client_address);

  // Tableau des prestations
  const tableTop = 280;
  const colWidths = { desc: 250, qty: 60, price: 100, total: 85 };

  // En-tête du tableau
  doc.rect(50, tableTop, 495, 25).fill(accent);
  doc.fontSize(10).fillColor('#ffffff');
  doc.text('Description', 60, tableTop + 7, { width: colWidths.desc });
  doc.text('Qté', 310, tableTop + 7, { width: colWidths.qty, align: 'center' });
  doc.text('Prix unit.', 370, tableTop + 7, { width: colWidths.price, align: 'right' });
  doc.text('Total', 460, tableTop + 7, { width: colWidths.total, align: 'right' });

  // Lignes du tableau
  let y = tableTop + 25;
  const items = devis.items || [];

  items.forEach((item, i) => {
    const bgColor = i % 2 === 0 ? '#ffffff' : lightGray;
    doc.rect(50, y, 495, 25).fill(bgColor);

    const qty = item.quantity || 1;
    const lineTotal = qty * item.price;

    doc.fontSize(10).fillColor(primary);
    doc.text(item.name || item.description || '', 60, y + 7, { width: colWidths.desc });
    doc.text(String(qty), 310, y + 7, { width: colWidths.qty, align: 'center' });
    doc.text(`${item.price.toFixed(2)} €`, 370, y + 7, { width: colWidths.price, align: 'right' });
    doc.text(`${lineTotal.toFixed(2)} €`, 460, y + 7, { width: colWidths.total, align: 'right' });

    y += 25;
  });

  // Ligne sous le tableau
  doc.moveTo(50, y).lineTo(545, y).strokeColor('#d1d5db').lineWidth(1).stroke();

  // Total
  y += 15;
  doc.rect(370, y, 175, 35).fill(accent);
  doc.fontSize(14).fillColor('#ffffff').text(`TOTAL: ${devis.total.toFixed(2)} €`, 380, y + 10, {
    width: 155,
    align: 'right',
  });

  // Notes
  if (devis.notes) {
    y += 60;
    doc.fontSize(11).fillColor(accent).text('Notes', 50, y);
    doc.fontSize(10).fillColor(gray).text(devis.notes, 50, y + 18, { width: 495 });
  }

  // Pied de page
  const bottomY = 750;
  doc.moveTo(50, bottomY).lineTo(545, bottomY).strokeColor('#d1d5db').lineWidth(0.5).stroke();
  doc.fontSize(8).fillColor(gray).text(
    `DevisPro - ${user.company || user.name} | ${user.email}`,
    50, bottomY + 10, { align: 'center', width: 495 }
  );
  doc.text('Devis valable 30 jours à compter de la date d\'émission', 50, bottomY + 22, {
    align: 'center', width: 495,
  });

  doc.end();
}

module.exports = { generateDevisPDF };
