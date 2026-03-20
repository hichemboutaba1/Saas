const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');
const { generateDevisPDF } = require('../utils/pdf');
const { sendDevisEmail } = require('../utils/email');

const router = express.Router();

// Générer un numéro de devis unique
function generateDevisNumber(userId) {
  const count = db.prepare('SELECT COUNT(*) as count FROM devis WHERE user_id = ?').get(userId).count;
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `DEV-${year}${month}-${String(count + 1).padStart(4, '0')}`;
}

// Lister tous les devis
router.get('/', auth, (req, res) => {
  const devis = db.prepare(`
    SELECT d.*, c.name as client_name, c.company as client_company
    FROM devis d
    JOIN clients c ON d.client_id = c.id
    WHERE d.user_id = ?
    ORDER BY d.created_at DESC
  `).all(req.userId);

  // Parser les items JSON
  const parsed = devis.map(d => ({ ...d, items: JSON.parse(d.items) }));
  res.json(parsed);
});

// Stats pour le dashboard
router.get('/stats', auth, (req, res) => {
  const totalDevis = db.prepare('SELECT COUNT(*) as count FROM devis WHERE user_id = ?').get(req.userId).count;
  const totalClients = db.prepare('SELECT COUNT(*) as count FROM clients WHERE user_id = ?').get(req.userId).count;
  const totalRevenue = db.prepare(
    "SELECT COALESCE(SUM(total), 0) as total FROM devis WHERE user_id = ? AND status = 'paye'"
  ).get(req.userId).total;

  const byStatus = db.prepare(
    'SELECT status, COUNT(*) as count FROM devis WHERE user_id = ? GROUP BY status'
  ).all(req.userId);

  const recentDevis = db.prepare(`
    SELECT d.*, c.name as client_name, c.company as client_company
    FROM devis d
    JOIN clients c ON d.client_id = c.id
    WHERE d.user_id = ?
    ORDER BY d.created_at DESC
    LIMIT 5
  `).all(req.userId).map(d => ({ ...d, items: JSON.parse(d.items) }));

  res.json({ totalDevis, totalClients, totalRevenue, byStatus, recentDevis });
});

// Obtenir un devis par ID
router.get('/:id', auth, (req, res) => {
  const devis = db.prepare(`
    SELECT d.*, c.name as client_name, c.email as client_email,
           c.phone as client_phone, c.company as client_company, c.address as client_address
    FROM devis d
    JOIN clients c ON d.client_id = c.id
    WHERE d.id = ? AND d.user_id = ?
  `).get(req.params.id, req.userId);

  if (!devis) {
    return res.status(404).json({ error: 'Devis non trouvé' });
  }

  devis.items = JSON.parse(devis.items);
  res.json(devis);
});

// Créer un devis
router.post('/', auth, (req, res) => {
  const { client_id, items, notes } = req.body;

  if (!client_id || !items || !items.length) {
    return res.status(400).json({ error: 'Client et prestations requis' });
  }

  // Vérifier que le client appartient à l'utilisateur
  const client = db.prepare('SELECT * FROM clients WHERE id = ? AND user_id = ?').get(client_id, req.userId);
  if (!client) {
    return res.status(404).json({ error: 'Client non trouvé' });
  }

  const total = items.reduce((sum, item) => sum + (item.quantity || 1) * item.price, 0);
  const number = generateDevisNumber(req.userId);

  const result = db.prepare(
    'INSERT INTO devis (user_id, client_id, number, items, total, notes) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.userId, client_id, number, JSON.stringify(items), total, notes || '');

  const devis = db.prepare(`
    SELECT d.*, c.name as client_name, c.company as client_company
    FROM devis d
    JOIN clients c ON d.client_id = c.id
    WHERE d.id = ?
  `).get(result.lastInsertRowid);

  devis.items = JSON.parse(devis.items);
  res.status(201).json(devis);
});

// Modifier un devis
router.put('/:id', auth, (req, res) => {
  const { client_id, items, notes, status } = req.body;

  const existing = db.prepare('SELECT * FROM devis WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!existing) {
    return res.status(404).json({ error: 'Devis non trouvé' });
  }

  const updatedItems = items || JSON.parse(existing.items);
  const total = updatedItems.reduce((sum, item) => sum + (item.quantity || 1) * item.price, 0);

  db.prepare(
    'UPDATE devis SET client_id = ?, items = ?, total = ?, notes = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?'
  ).run(
    client_id || existing.client_id,
    JSON.stringify(updatedItems),
    total,
    notes ?? existing.notes,
    status || existing.status,
    req.params.id,
    req.userId
  );

  const devis = db.prepare(`
    SELECT d.*, c.name as client_name, c.company as client_company
    FROM devis d
    JOIN clients c ON d.client_id = c.id
    WHERE d.id = ?
  `).get(req.params.id);

  devis.items = JSON.parse(devis.items);
  res.json(devis);
});

// Supprimer un devis
router.delete('/:id', auth, (req, res) => {
  const existing = db.prepare('SELECT * FROM devis WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!existing) {
    return res.status(404).json({ error: 'Devis non trouvé' });
  }

  db.prepare('DELETE FROM devis WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ message: 'Devis supprimé' });
});

// Générer le PDF d'un devis
router.get('/:id/pdf', auth, async (req, res) => {
  const devis = db.prepare(`
    SELECT d.*, c.name as client_name, c.email as client_email,
           c.phone as client_phone, c.company as client_company, c.address as client_address
    FROM devis d
    JOIN clients c ON d.client_id = c.id
    WHERE d.id = ? AND d.user_id = ?
  `).get(req.params.id, req.userId);

  if (!devis) {
    return res.status(404).json({ error: 'Devis non trouvé' });
  }

  const user = db.prepare('SELECT name, email, company FROM users WHERE id = ?').get(req.userId);
  devis.items = JSON.parse(devis.items);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=devis-${devis.number}.pdf`);

  generateDevisPDF(devis, user, res);
});

// Envoyer un devis par email
router.post('/:id/send', auth, async (req, res) => {
  const devis = db.prepare(`
    SELECT d.*, c.name as client_name, c.email as client_email,
           c.phone as client_phone, c.company as client_company, c.address as client_address
    FROM devis d
    JOIN clients c ON d.client_id = c.id
    WHERE d.id = ? AND d.user_id = ?
  `).get(req.params.id, req.userId);

  if (!devis) {
    return res.status(404).json({ error: 'Devis non trouvé' });
  }

  if (!devis.client_email) {
    return res.status(400).json({ error: 'Le client n\'a pas d\'adresse email' });
  }

  const user = db.prepare('SELECT name, email, company FROM users WHERE id = ?').get(req.userId);
  devis.items = JSON.parse(devis.items);

  try {
    await sendDevisEmail(devis, user);
    // Mettre à jour le statut
    db.prepare("UPDATE devis SET status = 'envoye', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(devis.id);
    res.json({ message: 'Devis envoyé par email' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'envoi: ' + error.message });
  }
});

module.exports = router;
