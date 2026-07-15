import { useState } from 'react';
import { Todo } from '../types';
import { Checkbox, Trash2, Edit2, Calendar, Tag, AlertCircle, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import clsx from 'clsx';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (id: string, data: Partial<Todo>) => void;
  onDelete: (id: string) => void;
}

const priorityColors = {
  urgent: 'border-red-500 bg-red-50 text-red-600',
  high: 'border-orange-500 bg-orange-50 text-orange-600',
  medium: 'border-yellow-500 bg-yellow-50 text-yellow-600',
  low: 'border-green-500 bg-green-50 text-green-600',
};

const priorityLabels = {
  urgent: 'Urgent',
  high: 'Élevée',
  medium: 'Moyenne',
  low: 'Basse',
};

export const TodoItem = ({ todo, onToggle, onEdit, onDelete }: TodoItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: todo.title,
    description: todo.description || '',
    priority: todo.priority,
    category: todo.category || '',
    dueDate: todo.dueDate || '',
  });

  const handleSave = () => {
    onEdit(todo.id, {
      title: editData.title,
      description: editData.description,
      priority: editData.priority,
      category: editData.category,
      dueDate: editData.dueDate,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority,
      category: todo.category || '',
      dueDate: todo.dueDate || '',
    });
    setIsEditing(false);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy', { locale: fr });
    } catch {
      return dateString;
    }
  };

  const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date() && !todo.completed;

  return (
    <div
      className={clsx(
        'bg-white rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-lg',
        'border-l-4',
        priorityColors[todo.priority],
        {
          'opacity-60': todo.completed,
          'ring-2 ring-red-200': isOverdue,
        }
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1">
          <Checkbox
            checked={todo.completed}
            onCheckedChange={() => onToggle(todo.id)}
            className={clsx(
              'w-6 h-6 rounded-full border-2 mt-0.5',
              todo.completed ? 'bg-primary-500 border-primary-500' : 'border-gray-300'
            )}
          />
          
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  className="w-full text-lg font-semibold border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <textarea
                  value={editData.description}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  placeholder="Description..."
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows={2}
                />
                <div className="flex flex-wrap gap-2">
                  <select
                    value={editData.priority}
                    onChange={(e) => setEditData({ ...editData, priority: e.target.value as Todo['priority'] })}
                    className="border rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {(['urgent', 'high', 'medium', 'low'] as Todo['priority'][]).map((p) => (
                      <option key={p} value={p}>
                        {priorityLabels[p]}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={editData.category}
                    onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                    placeholder="Catégorie"
                    className="border rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="date"
                    value={editData.dueDate}
                    onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
                    className="border rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className="bg-primary-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
                  >
                    Sauvegarder
                  </button>
                  <button
                    onClick={handleCancel}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <h3
                  className={clsx(
                    'text-lg font-semibold line-clamp-1',
                    todo.completed && 'line-through text-gray-400'
                  )}
                >
                  {todo.title}
                </h3>
                {todo.description && (
                  <p
                    className={clsx(
                      'text-sm text-gray-600 line-clamp-2',
                      todo.completed && 'line-through text-gray-300'
                    )}
                  >
                    {todo.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  <span
                    className={clsx(
                      'px-2 py-1 rounded-full text-xs font-medium',
                      priorityColors[todo.priority]
                    )}
                  >
                    {priorityLabels[todo.priority]}
                  </span>
                  {todo.category && (
                    <span className="flex items-center gap-1 bg-secondary-100 text-secondary-700 px-2 py-1 rounded-full text-xs font-medium">
                      <Tag className="w-3 h-3" />
                      {todo.category}
                    </span>
                  )}
                  {todo.dueDate && (
                    <span
                      className={clsx(
                        'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                        isOverdue ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                      )}
                    >
                      <Calendar className="w-3 h-3" />
                      {formatDate(todo.dueDate)}
                    </span>
                  )}
                  {todo.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-col gap-2">
          {todo.completed ? (
            <CheckCircle className="w-6 h-6 text-green-500" />
          ) : isOverdue ? (
            <AlertCircle className="w-6 h-6 text-red-500 animate-pulse" />
          ) : null}
          <div className="flex gap-2">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-gray-500 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                title="Modifier"
              >
                <Edit2 className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => onDelete(todo.id)}
              className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Supprimer"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
