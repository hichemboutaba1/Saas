require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');

const authRoutes = require('./routes/auth');
const clientRoutes = require('./routes/clients');
const devisRoutes = require('./routes/devis');
const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Upload de logo
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'uploads');
    require('fs').mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `logo-${req.userId}-${Date.now()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 } });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/devis', devisRoutes);

// Upload logo (nécessite auth)
const auth = require('./middleware/auth');
app.post('/api/upload/logo', auth, upload.single('logo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Fichier requis' });
  }
  const logoUrl = `/uploads/${req.file.filename}`;
  db.prepare('UPDATE users SET logo = ? WHERE id = ?').run(logoUrl, req.userId);
  res.json({ logo: logoUrl });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', name: 'DevisPro API' });
});

// Servir le frontend build en production
// Cherche d'abord à la racine du repo, puis dans frontend/dist
const rootDir = path.join(__dirname, '..');
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
const staticDir = require('fs').existsSync(path.join(rootDir, 'index.html')) ? rootDir : frontendDist;

if (require('fs').existsSync(path.join(staticDir, 'index.html'))) {
  app.use(express.static(staticDir));
  app.get('*', (req, res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`DevisPro API running on http://localhost:${PORT}`);
});
