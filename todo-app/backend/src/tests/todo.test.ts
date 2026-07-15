import { JsonDatabase } from '../db/JsonDatabase';
import { TodoInput } from '../types';
import { validateTodoInput, validateTodoUpdate } from '../utils/validation';

describe('Todo Database', () => {
  let db: JsonDatabase;

  beforeEach(() => {
    // Create a new database instance for each test
    db = new JsonDatabase({
      type: 'json',
      path: ':memory:', // This will use an in-memory approach or we can use a temp file
    });
  });

  describe('Validation', () => {
    it('should validate valid todo input', () => {
      const input: TodoInput = {
        title: 'Test Todo',
        description: 'Test Description',
        priority: 'medium',
      };

      const result = validateTodoInput(input);
      expect(result.title).toBe('Test Todo');
      expect(result.priority).toBe('medium');
    });

    it('should throw error for invalid todo input', () => {
      const input = {
        title: '', // Empty title should fail
      };

      expect(() => validateTodoInput(input)).toThrow();
    });

    it('should validate todo update with partial data', () => {
      const update = {
        title: 'Updated Title',
      };

      const result = validateTodoUpdate(update);
      expect(result.title).toBe('Updated Title');
    });
  });

  describe('Database Operations', () => {
    it('should create a todo', async () => {
      const input: TodoInput = {
        title: 'Test Todo',
        priority: 'high',
      };

      const todo = await db.create(input);
      expect(todo.id).toBeDefined();
      expect(todo.title).toBe('Test Todo');
      expect(todo.priority).toBe('high');
      expect(todo.completed).toBe(false);
    });

    it('should get all todos', async () => {
      const input1: TodoInput = { title: 'Todo 1', priority: 'low' };
      const input2: TodoInput = { title: 'Todo 2', priority: 'high' };

      await db.create(input1);
      await db.create(input2);

      const todos = await db.getAll();
      expect(todos.length).toBe(2);
    });

    it('should get todo by id', async () => {
      const input: TodoInput = { title: 'Test Todo' };
      const created = await db.create(input);

      const todo = await db.getById(created.id);
      expect(todo?.id).toBe(created.id);
      expect(todo?.title).toBe('Test Todo');
    });

    it('should update a todo', async () => {
      const input: TodoInput = { title: 'Test Todo' };
      const created = await db.create(input);

      const updated = await db.update(created.id, { title: 'Updated Todo' });
      expect(updated?.title).toBe('Updated Todo');
    });

    it('should delete a todo', async () => {
      const input: TodoInput = { title: 'Test Todo' };
      const created = await db.create(input);

      const deleted = await db.delete(created.id);
      expect(deleted).toBe(true);

      const todo = await db.getById(created.id);
      expect(todo).toBeNull();
    });

    it('should toggle todo completion', async () => {
      const input: TodoInput = { title: 'Test Todo', completed: false };
      const created = await db.create(input);

      const toggled = await db.toggleCompletion(created.id);
      expect(toggled?.completed).toBe(true);

      const toggledAgain = await db.toggleCompletion(created.id);
      expect(toggledAgain?.completed).toBe(false);
    });

    it('should get statistics', async () => {
      const input1: TodoInput = { title: 'Todo 1', priority: 'high', completed: true };
      const input2: TodoInput = { title: 'Todo 2', priority: 'low', completed: false };
      const input3: TodoInput = { title: 'Todo 3', priority: 'high', completed: false };

      await db.create(input1);
      await db.create(input2);
      await db.create(input3);

      const stats = await db.getStats();
      expect(stats.total).toBe(3);
      expect(stats.completed).toBe(1);
      expect(stats.byPriority.high).toBe(2);
      expect(stats.byPriority.low).toBe(1);
    });

    it('should get categories', async () => {
      const input1: TodoInput = { title: 'Todo 1', category: 'Work' };
      const input2: TodoInput = { title: 'Todo 2', category: 'Personal' };
      const input3: TodoInput = { title: 'Todo 3', category: 'Work' };

      await db.create(input1);
      await db.create(input2);
      await db.create(input3);

      const categories = await db.getCategories();
      expect(categories).toContain('Work');
      expect(categories).toContain('Personal');
    });

    it('should search todos', async () => {
      const input1: TodoInput = { title: 'Test Todo', description: 'This is a test' };
      const input2: TodoInput = { title: 'Another Todo', description: 'Not a test' };

      await db.create(input1);
      await db.create(input2);

      const results = await db.search('test');
      expect(results.length).toBe(1);
      expect(results[0].title).toBe('Test Todo');
    });
  });
});
