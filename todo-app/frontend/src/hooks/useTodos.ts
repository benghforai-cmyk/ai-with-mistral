import { useState, useEffect, useCallback } from 'react';
import { Todo, TodoFilter, ApiResponse } from '../types';
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  toggleTodoCompletion,
} from '../api/todoApi';

export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<TodoFilter>({
    status: 'all',
    priority: '',
    category: '',
    search: '',
  });

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response: ApiResponse<Todo[]> = await getTodos();
      if (response.success && response.data) {
        setTodos(response.data);
      } else {
        setError(response.error || 'Erreur lors du chargement des tâches');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = async (todoData: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'completed'>) => {
    setLoading(true);
    setError(null);
    try {
      const response: ApiResponse<Todo> = await createTodo(todoData);
      if (response.success && response.data) {
        setTodos((prev) => [...prev, response.data]);
        return response.data;
      } else {
        setError(response.error || 'Erreur lors de la création de la tâche');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const editTodo = async (id: string, todoData: Partial<Todo>) => {
    setLoading(true);
    setError(null);
    try {
      const response: ApiResponse<Todo> = await updateTodo(id, todoData);
      if (response.success && response.data) {
        setTodos((prev) =>
          prev.map((todo) => (todo.id === id ? response.data! : todo))
        );
        return response.data;
      } else {
        setError(response.error || 'Erreur lors de la mise à jour de la tâche');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const removeTodo = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response: ApiResponse<void> = await deleteTodo(id);
      if (response.success) {
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
        return true;
      } else {
        setError(response.error || 'Erreur lors de la suppression de la tâche');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const toggleCompletion = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response: ApiResponse<Todo> = await toggleTodoCompletion(id);
      if (response.success && response.data) {
        setTodos((prev) =>
          prev.map((todo) => (todo.id === id ? response.data! : todo))
        );
        return response.data;
      } else {
        setError(response.error || 'Erreur lors du basculement de la tâche');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const filteredTodos = todos.filter((todo) => {
    // Filtre par statut
    if (filter.status === 'active' && todo.completed) return false;
    if (filter.status === 'completed' && !todo.completed) return false;

    // Filtre par priorité
    if (filter.priority && todo.priority !== filter.priority) return false;

    // Filtre par catégorie
    if (filter.category && todo.category !== filter.category) return false;

    // Filtre par recherche
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      const titleMatch = todo.title.toLowerCase().includes(searchLower);
      const descriptionMatch = todo.description?.toLowerCase().includes(searchLower);
      const tagsMatch = todo.tags?.some((tag) => tag.toLowerCase().includes(searchLower));
      if (!titleMatch && !descriptionMatch && !tagsMatch) return false;
    }

    return true;
  });

  const getUniqueCategories = () => {
    const categories = todos.map((todo) => todo.category).filter(Boolean) as string[];
    return [...new Set(categories)];
  };

  const getStats = () => ({
    total: todos.length,
    completed: todos.filter((t) => t.completed).length,
    active: todos.filter((t) => !t.completed).length,
    byPriority: {
      urgent: todos.filter((t) => t.priority === 'urgent').length,
      high: todos.filter((t) => t.priority === 'high').length,
      medium: todos.filter((t) => t.priority === 'medium').length,
      low: todos.filter((t) => t.priority === 'low').length,
    },
  });

  return {
    todos,
    filteredTodos,
    loading,
    error,
    filter,
    setFilter,
    fetchTodos,
    addTodo,
    editTodo,
    removeTodo,
    toggleCompletion,
    getUniqueCategories,
    getStats,
  };
};
