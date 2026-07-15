import { ClipboardList, Plus } from 'lucide-react';

interface EmptyStateProps {
  onAddTodo: () => void;
}

export const EmptyState = ({ onAddTodo }: EmptyStateProps) => {
  return (
    <div className="text-center py-16">
      <div className="bg-primary-50 rounded-full p-8 inline-block mb-6">
        <ClipboardList className="w-16 h-16 text-primary-500" />
      </div>
      <h3 className="text-2xl font-bold text-gray-800 mb-2">
        Aucune tâche
      </h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        Commencez par ajouter votre première tâche pour organiser votre journée.
      </p>
      <button
        onClick={onAddTodo}
        className="bg-primary-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-600 transition-colors flex items-center gap-2 mx-auto"
      >
        <Plus className="w-5 h-5" />
        <span>Ajouter une tâche</span>
      </button>
    </div>
  );
};
