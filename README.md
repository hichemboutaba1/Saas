# DevisPro - Gestion de devis professionnels

Application SaaS complète pour freelances et petits entrepreneurs permettant de créer des devis, gérer des clients et suivre les paiements.

## Stack technique

- **Frontend** : React 18 + Vite + Tailwind CSS
- **Backend** : Node.js + Express
- **Base de données** : SQLite (via better-sqlite3)
- **Authentification** : JWT (JSON Web Tokens)
- **PDF** : PDFKit
- **Email** : Nodemailer

## Fonctionnalités

- Inscription / Connexion sécurisée (JWT)
- Dashboard avec statistiques
- Gestion complète des clients (CRUD)
- Création de devis avec prestations multiples
- Calcul automatique des totaux
- Génération de PDF téléchargeable
- Envoi de devis par email
- Gestion des statuts (brouillon / envoyé / payé)
- Mode sombre
- Design responsive mobile
- Upload de logo personnalisé

## Installation

### Prérequis

- Node.js 18+
- npm

### Backend

```bash
cd backend
npm install
cp .env.example .env  # Modifier les variables si nécessaire
npm run dev
```

Le serveur API démarre sur http://localhost:5000

### Frontend

```bash
cd frontend
npm install
npm run dev
```

L'application démarre sur http://localhost:3000

## Structure du projet

```
├── backend/
│   ├── config/          # Configuration base de données
│   ├── middleware/       # Middleware d'authentification
│   ├── routes/          # Routes API (auth, clients, devis)
│   ├── utils/           # Utilitaires (PDF, email)
│   └── server.js        # Point d'entrée
├── frontend/
│   └── src/
│       ├── api/         # Configuration Axios
│       ├── components/  # Composants réutilisables
│       ├── context/     # Contextes React (Auth, Theme)
│       └── pages/       # Pages de l'application
```

## API Endpoints

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | /api/auth/register | Inscription |
| POST | /api/auth/login | Connexion |
| GET | /api/auth/me | Profil utilisateur |
| GET/POST | /api/clients | Liste / Créer un client |
| PUT/DELETE | /api/clients/:id | Modifier / Supprimer |
| GET/POST | /api/devis | Liste / Créer un devis |
| GET | /api/devis/stats | Statistiques dashboard |
| GET | /api/devis/:id/pdf | Télécharger le PDF |
| POST | /api/devis/:id/send | Envoyer par email |
