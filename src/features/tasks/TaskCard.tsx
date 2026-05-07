import React, { useState } from 'react';
import { Task, Priority, TaskMember } from '../../types/task';
import { Badge } from '../../components/ui/Card';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (task: Task) => void;
  onOpenDetail?: (task: Task) => void;
  compact?: boolean;
  index?: number;
}

const PRI: Record<Priority, { label: string; color: 'red' | 'amber' | 'green' }> = {
  high:   { label: 'Haute',   color: 'red'   },
  medium: { label: 'Moyenne', color: 'amber' },
  low:    { label: 'Basse',   color: 'green' },
};

function fmtDate(s: string): string {
  const months = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
  const d = new Date(s);
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.ceil((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Demain';
  if (diff < 0) return `${Math.abs(diff)}j de retard`;
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

function overdue(dueDate?: string, completed?: boolean) {
  if (!dueDate || completed) return false;
  const today = new Date(); today.setHours(0,0,0,0);
  return new Date(dueDate) < today;
}

function getInitials(m: TaskMember) {
  return (m.firstName[0] + m.lastName[0]).toUpperCase();
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task, onToggle, onDelete, onEdit, onOpenDetail, compact = false, index = 0
}) => {
  const p = PRI[task.priority];
  const late = overdue(task.dueDate, task.completed);
  const [checking, setChecking] = useState(false);

  const handleToggle = () => {
    setChecking(true);
    setTimeout(() => { onToggle(task.id); setChecking(false); }, 220);
  };

  return (
    <div
      className={[
        'group flex items-start gap-3 p-4 rounded-xl border transition-all duration-200',
        'animate-stagger-in anim-fill',
        task.completed
          ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700 opacity-60'
          : late
            ? 'bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-900/40 hover:border-red-300 dark:hover:border-red-800 hover:-translate-y-0.5 hover:shadow-sm'
            : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-700 hover:-translate-y-0.5 hover:shadow-md hover:shadow-emerald-50 dark:hover:shadow-emerald-900/10',
      ].join(' ')}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Checkbox */}
      <button
        onClick={handleToggle}
        aria-label={task.completed ? 'Rouvrir' : 'Terminer'}
        className={[
          'mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center',
          'transition-all duration-200',
          checking ? 'scale-125' : 'scale-100',
          task.completed
            ? 'bg-emerald-500 border-emerald-500 text-white'
            : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 hover:scale-110',
        ].join(' ')}
      >
        {task.completed && (
          <svg
            className="w-3 h-3 animate-check-pop"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onOpenDetail?.(task)}>
        <p className={`text-sm font-medium truncate transition-all duration-300 ${task.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
          {task.title}
        </p>
        {!compact && task.description && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">{task.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <Badge color={p.color}>{p.label}</Badge>
          <Badge color="slate">{task.category}</Badge>
          {task.dueDate && (
            <span className={`text-[10px] font-medium ${late && !task.completed ? 'text-red-500 animate-ping-soft' : 'text-slate-400'}`}>
              📅 {fmtDate(task.dueDate)}
            </span>
          )}
          {task.members.length > 1 && (
            <div className="flex -space-x-1 ml-1">
              {task.members.slice(0, 3).map((m, i) => (
                <div
                  key={m.id}
                  title={`${m.firstName} ${m.lastName}`}
                  className="w-4 h-4 rounded-full border border-white dark:border-slate-700 bg-emerald-500 flex items-center justify-center text-[8px] font-bold text-white transition-transform hover:scale-125 hover:z-10"
                  style={{ transitionDelay: `${i * 30}ms` }}
                >
                  {getInitials(m)}
                </div>
              ))}
              {task.members.length > 3 && (
                <div className="w-4 h-4 rounded-full border border-white bg-slate-300 flex items-center justify-center text-[8px] font-bold text-slate-600">
                  +{task.members.length - 3}
                </div>
              )}
            </div>
          )}
          {task.assignedTo && !compact && (
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
              → {task.assignedTo.firstName}
            </span>
          )}
        </div>
      </div>

      {/* Actions — appear on hover */}
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-200 flex-shrink-0">
        {onOpenDetail && (
          <button
            onClick={() => onOpenDetail(task)}
            className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-400 hover:text-emerald-600 hover:border-emerald-300 hover:scale-110 flex items-center justify-center text-xs transition-all duration-150"
            title="Ouvrir"
          >👁</button>
        )}
        {onEdit && (
          <button
            onClick={() => onEdit(task)}
            className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-400 hover:text-emerald-600 hover:border-emerald-300 hover:scale-110 flex items-center justify-center text-xs transition-all duration-150"
            title="Modifier"
          >✏️</button>
        )}
        <button
          onClick={() => onDelete(task.id)}
          className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-400 hover:text-red-500 hover:border-red-200 hover:scale-110 flex items-center justify-center text-xs transition-all duration-150"
          title="Supprimer"
        >🗑️</button>
      </div>
    </div>
  );
};
