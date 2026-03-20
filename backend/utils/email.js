const nodemailer = require('nodemailer');
const { generateDevisPDF } = require('./pdf');
const { PassThrough } = require('stream');

// Envoyer un devis par email avec le PDF en pièce jointe
async function sendDevisEmail(devis, user) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  // Générer le PDF en buffer
  const chunks = [];
  const stream = new PassThrough();
  stream.on('data', chunk => chunks.push(chunk));

  await new Promise((resolve, reject) => {
    stream.on('end', resolve);
    stream.on('error', reject);
    generateDevisPDF(devis, user, stream);
  });

  const pdfBuffer = Buffer.concat(chunks);

  await transporter.sendMail({
    from: `"${user.company || user.name}" <${process.env.SMTP_USER}>`,
    to: devis.client_email,
    subject: `Devis ${devis.number} - ${user.company || user.name}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4f46e5;">Devis ${devis.number}</h2>
        <p>Bonjour ${devis.client_name},</p>
        <p>Veuillez trouver ci-joint le devis <strong>${devis.number}</strong> d'un montant de <strong>${devis.total.toFixed(2)} €</strong>.</p>
        <p>N'hésitez pas à nous contacter pour toute question.</p>
        <p>Cordialement,<br>${user.company || user.name}</p>
      </div>
    `,
    attachments: [
      {
        filename: `devis-${devis.number}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  });
}

module.exports = { sendDevisEmail };
