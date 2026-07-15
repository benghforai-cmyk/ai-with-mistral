import { Router } from 'express';
import { TodoController } from '../controllers/TodoController';
import { IDatabase } from '../db/DatabaseFactory';

export const createTodoRoutes = (database: IDatabase) => {
  const router = Router();
  const controller = new TodoController(database);

  // GET /todos - Get all todos
  router.get('/', controller.getAll.bind(controller));

  // GET /todos/:id - Get todo by ID
  router.get('/:id', controller.getById.bind(controller));

  // POST /todos - Create new todo
  router.post('/', controller.create.bind(controller));

  // PUT /todos/:id - Update todo
  router.put('/:id', controller.update.bind(controller));

  // DELETE /todos/:id - Delete todo
  router.delete('/:id', controller.delete.bind(controller));

  // PATCH /todos/:id/toggle - Toggle completion status
  router.patch('/:id/toggle', controller.toggleCompletion.bind(controller));

  // GET /todos/categories - Get all categories
  router.get('/categories', controller.getCategories.bind(controller));

  // GET /todos/stats - Get statistics
  router.get('/stats', controller.getStats.bind(controller));

  // GET /todos/search - Search todos
  router.get('/search', controller.search.bind(controller));

  return router;
};
