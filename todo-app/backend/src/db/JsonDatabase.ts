import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Todo, TodoInput, TodoUpdate, Stats, DatabaseConfig } from '../types';
import { logger } from '../utils/logger';

export class JsonDatabase {
  private filePath: string;
  private data: Todo[] = [];

  constructor(config: DatabaseConfig) {
    this.filePath = config.path || './db/todos.json';
    this.initialize();
  }

  private initialize(): void {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Create file if it doesn't exist
      if (!fs.existsSync(this.filePath)) {
        fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
        logger.info(`Created new JSON database at ${this.filePath}`);
      }

      // Load data
      this.loadData();
    } catch (error) {
      logger.error('Failed to initialize JSON database', { error });
      throw error;
    }
  }

  private loadData(): void {
    try {
      const rawData = fs.readFileSync(this.filePath, 'utf-8');
      this.data = JSON.parse(rawData) as Todo[];
      logger.info(`Loaded ${this.data.length} todos from JSON database`);
    } catch (error) {
      logger.error('Failed to load data from JSON database', { error });
      this.data = [];
    }
  }

  private saveData(): void {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2));
      logger.debug('Saved data to JSON database');
    } catch (error) {
      logger.error('Failed to save data to JSON database', { error });
      throw error;
    }
  }

  async getAll(): Promise<Todo[]> {
    return [...this.data];
  }

  async getById(id: string): Promise<Todo | null> {
    return this.data.find((todo) => todo.id === id) || null;
  }

  async create(input: TodoInput): Promise<Todo> {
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

    this.data.push(todo);
    await this.saveData();
    logger.info(`Created todo with id ${todo.id}`);
    return todo;
  }

  async update(id: string, update: TodoUpdate): Promise<Todo | null> {
    const index = this.data.findIndex((todo) => todo.id === id);
    if (index === -1) {
      return null;
    }

    const updatedTodo = {
      ...this.data[index],
      ...update,
      updatedAt: new Date().toISOString(),
    };

    this.data[index] = updatedTodo;
    await this.saveData();
    logger.info(`Updated todo with id ${id}`);
    return updatedTodo;
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.data.length;
    this.data = this.data.filter((todo) => todo.id !== id);
    
    if (this.data.length === initialLength) {
      return false;
    }

    await this.saveData();
    logger.info(`Deleted todo with id ${id}`);
    return true;
  }

  async toggleCompletion(id: string): Promise<Todo | null> {
    const todo = await this.getById(id);
    if (!todo) {
      return null;
    }

    return this.update(id, { completed: !todo.completed });
  }

  async getStats(): Promise<Stats> {
    const total = this.data.length;
    const completed = this.data.filter((t) => t.completed).length;
    const byPriority: Record<string, number> = {};
    const byCategory: Record<string, number> = {};

    this.data.forEach((todo) => {
      byPriority[todo.priority] = (byPriority[todo.priority] || 0) + 1;
      if (todo.category) {
        byCategory[todo.category] = (byCategory[todo.category] || 0) + 1;
      }
    });

    return {
      total,
      completed,
      byPriority,
      byCategory,
    };
  }

  async getCategories(): Promise<string[]> {
    const categories = this.data
      .map((todo) => todo.category)
      .filter(Boolean) as string[];
    return [...new Set(categories)];
  }

  async search(query: string): Promise<Todo[]> {
    const lowerQuery = query.toLowerCase();
    return this.data.filter((todo) => {
      const titleMatch = todo.title.toLowerCase().includes(lowerQuery);
      const descriptionMatch = todo.description?.toLowerCase().includes(lowerQuery);
      const categoryMatch = todo.category?.toLowerCase().includes(lowerQuery);
      const tagsMatch = todo.tags?.some((tag) => tag.toLowerCase().includes(lowerQuery));
      return titleMatch || descriptionMatch || categoryMatch || tagsMatch;
    });
  }
}
