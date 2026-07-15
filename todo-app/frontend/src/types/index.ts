export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  category?: string;
  tags?: string[];
}

export interface TodoFilter {
  status?: 'all' | 'active' | 'completed';
  priority?: 'low' | 'medium' | 'high' | 'urgent' | '';
  category?: string;
  search?: string;
  dueDate?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export type TodoFormData = Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>;
