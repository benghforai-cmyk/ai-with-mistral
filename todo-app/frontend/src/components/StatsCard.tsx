import { BarChart3, CheckSquare, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

interface StatsCardProps {
  stats: {
    total: number;
    completed: number;
    active: number;
    byPriority: Record<string, number>;
  };
}

const priorityStats = [
  { key: 'urgent', label: 'Urgent', color: 'red', icon: AlertTriangle },
  { key: 'high', label: 'Élevée', color: 'orange', icon: TrendingUp },
  { key: 'medium', label: 'Moyenne', color: 'yellow', icon: Clock },
  { key: 'low', label: 'Basse', color: 'green', icon: CheckSquare },
];

const colorClasses = {
  red: 'bg-red-100 text-red-600',
  orange: 'bg-orange-100 text-orange-600',
  yellow: 'bg-yellow-100 text-yellow-600',
  green: 'bg-green-100 text-green-600',
};

export const StatsCard = ({ stats }: StatsCardProps) => {
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl shadow-lg p-6 text-white">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-center">
          <div className="text-3xl font-bold">{stats.total}</div>
          <div className="text-sm opacity-90">Total</div>
        </div>
        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-center">
          <div className="text-3xl font-bold">{stats.completed}</div>
          <div className="text-sm opacity-90">Terminées</div>
        </div>
        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-center">
          <div className="text-3xl font-bold">{stats.active}</div>
          <div className="text-sm opacity-90">En cours</div>
        </div>
        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-center">
          <div className="text-3xl font-bold">{completionRate}%</div>
          <div className="text-sm opacity-90">Taux</div>
        </div>
      </div>

      <div className="border-t border-white/20 pt-4">
        <h3 className="text-sm font-medium opacity-90 mb-3">Par priorité</h3>
        <div className="space-y-2">
          {priorityStats.map((stat) => {
            const count = stats.byPriority[stat.key] || 0;
            const Icon = stat.icon;
            const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;

            return (
              <div key={stat.key} className="flex items-center gap-3">
                <div className={clsx('p-2 rounded-lg', colorClasses[stat.color])}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{stat.label}</span>
                    <span className="text-xs opacity-75">{percentage}%</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2 mt-1">
                    <div
                      className="bg-white h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
