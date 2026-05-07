import React, { useState, useEffect } from 'react';
import { Task, TaskMember } from '../../types/task';
import { Badge } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { TEAM_MEMBERS } from '../../hooks/useTasks';

interface TaskDetailProps {
  task: Task;
  currentUser: TaskMember;
  onClose: () => void;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onAssign: (taskId: string, member: TaskMember | undefined) => void;
  onAddMember: (taskId: string, member: TaskMember) => void;
  onRemoveMember: (taskId: string, memberId: string) => void;
}

const PRI_COLORS: Record<string, 'red' | 'amber' | 'green'> = { high: 'red', medium: 'amber', low: 'green' };
const PRI_LABELS: Record<string, string> = { high: 'Haute', medium: 'Moyenne', low: 'Basse' };
const PRI_ICONS: Record<string, string> = { high: '🔥', medium: '⚡', low: '🟢' };
const CAT_ICONS: Record<string, string> = { Travail: '💼', Personnel: '🏠', Santé: '💪', Études: '📚', Autre: '📌' };

function getInitials(m: TaskMember) { return (m.firstName[0] + m.lastName[0]).toUpperCase(); }
function fmtTime(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
function fmtDate(s: string) {
  return new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
function daysUntil(dateStr: string): number {
  const due = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

type Tab = 'details' | 'members' | 'history';

export const TaskDetail: React.FC<TaskDetailProps> = ({
  task, currentUser, onClose, onToggle, onEdit,
  onAssign, onAddMember, onRemoveMember
}) => {
  const [visible, setVisible] = useState(false);
  const [tab, setTab] = useState<Tab>('details');
  const [showAddMember, setShowAddMember] = useState(false);

  useEffect(() => { requestAnimationFrame(() => setVisible(true)); }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 280);
  };

  const availableMembers = TEAM_MEMBERS.filter(m => !task.members.find(tm => tm.id === m.id));
  const dueDays = task.dueDate ? daysUntil(task.dueDate) : null;
  const isOverdue = dueDays !== null && dueDays < 0 && !task.completed;
  const isDueSoon = dueDays !== null && dueDays >= 0 && dueDays <= 2 && !task.completed;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-280 ${visible ? 'bg-slate-900/70 backdrop-blur-sm' : 'bg-slate-900/0'}`}
      onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className={`bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-100 dark:border-slate-700 flex flex-col max-h-[90vh] transition-all duration-300 ${visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'}`}>

        {/* Header */}
        <div className="flex items-start gap-4 px-6 py-5 border-b border-slate-100 dark:border-slate-700 animate-fade-down">
          <button
            onClick={() => onToggle(task.id)}
            className={`mt-1 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 hover:scale-110 ${
              task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500'
            }`}
          >
            {task.completed && (
              <svg className="w-3 h-3 animate-check-pop" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
              </svg>
            )}
          </button>
          <div className="flex-1 min-w-0">
            <h2 className={`font-bold text-slate-800 dark:text-white text-lg transition-all ${task.completed ? 'line-through text-slate-400' : ''}`}>{task.title}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Badge color={PRI_COLORS[task.priority]}>{PRI_ICONS[task.priority]} {PRI_LABELS[task.priority]}</Badge>
              <Badge color="slate">{CAT_ICONS[task.category]} {task.category}</Badge>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                task.completed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                               : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
              }`}>
                {task.completed ? '✅ Terminée' : '⏳ En cours'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => onEdit(task)} className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-emerald-600 flex items-center justify-center text-sm transition-all hover:scale-110" title="Modifier">✏️</button>
            <button onClick={handleClose} className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center transition-all hover:rotate-90 hover:scale-110">✕</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 dark:border-slate-700 px-6 animate-fade-up anim-fill" style={{ animationDelay: '60ms' }}>
          {([
            { id: 'details', label: '📋 Détails' },
            { id: 'members', label: `👥 Membres (${task.members.length})` },
            { id: 'history', label: '📜 Historique' },
          ] as { id: Tab; label: string }[]).map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-all duration-200 ${
                tab === t.id
                  ? 'border-emerald-500 text-emerald-700 dark:text-emerald-400'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto">

          {/* ── DÉTAILS ── */}
          {tab === 'details' && (
            <div className="p-6 space-y-5">

              {/* Description */}
              <div className="animate-fade-up anim-fill" style={{ animationDelay: '60ms' }}>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Description</p>
                {task.description ? (
                  <p className="text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 leading-relaxed">
                    {task.description}
                  </p>
                ) : (
                  <p className="text-sm text-slate-400 italic bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4">Aucune description renseignée.</p>
                )}
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-2 gap-3 animate-fade-up anim-fill" style={{ animationDelay: '120ms' }}>

                {/* Priorité */}
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Priorité</p>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{PRI_ICONS[task.priority]}</span>
                    <span className={`text-sm font-semibold ${
                      task.priority === 'high' ? 'text-red-600' :
                      task.priority === 'medium' ? 'text-amber-600' : 'text-emerald-600'
                    }`}>{PRI_LABELS[task.priority]}</span>
                  </div>
                </div>

                {/* Catégorie */}
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Catégorie</p>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{CAT_ICONS[task.category]}</span>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{task.category}</span>
                  </div>
                </div>

                {/* Statut */}
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Statut</p>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{task.completed ? '✅' : '⏳'}</span>
                    <span className={`text-sm font-semibold ${task.completed ? 'text-emerald-600' : 'text-blue-600'}`}>
                      {task.completed ? 'Terminée' : 'En cours'}
                    </span>
                  </div>
                </div>

                {/* Assignée à */}
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Assignée à</p>
                  {task.assignedTo ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                        {getInitials(task.assignedTo)}
                      </div>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {task.assignedTo.firstName} {task.assignedTo.lastName}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400 italic">Non assignée</span>
                  )}
                </div>

                {/* Échéance */}
                <div className={`rounded-xl p-4 border ${
                  isOverdue ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' :
                  isDueSoon ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' :
                  'bg-slate-50 dark:bg-slate-700/50 border-slate-100 dark:border-slate-700'
                }`}>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Échéance</p>
                  {task.dueDate ? (
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{isOverdue ? '🚨' : isDueSoon ? '⏰' : '📅'}</span>
                        <span className={`text-sm font-semibold ${
                          isOverdue ? 'text-red-600' : isDueSoon ? 'text-amber-600' : 'text-slate-700 dark:text-slate-200'
                        }`}>{fmtDate(task.dueDate)}</span>
                      </div>
                      {!task.completed && dueDays !== null && (
                        <p className={`text-[10px] mt-0.5 font-medium ${
                          isOverdue ? 'text-red-500' : isDueSoon ? 'text-amber-500' : 'text-slate-400'
                        }`}>
                          {isOverdue
                            ? `En retard de ${Math.abs(dueDays)} jour${Math.abs(dueDays) > 1 ? 's' : ''}`
                            : dueDays === 0 ? "Aujourd'hui !"
                            : `Dans ${dueDays} jour${dueDays > 1 ? 's' : ''}`}
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400 italic">Pas de date limite</span>
                  )}
                </div>

                {/* Créée le */}
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Créée le</p>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🗓️</span>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{fmtDate(task.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Actions rapides */}
              <div className="flex gap-3 pt-1 animate-fade-up anim-fill" style={{ animationDelay: '200ms' }}>
                <Button onClick={() => onToggle(task.id)} className="flex-1">
                  {task.completed ? '↩ Réouvrir' : '✅ Marquer terminée'}
                </Button>
                <Button variant="secondary" onClick={() => onEdit(task)} className="flex-1">
                  ✏️ Modifier
                </Button>
              </div>
            </div>
          )}

          {/* ── MEMBRES ── */}
          {tab === 'members' && (
            <div className="p-6">
              <div className="mb-4 pb-4 border-b border-slate-100 dark:border-slate-700 animate-fade-up anim-fill">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Assignée à</p>
                {task.assignedTo ? (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-bold text-white">{getInitials(task.assignedTo)}</div>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{task.assignedTo.firstName} {task.assignedTo.lastName}</span>
                    <button onClick={() => onAssign(task.id, undefined)} className="ml-auto text-xs text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">✕ Retirer</button>
                  </div>
                ) : (
                  <select className="text-xs text-slate-500 bg-transparent border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 cursor-pointer hover:border-emerald-400 transition-colors w-full"
                    onChange={e => { const m = task.members.find(tm => tm.id === e.target.value); if (m) onAssign(task.id, m); }} defaultValue="">
                    <option value="">Choisir un membre…</option>
                    {task.members.map(m => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>)}
                  </select>
                )}
              </div>

              <div className="space-y-2">
                {task.members.map((m, i) => (
                  <div key={m.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-700/50 animate-stagger-in anim-fill hover:border-emerald-200 dark:hover:border-emerald-700 transition-all"
                    style={{ animationDelay: `${i * 50}ms` }}>
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white ${m.id === currentUser.id ? 'bg-emerald-600' : 'bg-slate-400'}`}>
                      {getInitials(m)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">{m.firstName} {m.lastName}</p>
                      <p className="text-xs text-slate-400">{m.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {task.assignedTo?.id === m.id && <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full">Assigné</span>}
                      {m.id === currentUser.id && <span className="text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-0.5 rounded-full">Vous</span>}
                      {m.id !== currentUser.id && (
                        <button onClick={() => onRemoveMember(task.id, m.id)}
                          className="w-7 h-7 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center text-xs transition-all hover:scale-110">✕</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {availableMembers.length > 0 && (
                <div className="mt-4 animate-fade-up anim-fill" style={{ animationDelay: `${task.members.length * 50 + 50}ms` }}>
                  <button onClick={() => setShowAddMember(!showAddMember)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-sm text-slate-500 hover:border-emerald-400 hover:text-emerald-600 transition-all">
                    <span className="text-lg">+</span> Ajouter un membre
                  </button>
                  {showAddMember && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {availableMembers.map((m, i) => (
                        <button key={m.id} onClick={() => { onAddMember(task.id, m); setShowAddMember(false); }}
                          className="flex items-center gap-2 p-2 rounded-lg border border-dashed border-slate-200 dark:border-slate-600 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all hover:scale-[1.02] animate-stagger-in anim-fill"
                          style={{ animationDelay: `${i * 40}ms` }}>
                          <div className="w-7 h-7 rounded-full bg-slate-300 flex items-center justify-center text-[10px] font-bold text-white">{getInitials(m)}</div>
                          <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{m.firstName} {m.lastName}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── HISTORIQUE ── */}
          {tab === 'history' && (
            <div className="p-6">
              {task.history.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-3xl mb-2">📭</div>
                  <p className="text-sm text-slate-400">Aucun historique disponible.</p>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-100 dark:bg-slate-700" />
                  <div className="space-y-4">
                    {[...task.history].reverse().map((h, i) => (
                      <div key={h.id}
                        className="flex gap-4 relative animate-stagger-in anim-fill"
                        style={{ animationDelay: `${i * 50}ms` }}>
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-xs font-bold text-emerald-700 dark:text-emerald-400 flex-shrink-0 z-10">
                          {getInitials(h.author)}
                        </div>
                        <div className="flex-1 pb-2">
                          <p className="text-sm text-slate-700 dark:text-slate-200">
                            <span className="font-semibold text-slate-800 dark:text-white">{h.author.firstName}</span>{' '}{h.action}
                            {h.newValue && <span className="text-emerald-600 font-medium"> → {h.newValue}</span>}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{fmtTime(h.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
