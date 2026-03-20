const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Lister tous les clients de l'utilisateur
router.get('/', auth, (req, res) => {
  const clients = db.prepare(
    'SELECT * FROM clients WHERE user_id = ? ORDER BY created_at DESC'
  ).all(req.userId);
  res.json(clients);
});

// Obtenir un client par ID
router.get('/:id', auth, (req, res) => {
  const client = db.prepare(
    'SELECT * FROM clients WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.userId);

  if (!client) {
    return res.status(404).json({ error: 'Client non trouvé' });
  }
  res.json(client);
});

// Créer un client
router.post('/', auth, (req, res) => {
  const { name, email, phone, company, address } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Le nom est requis' });
  }

  const result = db.prepare(
    'INSERT INTO clients (user_id, name, email, phone, company, address) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.userId, name, email || '', phone || '', company || '', address || '');

  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(client);
});

// Modifier un client
router.put('/:id', auth, (req, res) => {
  const { name, email, phone, company, address } = req.body;

  const existing = db.prepare(
    'SELECT * FROM clients WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.userId);

  if (!existing) {
    return res.status(404).json({ error: 'Client non trouvé' });
  }

  db.prepare(
    'UPDATE clients SET name = ?, email = ?, phone = ?, company = ?, address = ? WHERE id = ? AND user_id = ?'
  ).run(
    name || existing.name,
    email ?? existing.email,
    phone ?? existing.phone,
    company ?? existing.company,
    address ?? existing.address,
    req.params.id,
    req.userId
  );

  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
  res.json(client);
});

// Supprimer un client
router.delete('/:id', auth, (req, res) => {
  const existing = db.prepare(
    'SELECT * FROM clients WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.userId);

  if (!existing) {
    return res.status(404).json({ error: 'Client non trouvé' });
  }

  db.prepare('DELETE FROM clients WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ message: 'Client supprimé' });
});

module.exports = router;
