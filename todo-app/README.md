# Todo App - Application de gestion de tâches

Une application moderne de gestion de to-do listes avec un design élégant, une base de données locale en JSON, et la possibilité de basculer vers une vraie base de données (SQLite, PostgreSQL, MySQL) pour la production.

## 🚀 Fonctionnalités

- **Gestion complète des tâches** : Créer, lire, mettre à jour, supprimer
- **Priorités** : Urgent, Élevée, Moyenne, Basse
- **Catégories et tags** : Organisation avancée
- **Dates d'échéance** : Suivi des délais
- **Recherche et filtrage** : Trouvez facilement vos tâches
- **Statistiques** : Visualisez votre productivité
- **Design moderne** : Interface utilisateur intuitive avec Tailwind CSS
- **Base de données flexible** : JSON (développement) ou SQLite/PostgreSQL/MySQL (production)

## 📁 Structure du projet

```
todo-app/
├── frontend/           # Application React + TypeScript
│   ├── src/
│   │   ├── components/ # Composants réutilisables
│   │   ├── pages/      # Pages de l'application
│   │   ├── hooks/      # Hooks personnalisés
│   │   ├── api/        # Appels API
│   │   ├── types/      # Définitions TypeScript
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
├── backend/            # Serveur Node.js + Express
│   ├── src/
│   │   ├── db/        # Gestion des bases de données
│   │   ├── controllers/# Contrôleurs
│   │   ├── routes/    # Routes API
│   │   ├── middlewares/# Middlewares
│   │   ├── utils/     # Utilitaires
│   │   └── index.ts   # Point d'entrée
│   ├── db/            # Fichiers de base de données
│   └── package.json
│
└── README.md
```

## 🛠 Prérequis

- Node.js >= 18.0.0
- npm ou yarn
- Git

## 📥 Installation

### 1. Cloner le dépôt

```bash
git clone <repository-url>
cd todo-app
```

### 2. Installer les dépendances

Pour le frontend :
```bash
cd frontend
npm install
```

Pour le backend :
```bash
cd ../backend
npm install
```

### 3. Configurer l'environnement

Créer un fichier `.env` dans le dossier backend :

```bash
cd backend
cp .env.example .env
```

Éditez le fichier `.env` selon vos besoins :

```env
# Configuration du serveur
PORT=3001
NODE_ENV=development

# Configuration de la base de données
# Pour le développement (fichiers JSON)
DB_TYPE=json
DB_PATH=./db/todos.json

# Pour la production (SQLite)
# DB_TYPE=sqlite
# DB_PATH=./db/todos.db

# Pour PostgreSQL/MySQL (déploiement)
# DB_TYPE=postgres
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=todo_app
# DB_USER=postgres
# DB_PASSWORD=your_password

# Configuration CORS
CORS_ORIGIN=http://localhost:3000
```

## 🚀 Démarrage

### Mode développement

Ouvrez deux terminaux :

**Terminal 1 - Backend** :
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend** :
```bash
cd frontend
npm run dev
```

L'application sera disponible à :
- Frontend : http://localhost:3000
- Backend API : http://localhost:3001/api/todos

### Mode production

Construisez le frontend :
```bash
cd frontend
npm run build
```

Démarrez le backend en mode production :
```bash
cd backend
npm run build
npm start
```

## 🔧 Configuration de la base de données

### JSON (par défaut pour le développement)
- Aucune configuration nécessaire
- Les données sont stockées dans `backend/db/todos.json`
- Parfait pour le développement local

### SQLite (pour la production locale)
Modifiez `.env` :
```env
DB_TYPE=sqlite
DB_PATH=./db/todos.db
```

### PostgreSQL/MySQL (pour le déploiement)
Modifiez `.env` :
```env
DB_TYPE=postgres
DB_HOST=your-host
DB_PORT=5432
DB_NAME=todo_app
DB_USER=your-user
DB_PASSWORD=your-password
```

> **Note** : Pour PostgreSQL/MySQL, vous devrez implémenter les classes de base de données correspondantes ou utiliser un ORM comme Prisma.

## 📡 API Endpoints

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/todos` | Récupérer toutes les tâches |
| GET | `/api/todos/:id` | Récupérer une tâche par ID |
| POST | `/api/todos` | Créer une nouvelle tâche |
| PUT | `/api/todos/:id` | Mettre à jour une tâche |
| DELETE | `/api/todos/:id` | Supprimer une tâche |
| PATCH | `/api/todos/:id/toggle` | Basculer l'état de complétion |
| GET | `/api/todos/categories` | Récupérer toutes les catégories |
| GET | `/api/todos/stats` | Récupérer les statistiques |
| GET | `/api/todos/search?q=query` | Rechercher des tâches |

## 📦 Déploiement

### Avec Docker (recommandé)

Créez un `Dockerfile` pour le backend et un pour le frontend, puis utilisez Docker Compose.

### Sur un serveur

1. Construisez le frontend :
```bash
npm run build
```

2. Servez le frontend avec nginx ou un service similaire

3. Déployez le backend avec PM2 :
```bash
npm install -g pm2
pm2 start dist/index.js --name todo-backend
pm2 save
pm2 startup
```

## 🧪 Tests

Les tests peuvent être ajoutés dans le dossier `tests/` pour le backend et le frontend.

## 🎨 Personnalisation

### Thème
Le design utilise Tailwind CSS. Vous pouvez modifier les couleurs dans `frontend/tailwind.config.js`.

### Fonctionnalités supplémentaires
- Ajoutez l'authentification (JWT, OAuth)
- Implémentez le drag & drop pour réorganiser les tâches
- Ajoutez des notifications
- Implémentez la synchronisation en temps réel avec WebSockets

## 📄 Licence

MIT

## 🤝 Contribution

Les contributions sont les bienvenues ! Ouvrez une issue ou soumettez une pull request.

---

Créé avec ❤️ pour une gestion de tâches efficace.
