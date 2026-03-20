const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Inscription
router.post('/register', (req, res) => {
  const { name, email, password, company } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nom, email et mot de passe requis' });
  }

  // Vérifier si l'email existe déjà
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(400).json({ error: 'Cet email est déjà utilisé' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  const result = db.prepare(
    'INSERT INTO users (name, email, password, company) VALUES (?, ?, ?, ?)'
  ).run(name, email, hashedPassword, company || '');

  const token = jwt.sign({ id: result.lastInsertRowid }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

  res.status(201).json({
    token,
    user: { id: result.lastInsertRowid, name, email, company: company || '' },
  });
});

// Connexion
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, company: user.company },
  });
});

// Profil utilisateur
router.get('/me', auth, (req, res) => {
  const user = db.prepare('SELECT id, name, email, company, logo FROM users WHERE id = ?').get(req.userId);
  if (!user) {
    return res.status(404).json({ error: 'Utilisateur non trouvé' });
  }
  res.json(user);
});

// Mettre à jour le profil
router.put('/me', auth, (req, res) => {
  const { name, company } = req.body;
  db.prepare('UPDATE users SET name = ?, company = ? WHERE id = ?').run(name, company || '', req.userId);
  const user = db.prepare('SELECT id, name, email, company, logo FROM users WHERE id = ?').get(req.userId);
  res.json(user);
});

module.exports = router;
