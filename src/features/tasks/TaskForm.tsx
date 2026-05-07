import React, { useState, useEffect } from 'react';
import { Task, Priority, Category, TaskMember } from '../../types/task';
import { Input, TextArea, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { TEAM_MEMBERS } from '../../hooks/useTasks';

interface TaskFormProps {
  task?: Task | null;
  onSubmit: (data: Omit<Task, 'id' | 'createdAt' | 'completed' | 'members' | 'comments' | 'history'>) => void;
  onCancel: () => void;
}

const PRIORITIES = [
  { value: 'low',    label: '🟢 Basse' },
  { value: 'medium', label: '🟡 Moyenne' },
  { value: 'high',   label: '🔴 Haute' },
];

const CATEGORIES = [
  { value: 'Travail',   label: '💼 Travail' },
  { value: 'Personnel', label: '🏠 Personnel' },
  { value: 'Santé',     label: '💪 Santé' },
  { value: 'Études',    label: '📚 Études' },
  { value: 'Autre',     label: '📌 Autre' },
];

interface Form {
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  dueDate: string;
  assignedToId: string;
}

const DEF: Form = {
  title: '', description: '', priority: 'medium', category: 'Travail',
  dueDate: new Date().toISOString().split('T')[0],
  assignedToId: '',
};

function getInitials(m: TaskMember) {
  return (m.firstName[0] + m.lastName[0]).toUpperCase();
}

export const TaskForm: React.FC<TaskFormProps> = ({ task, onSubmit, onCancel }) => {
  const [form, setForm] = useState<Form>(DEF);
  const [errors, setErrors] = useState<Partial<Form>>({});

  useEffect(() => {
    setForm(task ? {
      title: task.title, description: task.description ?? '',
      priority: task.priority, category: task.category, dueDate: task.dueDate ?? DEF.dueDate,
      assignedToId: task.assignedTo?.id ?? '',
    } : DEF);
    setErrors({});
  }, [task]);

  const set = (k: keyof Form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm(f => ({ ...f, [k]: e.target.value }));
      setErrors(er => ({ ...er, [k]: '' }));
    };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setErrors({ title: 'Le titre est obligatoire' }); return; }
    const assignedTo = form.assignedToId ? TEAM_MEMBERS.find(m => m.id === form.assignedToId) : undefined;
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      priority: form.priority,
      category: form.category,
      dueDate: form.dueDate || undefined,
      assignedTo,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Input
        label="Titre *"
        placeholder="Que souhaitez-vous accomplir ?"
        value={form.title}
        onChange={set('title')}
        error={errors.title}
        autoFocus
      />
      <TextArea
        label="Description"
        placeholder="Détails optionnels…"
        value={form.description}
        onChange={set('description')}
        rows={3}
      />
      <div className="grid grid-cols-2 gap-3">
        <Select label="Priorité" value={form.priority} onChange={set('priority')} options={PRIORITIES} />
        <Select label="Catégorie" value={form.category} onChange={set('category')} options={CATEGORIES} />
      </div>
      <Input label="Date d'échéance" type="date" value={form.dueDate} onChange={set('dueDate')} />

      {/* Assignment */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Assigner à</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setForm(f => ({ ...f, assignedToId: '' }))}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              !form.assignedToId
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-600 text-slate-500 hover:border-slate-300'
            }`}
          >
            Personne
          </button>
          {TEAM_MEMBERS.map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => setForm(f => ({ ...f, assignedToId: m.id }))}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                form.assignedToId === m.id
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-600 text-slate-500 hover:border-slate-300 dark:hover:border-slate-500'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-[9px] font-bold text-white">{getInitials(m)}</div>
              {m.firstName}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-1">
        <Button type="button" variant="secondary" fullWidth onClick={onCancel}>Annuler</Button>
        <Button type="submit" fullWidth>{task ? 'Enregistrer' : 'Créer la tâche'}</Button>
      </div>
    </form>
  );
};
