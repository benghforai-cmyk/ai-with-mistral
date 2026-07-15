import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useTodos } from '../hooks/useTodos';
import { TodoForm, TodoFilter, TodoItem, StatsCard, EmptyState } from '../components';

export const HomePage = () => {
  const {
    todos,
    filteredTodos,
    loading,
    error,
    filter,
    setFilter,
    addTodo,
    editTodo,
    removeTodo,
    toggleCompletion,
    getUniqueCategories,
    getStats,
  } = useTodos();

  const [showForm, setShowForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<string | null>(null);

  const handleAddTodo = async (data: Parameters<typeof addTodo>[0]) => {
    await addTodo(data);
    setShowForm(false);
  };

  const handleEditTodo = async (id: string, data: Parameters<typeof editTodo>[1]) => {
    await editTodo(id, data);
    setEditingTodo(null);
  };

  const handleStartEdit = (id: string) => {
    setEditingTodo(id);
    setShowForm(true);
  };

  const categories = getUniqueCategories();
  const stats = getStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Todo App</h1>
              <p className="text-gray-600">Gérez vos tâches efficacement</p>
            </div>
            <button
              onClick={() => {
                setShowForm(!showForm);
                setEditingTodo(null);
              }}
              className="bg-primary-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-600 transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Nouvelle tâche</span>
            </button>
          </div>
        </header>

        {/* Formulaire */}
        {showForm && (
          <div className="mb-6 animate-fade-in">
            <TodoForm
              onSubmit={editingTodo ? 
                (data) => handleEditTodo(editingTodo, data) : 
                handleAddTodo
              }
              onCancel={() => {
                setShowForm(false);
                setEditingTodo(null);
              }}
              initialData={editingTodo ? todos.find(t => t.id === editingTodo) : {}}
            />
          </div>
        )}

        {/* Stats */}
        <div className="mb-6">
          <StatsCard stats={stats} />
        </div>

        {/* Filtres */}
        <TodoFilter
          filter={filter}
          onFilterChange={setFilter}
          categories={categories}
          stats={stats}
        />

        {/* Liste des tâches */}
        <div className="space-y-4">
          {filteredTodos.length === 0 ? (
            <EmptyState onAddTodo={() => setShowForm(true)} />
          ) : (
            filteredTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleCompletion}
                onEdit={(id, data) => {
                  if (Object.keys(data).length > 0) {
                    editTodo(id, data);
                  }
                }}
                onDelete={removeTodo}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
