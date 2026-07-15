import { z } from 'zod';
import { TodoInput, TodoUpdate } from '../types';

const prioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);

export const todoInputSchema: z.ZodType<TodoInput> = z.object({
  title: z.string().min(1, 'Le titre est obligatoire').max(200, 'Le titre ne peut pas dépasser 200 caractères'),
  description: z.string().max(1000, 'La description ne peut pas dépasser 1000 caractères').optional(),
  priority: prioritySchema.default('medium'),
  dueDate: z.string().datetime({ message: 'Date invalide' }).optional(),
  category: z.string().max(100, 'La catégorie ne peut pas dépasser 100 caractères').optional(),
  tags: z.array(z.string().max(50, 'Un tag ne peut pas dépasser 50 caractères')).optional(),
  completed: z.boolean().default(false),
});

export const todoUpdateSchema: z.ZodType<TodoUpdate> = z.object({
  title: z.string().min(1, 'Le titre est obligatoire').max(200, 'Le titre ne peut pas dépasser 200 caractères').optional(),
  description: z.string().max(1000, 'La description ne peut pas dépasser 1000 caractères').optional(),
  priority: prioritySchema.optional(),
  dueDate: z.string().datetime({ message: 'Date invalide' }).optional(),
  category: z.string().max(100, 'La catégorie ne peut pas dépasser 100 caractères').optional(),
  tags: z.array(z.string().max(50, 'Un tag ne peut pas dépasser 50 caractères')).optional(),
  completed: z.boolean().optional(),
});

export const validateTodoInput = (data: unknown): TodoInput => {
  return todoInputSchema.parse(data);
};

export const validateTodoUpdate = (data: unknown): TodoUpdate => {
  return todoUpdateSchema.parse(data);
};

export const validateId = (id: string): string => {
  const idSchema = z.string().uuid('ID invalide');
  return idSchema.parse(id);
};
