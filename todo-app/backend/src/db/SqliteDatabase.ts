import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { Todo, TodoInput, TodoUpdate, Stats, DatabaseConfig } from '../types';
import { logger } from '../utils/logger';

export class SqliteDatabase {
  private db: Database.Database;

  constructor(config: DatabaseConfig) {
    const dbPath = config.path || './db/todos.db';
    this.db = new Database(dbPath);
    this.initialize();
  }

  private initialize(): void {
    try {
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS todos (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT,
          completed INTEGER DEFAULT 0,
          priority TEXT NOT NULL DEFAULT 'medium',
          due_date TEXT,
          category TEXT,
          tags TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);

      // Create indexes for better performance
      this.db.exec(`
        CREATE INDEX IF NOT EXISTS idx_todos_completed ON todos(completed);
        CREATE INDEX IF NOT EXISTS idx_todos_priority ON todos(priority);
        CREATE INDEX IF NOT EXISTS idx_todos_category ON todos(category);
        CREATE INDEX IF NOT EXISTS idx_todos_created_at ON todos(created_at);
      `);

      logger.info('SQLite database initialized');
    } catch (error) {
      logger.error('Failed to initialize SQLite database', { error });
      throw error;
    }
  }

  private rowToTodo(row: Record<string, unknown>): Todo {
    return {
      id: row.id as string,
      title: row.title as string,
      description: row.description as string | undefined,
      completed: Boolean(row.completed),
      priority: row.priority as Todo['priority'],
      dueDate: row.due_date as string | undefined,
      category: row.category as string | undefined,
      tags: row.tags ? JSON.parse(row.tags as string) : undefined,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }

  async getAll(): Promise<Todo[]> {
    try {
      const stmt = this.db.prepare('SELECT * FROM todos ORDER BY created_at DESC');
      const rows = stmt.all() as Record<string, unknown>[];
      return rows.map(this.rowToTodo);
    } catch (error) {
      logger.error('Failed to get all todos from SQLite', { error });
      throw error;
    }
  }

  async getById(id: string): Promise<Todo | null> {
    try {
      const stmt = this.db.prepare('SELECT * FROM todos WHERE id = ?');
      const row = stmt.get(id) as Record<string, unknown> | undefined;
      return row ? this.rowToTodo(row) : null;
    } catch (error) {
      logger.error('Failed to get todo by id from SQLite', { error, id });
      throw error;
    }
  }

  async create(input: TodoInput): Promise<Todo> {
    try {
      const now = new Date().toISOString();
      const todo: Todo = {
        id: uuidv4(),
        title: input.title,
        description: input.description,
        completed: input.completed || false,
        priority: input.priority || 'medium',
        dueDate: input.dueDate,
        category: input.category,
        tags: input.tags,
        createdAt: now,
        updatedAt: now,
      };

      const stmt = this.db.prepare(`
        INSERT INTO todos (id, title, description, completed, priority, due_date, category, tags, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        todo.id,
        todo.title,
        todo.description,
        todo.completed ? 1 : 0,
        todo.priority,
        todo.dueDate,
        todo.category,
        JSON.stringify(todo.tags || []),
        todo.createdAt,
        todo.updatedAt
      );

      logger.info(`Created todo with id ${todo.id} in SQLite`);
      return todo;
    } catch (error) {
      logger.error('Failed to create todo in SQLite', { error });
      throw error;
    }
  }

  async update(id: string, update: TodoUpdate): Promise<Todo | null> {
    try {
      const existing = await this.getById(id);
      if (!existing) {
        return null;
      }

      const updatedTodo = {
        ...existing,
        ...update,
        updatedAt: new Date().toISOString(),
      };

      const stmt = this.db.prepare(`
        UPDATE todos 
        SET title = ?, description = ?, completed = ?, priority = ?, due_date = ?, category = ?, tags = ?, updated_at = ?
        WHERE id = ?
      `);

      stmt.run(
        updatedTodo.title,
        updatedTodo.description,
        updatedTodo.completed ? 1 : 0,
        updatedTodo.priority,
        updatedTodo.dueDate,
        updatedTodo.category,
        JSON.stringify(updatedTodo.tags || []),
        updatedTodo.updatedAt,
        id
      );

      logger.info(`Updated todo with id ${id} in SQLite`);
      return updatedTodo;
    } catch (error) {
      logger.error('Failed to update todo in SQLite', { error, id });
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const stmt = this.db.prepare('DELETE FROM todos WHERE id = ?');
      const result = stmt.run(id);
      const deleted = result.changes > 0;
      
      if (deleted) {
        logger.info(`Deleted todo with id ${id} from SQLite`);
      }
      return deleted;
    } catch (error) {
      logger.error('Failed to delete todo from SQLite', { error, id });
      throw error;
    }
  }

  async toggleCompletion(id: string): Promise<Todo | null> {
    try {
      const todo = await this.getById(id);
      if (!todo) {
        return null;
      }

      const stmt = this.db.prepare('UPDATE todos SET completed = ? WHERE id = ?');
      stmt.run(todo.completed ? 0 : 1, id);

      logger.info(`Toggled completion for todo with id ${id} in SQLite`);
      return this.getById(id);
    } catch (error) {
      logger.error('Failed to toggle completion in SQLite', { error, id });
      throw error;
    }
  }

  async getStats(): Promise<Stats> {
    try {
      const total = this.db.prepare('SELECT COUNT(*) as count FROM todos').get() as { count: number };
      const completed = this.db.prepare('SELECT COUNT(*) as count FROM todos WHERE completed = 1').get() as { count: number };
      
      const priorities = this.db.prepare(`
        SELECT priority, COUNT(*) as count FROM todos GROUP BY priority
      `).all() as { priority: string; count: number }[];

      const categories = this.db.prepare(`
        SELECT category, COUNT(*) as count FROM todos WHERE category IS NOT NULL GROUP BY category
      `).all() as { category: string; count: number }[];

      const byPriority: Record<string, number> = {};
      priorities.forEach((p) => {
        byPriority[p.priority] = p.count;
      });

      const byCategory: Record<string, number> = {};
      categories.forEach((c) => {
        byCategory[c.category] = c.count;
      });

      return {
        total: total.count,
        completed: completed.count,
        byPriority,
        byCategory,
      };
    } catch (error) {
      logger.error('Failed to get stats from SQLite', { error });
      throw error;
    }
  }

  async getCategories(): Promise<string[]> {
    try {
      const rows = this.db.prepare(`
        SELECT DISTINCT category FROM todos WHERE category IS NOT NULL
      `).all() as { category: string }[];
      
      return rows.map((row) => row.category);
    } catch (error) {
      logger.error('Failed to get categories from SQLite', { error });
      throw error;
    }
  }

  async search(query: string): Promise<Todo[]> {
    try {
      const searchPattern = `%${query}%`;
      const stmt = this.db.prepare(`
        SELECT * FROM todos 
        WHERE title LIKE ? OR description LIKE ? OR category LIKE ? OR tags LIKE ?
        ORDER BY created_at DESC
      `);
      const rows = stmt.all(searchPattern, searchPattern, searchPattern, searchPattern) as Record<string, unknown>[];
      return rows.map(this.rowToTodo);
    } catch (error) {
      logger.error('Failed to search todos in SQLite', { error });
      throw error;
    }
  }

  close(): void {
    this.db.close();
    logger.info('SQLite database connection closed');
  }
}
