import { TodoFilter as TodoFilterType } from '../types';
import { Search, Filter, X, Calendar, Tag, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import clsx from 'clsx';

interface TodoFilterProps {
  filter: TodoFilterType;
  onFilterChange: (filter: TodoFilterType) => void;
  categories: string[];
  stats: {
    total: number;
    completed: number;
    active: number;
    byPriority: Record<string, number>;
  };
}

const statusOptions = [
  { value: 'all', label: 'Toutes', icon: Clock },
  { value: 'active', label: 'En cours', icon: AlertCircle },
  { value: 'completed', label: 'Terminées', icon: CheckCircle },
];

const priorityOptions = [
  { value: '', label: 'Toutes', color: 'gray' },
  { value: 'urgent', label: 'Urgent', color: 'red' },
  { value: 'high', label: 'Élevée', color: 'orange' },
  { value: 'medium', label: 'Moyenne', color: 'yellow' },
  { value: 'low', label: 'Basse', color: 'green' },
];

const priorityColors = {
  gray: 'bg-gray-100 text-gray-700',
  red: 'bg-red-100 text-red-700',
  orange: 'bg-orange-100 text-orange-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  green: 'bg-green-100 text-green-700',
};

export const TodoFilter = ({ filter, onFilterChange, categories, stats }: TodoFilterProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleChange = (key: keyof TodoFilterType, value: string) => {
    onFilterChange({ ...filter, [key]: value });
  };

  const clearFilters = () => {
    onFilterChange({
      status: 'all',
      priority: '',
      category: '',
      search: '',
    });
  };

  const hasActiveFilters = 
    filter.status !== 'all' || 
    filter.priority !== '' || 
    filter.category !== '' || 
    filter.search !== '';

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={filter.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            placeholder="Rechercher une tâche..."
            className="w-full border border-gray-300 rounded-lg pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={clsx(
              'flex items-center gap-2 px-4 py-3 rounded-lg border transition-colors',
              isExpanded ? 'bg-primary-50 border-primary-500' : 'border-gray-300 hover:border-primary-500'
            )}
          >
            <Filter className="w-5 h-5" />
            <span className="text-sm font-medium">Filtres</span>
            {hasActiveFilters && (
              <span className="bg-primary-500 text-white text-xs px-2 py-0.5 rounded-full">
                {[
                  filter.status !== 'all' ? 1 : 0,
                  filter.priority !== '' ? 1 : 0,
                  filter.category !== '' ? 1 : 0,
                ].reduce((a, b) => a + b, 0)}
              </span>
            )}
          </button>
          
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-2 px-4 py-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Effacer</span>
            </button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Statut
            </label>
            <div className="flex gap-2">
              {statusOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    onClick={() => handleChange('status', option.value as TodoFilterType['status'])}
                    className={clsx(
                      'flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200',
                      filter.status === option.value
                        ? 'bg-primary-50 text-primary-700 ring-2 ring-primary-500'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priorité
            </label>
            <div className="flex gap-2">
              {priorityOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleChange('priority', option.value as TodoFilterType['priority'])}
                  className={clsx(
                    'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200',
                    priorityColors[option.color],
                    filter.priority === option.value ? 'ring-2 ring-offset-2 ring-gray-400' : 'opacity-70'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catégorie
            </label>
            <select
              value={filter.category || ''}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-4 text-sm">
        <span className="flex items-center gap-1 text-gray-600">
          <Clock className="w-4 h-4" />
          <span>{stats.total} tâches</span>
        </span>
        <span className="flex items-center gap-1 text-green-600">
          <CheckCircle className="w-4 h-4" />
          <span>{stats.completed} terminées</span>
        </span>
        <span className="flex items-center gap-1 text-blue-600">
          <AlertCircle className="w-4 h-4" />
          <span>{stats.active} en cours</span>
        </span>
      </div>
    </div>
  );
};
