import { DatabaseFactory, IDatabase } from '../db/DatabaseFactory';
import { TodoInput } from '../types';
import { getDatabaseConfig } from '../config/database';
import { logger } from '../utils/logger';

const sampleTodos: TodoInput[] = [
  {
    title: 'Créer la structure du projet',
    description: 'Initialiser le projet avec React, Express et TypeScript',
    priority: 'high',
    category: 'Développement',
    tags: ['backend', 'frontend', 'setup'],
    completed: true,
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 jours avant
  },
  {
    title: 'Implémenter le design moderne',
    description: 'Créer une interface utilisateur avec Tailwind CSS',
    priority: 'high',
    category: 'Design',
    tags: ['ui', 'tailwind', 'design'],
    completed: true,
    dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 jour avant
  },
  {
    title: 'Configurer la base de données JSON',
    description: 'Mettre en place le stockage local avec des fichiers JSON',
    priority: 'medium',
    category: 'Backend',
    tags: ['database', 'json'],
    completed: true,
  },
  {
    title: 'Ajouter SQLite pour la production',
    description: 'Implémenter le support SQLite pour un déploiement facile',
    priority: 'medium',
    category: 'Backend',
    tags: ['database', 'sqlite', 'production'],
    completed: false,
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // dans 3 jours
  },
  {
    title: 'Écrire la documentation',
    description: 'Documenter l\'API et les fonctionnalités de l\'application',
    priority: 'low',
    category: 'Documentation',
    tags: ['docs', 'readme'],
    completed: false,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // dans 7 jours
  },
  {
    title: 'Tester l\'application',
    description: 'Tester toutes les fonctionnalités avant le déploiement',
    priority: 'urgent',
    category: 'QA',
    tags: ['testing', 'qa'],
    completed: false,
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), // demain
  },
  {
    title: 'Déployer en production',
    description: 'Déployer l\'application sur un serveur',
    priority: 'high',
    category: 'DevOps',
    tags: ['deploy', 'production'],
    completed: false,
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // dans 5 jours
  },
];

async function seedDatabase() {
  logger.info('Starting database seeding...');

  try {
    const config = getDatabaseConfig();
    const database: IDatabase = DatabaseFactory.create(config);

    // Clear existing data
    const existingTodos = await database.getAll();
    if (existingTodos.length > 0) {
      logger.warn(`Found ${existingTodos.length} existing todos. Skipping seed.`);
      return;
    }

    // Insert sample data
    for (const todoInput of sampleTodos) {
      await database.create(todoInput);
    }

    logger.info(`Successfully seeded database with ${sampleTodos.length} sample todos`);
  } catch (error) {
    logger.error('Failed to seed database', { error });
    process.exit(1);
  }
}

seedDatabase();
