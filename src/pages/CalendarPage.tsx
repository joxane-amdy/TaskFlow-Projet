import React, { useState } from 'react';
import { Task } from '../types/task';

interface CalendarPageProps {
  tasks: Task[];
  onOpenTask: (task: Task) => void;
}

const MONTHS_FR = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const DAYS_FR   = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const PRI_COLORS: Record<string, string> = { high: 'bg-red-500', medium: 'bg-amber-400', low: 'bg-emerald-500' };

function getDaysInMonth(y: number, m: number) { return new Date(y, m + 1, 0).getDate(); }
function getFirstDayOfMonth(y: number, m: number) { const d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1; }

export const CalendarPage: React.FC<CalendarPageProps> = ({ tasks, onOpenTask }) => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const daysInMonth  = getDaysInMonth(viewYear, viewMonth);
  const firstDay     = getFirstDayOfMonth(viewYear, viewMonth);

  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); } else setViewMonth(m => m - 1); };
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); } else setViewMonth(m => m + 1); };

  const tasksByDate: Record<string, Task[]> = {};
  tasks.forEach(t => { if (t.dueDate) { tasksByDate[t.dueDate] = [...(tasksByDate[t.dueDate] || []), t]; } });

  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 animate-fade-up">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">{MONTHS_FR[viewMonth]} {viewYear}</h2>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-500 hover:border-emerald-400 hover:text-emerald-600 hover:scale-110 transition-all duration-150">‹</button>
          <button onClick={() => { setViewYear(today.getFullYear()); setViewMonth(today.getMonth()); }}
            className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-lg hover:bg-emerald-100 transition-colors">
            Aujourd'hui
          </button>
          <button onClick={nextMonth} className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-500 hover:border-emerald-400 hover:text-emerald-600 hover:scale-110 transition-all duration-150">›</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Ce mois', count: Object.values(tasksByDate).flat().filter(t => { const d = new Date(t.dueDate!); return d.getMonth() === viewMonth && d.getFullYear() === viewYear; }).length, icon: '📋', color: 'text-slate-700 dark:text-slate-200' },
          { label: 'En retard', count: tasks.filter(t => t.dueDate && !t.completed && new Date(t.dueDate) < today).length, icon: '⚠️', color: 'text-red-600' },
          { label: 'Terminées', count: tasks.filter(t => t.completed && t.dueDate && new Date(t.dueDate!).getMonth() === viewMonth).length, icon: '✅', color: 'text-emerald-600' },
        ].map((s, i) => (
          <div key={s.label}
            className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4 flex items-center gap-3 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 animate-fade-up anim-fill"
            style={{ animationDelay: `${i * 60}ms` }}>
            <span className="text-2xl">{s.icon}</span>
            <div>
              <p className={`text-2xl font-bold ${s.color} animate-count-up anim-fill`} style={{ animationDelay: `${80 + i * 60}ms` }}>{s.count}</p>
              <p className="text-xs text-slate-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm animate-scale-in anim-fill" style={{ animationDelay: '180ms' }}>
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-700">
          {DAYS_FR.map((d, i) => (
            <div key={d} className="py-2.5 text-center text-xs font-bold text-slate-400 uppercase tracking-wide animate-fade-down anim-fill" style={{ animationDelay: `${200 + i * 30}ms` }}>{d}</div>
          ))}
        </div>

        {/* Cells */}
        <div className="grid grid-cols-7">
          {cells.map((day, idx) => {
            if (!day) return <div key={idx} className="min-h-[80px] border-r border-b border-slate-50 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-700/20" />;

            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayTasks = tasksByDate[dateStr] || [];
            const isToday  = day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
            const isPast   = new Date(dateStr) < today && !isToday;

            return (
              <div key={idx}
                className={`min-h-[80px] border-r border-b border-slate-50 dark:border-slate-700/50 p-2 transition-colors hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10 animate-cell-pop anim-fill ${isPast ? 'bg-slate-50/30 dark:bg-transparent' : ''}`}
                style={{ animationDelay: `${220 + (idx % 7) * 25}ms` }}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mb-1 transition-all ${
                  isToday ? 'bg-emerald-600 text-white scale-110' : isPast ? 'text-slate-300 dark:text-slate-600' : 'text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                }`}>
                  {day}
                </div>
                <div className="space-y-0.5">
                  {dayTasks.slice(0, 3).map(t => (
                    <button key={t.id} onClick={() => onOpenTask(t)}
                      className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] font-medium truncate transition-all hover:opacity-80 hover:scale-[1.02] ${
                        t.completed ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 line-through' : PRI_COLORS[t.priority] + ' text-white'
                      }`}
                      title={t.title}>
                      {t.title}
                    </button>
                  ))}
                  {dayTasks.length > 3 && <p className="text-[9px] text-slate-400 pl-1">+{dayTasks.length - 3} autres</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 animate-fade-up anim-fill" style={{ animationDelay: '400ms' }}>
        <p className="text-xs text-slate-400 font-medium">Priorité :</p>
        {[{ label: 'Haute', color: 'bg-red-500' }, { label: 'Moyenne', color: 'bg-amber-400' }, { label: 'Basse', color: 'bg-emerald-500' }].map((l, i) => (
          <div key={l.label} className="flex items-center gap-1.5 animate-stagger-in anim-fill" style={{ animationDelay: `${450 + i * 40}ms` }}>
            <div className={`w-3 h-3 rounded-sm ${l.color}`} />
            <span className="text-xs text-slate-400">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
