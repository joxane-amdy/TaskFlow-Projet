import React from 'react';
import { Task, TaskFilters } from '../../types/task';
import { TaskCard } from './TaskCard';
import { Button } from '../../components/ui/Button';

interface TaskListProps {
  tasks: Task[];
  filters: TaskFilters;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onOpenDetail?: (task: Task) => void;
  onFilterChange: (k: keyof TaskFilters, v: string) => void;
  onResetFilters: () => void;
  onAdd: () => void;
}

const STATUS = [
  { value: 'all',       label: 'Toutes' },
  { value: 'active',    label: 'En cours' },
  { value: 'completed', label: 'Terminées' },
];

const PRIORITIES = [
  { value: 'all',    label: 'Toutes priorités' },
  { value: 'high',   label: '🔴 Haute' },
  { value: 'medium', label: '🟡 Moyenne' },
  { value: 'low',    label: '🟢 Basse' },
];

export const TaskList: React.FC<TaskListProps> = ({
  tasks, filters, onToggle, onDelete, onEdit, onOpenDetail, onFilterChange, onResetFilters, onAdd,
}) => {
  const hasFilters = filters.status !== 'all' || filters.priority !== 'all' || filters.search !== '';

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex bg-slate-100 dark:bg-slate-700 rounded-lg p-0.5 gap-0.5">
            {STATUS.map(s => (
              <button
                key={s.value}
                onClick={() => onFilterChange('status', s.value)}
                className={[
                  'px-3 py-1.5 text-xs font-semibold rounded-md transition-all',
                  filters.status === s.value
                    ? 'bg-white dark:bg-slate-600 text-emerald-700 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200',
                ].join(' ')}
              >
                {s.label}
              </button>
            ))}
          </div>
          <select
            value={filters.priority}
            onChange={e => onFilterChange('priority', e.target.value)}
            className="text-xs border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 outline-none focus:border-emerald-400 cursor-pointer"
          >
            {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700 focus-within:border-emerald-400 transition-colors">
            <span className="text-slate-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="Rechercher…"
              value={filters.search}
              onChange={e => onFilterChange('search', e.target.value)}
              className="text-xs outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400 bg-transparent w-32"
            />
          </div>
          {hasFilters && (
            <button onClick={onResetFilters} className="text-xs text-slate-400 hover:text-red-500 transition-colors px-1">
              ✕ Réinitialiser
            </button>
          )}
        </div>
        <Button size="sm" onClick={onAdd} leftIcon={<span className="text-base leading-none">＋</span>}>
          Nouvelle tâche
        </Button>
      </div>

      <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wide mb-3">
        {tasks.length} tâche{tasks.length !== 1 ? 's' : ''}
      </p>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <div className="text-5xl mb-4 opacity-30">✅</div>
          <p className="font-semibold text-slate-500 dark:text-slate-400 mb-1">Aucune tâche trouvée</p>
          <p className="text-sm text-slate-400 dark:text-slate-500 mb-5">
            {hasFilters ? 'Modifiez les filtres.' : 'Créez votre première tâche !'}
          </p>
          <Button size="sm" onClick={onAdd}>+ Créer une tâche</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map(t => (
            <TaskCard key={t.id} task={t} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} onOpenDetail={onOpenDetail} />
          ))}
        </div>
      )}
    </div>
  );
};
