import { Request, Response } from 'express';
import { IDatabase } from '../db/DatabaseFactory';
import { TodoInput, TodoUpdate, ApiResponse } from '../types';
import { validateTodoInput, validateTodoUpdate, validateId } from '../utils/validation';
import { logger } from '../utils/logger';

export class TodoController {
  constructor(private database: IDatabase) {}

  async getAll(req: Request, res: Response<ApiResponse<Todo[]>>) {
    try {
      const todos = await this.database.getAll();
      res.json({
        success: true,
        data: todos,
      });
    } catch (error) {
      logger.error('Failed to get all todos', { error });
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la récupération des tâches',
      });
    }
  }

  async getById(req: Request, res: Response<ApiResponse<Todo>>) {
    try {
      const id = validateId(req.params.id);
      const todo = await this.database.getById(id);

      if (!todo) {
        return res.status(404).json({
          success: false,
          error: 'Tâche non trouvée',
        });
      }

      res.json({
        success: true,
        data: todo,
      });
    } catch (error) {
      logger.error('Failed to get todo by id', { error, id: req.params.id });
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'ID invalide',
      });
    }
  }

  async create(req: Request, res: Response<ApiResponse<Todo>>) {
    try {
      const input = validateTodoInput(req.body);
      const todo = await this.database.create(input);

      res.status(201).json({
        success: true,
        data: todo,
        message: 'Tâche créée avec succès',
      });
    } catch (error) {
      logger.error('Failed to create todo', { error });
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Données invalides',
      });
    }
  }

  async update(req: Request, res: Response<ApiResponse<Todo>>) {
    try {
      const id = validateId(req.params.id);
      const update = validateTodoUpdate(req.body);

      const existingTodo = await this.database.getById(id);
      if (!existingTodo) {
        return res.status(404).json({
          success: false,
          error: 'Tâche non trouvée',
        });
      }

      const updatedTodo = await this.database.update(id, update);

      if (!updatedTodo) {
        return res.status(500).json({
          success: false,
          error: 'Échec de la mise à jour',
        });
      }

      res.json({
        success: true,
        data: updatedTodo,
        message: 'Tâche mise à jour avec succès',
      });
    } catch (error) {
      logger.error('Failed to update todo', { error, id: req.params.id });
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Données invalides',
      });
    }
  }

  async delete(req: Request, res: Response<ApiResponse<void>>) {
    try {
      const id = validateId(req.params.id);

      const deleted = await this.database.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Tâche non trouvée',
        });
      }

      res.json({
        success: true,
        message: 'Tâche supprimée avec succès',
      });
    } catch (error) {
      logger.error('Failed to delete todo', { error, id: req.params.id });
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'ID invalide',
      });
    }
  }

  async toggleCompletion(req: Request, res: Response<ApiResponse<Todo>>) {
    try {
      const id = validateId(req.params.id);

      const todo = await this.database.getById(id);
      if (!todo) {
        return res.status(404).json({
          success: false,
          error: 'Tâche non trouvée',
        });
      }

      const updatedTodo = await this.database.toggleCompletion(id);

      if (!updatedTodo) {
        return res.status(500).json({
          success: false,
          error: 'Échec du basculement',
        });
      }

      res.json({
        success: true,
        data: updatedTodo,
        message: `Tâche marquée comme ${updatedTodo.completed ? 'terminée' : 'en cours'}`,
      });
    } catch (error) {
      logger.error('Failed to toggle todo completion', { error, id: req.params.id });
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'ID invalide',
      });
    }
  }

  async getCategories(req: Request, res: Response<ApiResponse<string[]>>) {
    try {
      const categories = await this.database.getCategories();
      res.json({
        success: true,
        data: categories,
      });
    } catch (error) {
      logger.error('Failed to get categories', { error });
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la récupération des catégories',
      });
    }
  }

  async getStats(req: Request, res: Response<ApiResponse<Stats>>) {
    try {
      const stats = await this.database.getStats();
      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Failed to get stats', { error });
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la récupération des statistiques',
      });
    }
  }

  async search(req: Request, res: Response<ApiResponse<Todo[]>>) {
    try {
      const query = req.query.q as string;
      
      if (!query || query.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'La requête de recherche est obligatoire',
        });
      }

      const todos = await this.database.search(query);
      res.json({
        success: true,
        data: todos,
      });
    } catch (error) {
      logger.error('Failed to search todos', { error });
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la recherche',
      });
    }
  }
}
