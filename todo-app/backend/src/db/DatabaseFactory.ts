import { DatabaseConfig } from '../types';
import { JsonDatabase } from './JsonDatabase';
import { SqliteDatabase } from './SqliteDatabase';
import { logger } from '../utils/logger';

// Abstract interface for all database implementations
export interface IDatabase {
  getAll(): Promise<Todo[]>;
  getById(id: string): Promise<Todo | null>;
  create(input: TodoInput): Promise<Todo>;
  update(id: string, update: TodoUpdate): Promise<Todo | null>;
  delete(id: string): Promise<boolean>;
  toggleCompletion(id: string): Promise<Todo | null>;
  getStats(): Promise<Stats>;
  getCategories(): Promise<string[]>;
  search(query: string): Promise<Todo[]>;
}

// Type imports for the interface
type Todo = import('../types').Todo;
type TodoInput = import('../types').TodoInput;
type TodoUpdate = import('../types').TodoUpdate;
type Stats = import('../types').Stats;

export class DatabaseFactory {
  static create(config: DatabaseConfig): IDatabase {
    logger.info(`Creating database of type: ${config.type}`);

    switch (config.type) {
      case 'json':
        return new JsonDatabase(config);
      case 'sqlite':
        return new SqliteDatabase(config);
      case 'postgres':
      case 'mysql':
        // For production databases, you would implement these
        // For now, fall back to SQLite for production
        logger.warn(`Database type ${config.type} not yet implemented, falling back to SQLite`);
        return new SqliteDatabase(config);
      default:
        logger.warn(`Unknown database type: ${config.type}, using JSON as default`);
        return new JsonDatabase(config);
    }
  }
}
