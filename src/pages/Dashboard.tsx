import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { useAuth } from '../hooks/useAuth';
import { Task } from '../types/task';
import { TaskList } from '../features/tasks/TaskList';
import { TaskCard } from '../features/tasks/TaskCard';
import { TaskForm } from '../features/tasks/TaskForm';
import { TaskDetail } from '../features/tasks/TaskDetail';
import { StatCard, Modal } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, TextArea } from '../components/ui/Input';
import { NotificationPanel } from '../components/ui/NotificationPanel';
import { CalendarPage } from './CalendarPage';

type Section = 'overview' | 'tasks' | 'calendar' | 'stats' | 'profile';

function useToast() {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);
  const toast = (m: string) => {
    setMsg(m); setShow(true);
    setTimeout(() => setShow(false), 2600);
  };
  return { msg, show, toast };
}

const NAV: { id: Section; icon: string; label: string }[] = [
  { id: 'overview',  icon: '🏠', label: "Vue d'ensemble" },
  { id: 'tasks',     icon: '📋', label: 'Mes tâches'     },
  { id: 'calendar',  icon: '📅', label: 'Calendrier'     },
  { id: 'stats',     icon: '📊', label: 'Statistiques'   },
  { id: 'profile',   icon: '👤', label: 'Profil'         },
];

const SECTION_TITLES: Record<Section, string> = {
  overview: "Vue d'ensemble", tasks: 'Mes tâches', calendar: 'Calendrier',
  stats: 'Statistiques', profile: 'Profil',
};

const WEEKLY = [
  { d: 'L', v: 4 }, { d: 'M', v: 7 }, { d: 'Me', v: 3 },
  { d: 'J', v: 8 }, { d: 'V', v: 5 }, { d: 'S', v: 6 }, { d: 'D', v: 2 },
];

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    user: authUser, logout, updateProfile, notifications,
    unreadCount,
  } = useAuth();

  const {
    filteredTasks, filters, stats, tasks,
    addTask, updateTask, deleteTask, toggleTask, setFilter, resetFilters,
    assignTask, addMember, removeMember,
    currentUser,
  } = useTasks(authUser?.id, authUser);

  const [section, setSection] = useState<Section>('overview');
  const [prevSection, setPrevSection] = useState<Section>('overview');
  const [sideOpen, setSideOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [sectionKey, setSectionKey] = useState(0);
  const { msg: toastMsg, show: toastShow, toast } = useToast();

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    firstName: authUser?.firstName ?? '',
    lastName: authUser?.lastName ?? '',
    email: authUser?.email ?? '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [profileErrors, setProfileErrors] = useState<Partial<typeof profileForm> & { form?: string }>({});
  const [profileSaving, setProfileSaving] = useState(false);

  const changeSection = (s: Section) => {
    if (s === section) return;
    setPrevSection(section);
    setSection(s);
    setSectionKey(k => k + 1);
    setSideOpen(false);
  };

  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (t: Task) => { setEditing(t); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };
  const openDetail = (t: Task) => setDetailTask(t);
  const closeDetail = () => setDetailTask(null);

  const liveDetailTask = detailTask ? tasks.find(t => t.id === detailTask.id) ?? null : null;

  const handleSubmit = (data: Omit<Task, 'id' | 'createdAt' | 'completed' | 'members' | 'history'>) => {
    if (editing) { updateTask(editing.id, data, 'Tâche modifiée'); toast('✅ Tâche modifiée !'); }
    else { addTask(data); toast('✅ Tâche créée !'); }
    closeModal();
  };

  const handleToggle = (id: string) => {
    const t = tasks.find(x => x.id === id);
    toggleTask(id);
    toast(t?.completed ? '↩️ Tâche réouverte' : '✅ Tâche terminée !');
  };

  const handleDelete = (id: string) => {
    deleteTask(id);
    toast('🗑️ Tâche supprimée');
    if (liveDetailTask?.id === id) closeDetail();
  };

  const maxWeekly = Math.max(...WEEKLY.map(d => d.v));
  const { toggleTheme, isDark } = useTheme();

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden">

      {/* ── SIDEBAR ── */}
      <aside className={[
        'fixed inset-y-0 left-0 z-40 flex flex-col w-56',
        'bg-emerald-700 dark:bg-emerald-900',
        'transition-transform duration-300 ease-out',
        sideOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      ].join(' ')}>

        {/* Logo */}
        <div className="px-5 py-5 border-b border-emerald-600 dark:border-emerald-800 animate-fade-down">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 group-hover:scale-110 transition-all duration-200">
              <span className="text-white font-bold text-sm">✓</span>
            </div>
            <span className="font-bold text-white">Task<span className="text-emerald-200">Flow</span></span>
          </button>
        </div>

        {/* Nav items — staggered */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <p className="text-[10px] font-bold text-emerald-300/70 uppercase tracking-[2px] px-5 mb-2 animate-fade-in" style={{ animationDelay: '100ms' }}>Menu</p>
          {NAV.map((item, i) => (
            <button
              key={item.id}
              onClick={() => changeSection(item.id)}
              className={[
                'w-full flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium',
                'border-l-2 transition-all duration-200',
                'animate-sidebar-item anim-fill',
                section === item.id
                  ? 'text-white bg-white/20 border-white translate-x-0'
                  : 'text-emerald-100/80 border-transparent hover:text-white hover:bg-white/10 hover:translate-x-0.5',
              ].join(' ')}
              style={{ animationDelay: `${120 + i * 50}ms` }}
            >
              <span className={`transition-transform duration-200 ${section === item.id ? 'scale-110' : ''}`}>{item.icon}</span>
              {item.label}
              {item.id === 'tasks' && stats.active > 0 && (
                <span className="ml-auto text-[10px] font-bold bg-white/20 text-white px-1.5 py-0.5 rounded-full animate-ping-soft">
                  {stats.active}
                </span>
              )}
            </button>
          ))}

          <div className="px-5 mt-4 pt-4 border-t border-emerald-600 dark:border-emerald-800">
            <button
              onClick={() => navigate('/')}
              className="w-full flex items-center gap-2.5 py-2 text-sm font-medium text-emerald-200/60 hover:text-white transition-all duration-200 hover:translate-x-0.5"
            >🚪 Déconnexion</button>
          </div>
        </nav>

        {/* User badge */}
        <div className="p-3 border-t border-emerald-600 dark:border-emerald-800 animate-fade-up anim-fill" style={{ animationDelay: '500ms' }}>
          <button
            onClick={() => changeSection('profile')}
            className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/10 transition-all duration-200 text-left group"
          >
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold text-white flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
              {currentUser.firstName[0]}{currentUser.lastName[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{currentUser.firstName} {currentUser.lastName}</p>
              <p className="text-xs text-emerald-200/60 truncate">{currentUser.email}</p>
            </div>
          </button>
        </div>
      </aside>

      {sideOpen && <div className="fixed inset-0 bg-black/30 z-30 md:hidden animate-fade-in" onClick={() => setSideOpen(false)} />}

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col md:ml-56 min-h-0">

        {/* Topbar */}
        <header className="flex items-center justify-between px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shadow-sm sticky top-0 z-20 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button className="md:hidden text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors" onClick={() => setSideOpen(true)}>
              <span className="text-xl">☰</span>
            </button>
            <div className="animate-fade-left">
              <h1 className="font-bold text-slate-800 dark:text-white transition-all">{SECTION_TITLES[section]}</h1>
              <p className="text-xs text-slate-400">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus-within:border-emerald-400 transition-all duration-200 focus-within:shadow-sm focus-within:shadow-emerald-100 bg-slate-50 dark:bg-slate-800">
              <span className="text-slate-400 text-sm">🔍</span>
              <input type="text" placeholder="Rechercher…"
                className="outline-none text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 bg-transparent w-40"
                value={filters.search}
                onChange={e => { setFilter('search', e.target.value); if (section !== 'tasks') changeSection('tasks'); }}
              />
            </div>

            <button onClick={toggleTheme}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 hover:scale-110 hover:rotate-12">
              {isDark ? '☀️' : '🌙'}
            </button>

            <NotificationPanel onNavigateToTask={(taskId) => {
              const t = tasks.find(x => x.id === taskId);
              if (t) { openDetail(t); changeSection('tasks'); }
            }} />

            <Button size="sm" onClick={openAdd} leftIcon={<span>＋</span>}>
              <span className="hidden sm:inline">Nouvelle tâche</span>
            </Button>

            <button onClick={() => changeSection('profile')}
              className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-sm font-bold text-white hover:bg-emerald-700 hover:scale-110 transition-all duration-200">
              {currentUser.firstName[0]}{currentUser.lastName[0]}
            </button>
          </div>
        </header>

        {/* ── BODY with section transition ── */}
        <main key={sectionKey} className="flex-1 overflow-y-auto p-5 dark:bg-slate-900 page-enter">

          {/* ══ OVERVIEW ══ */}
          {section === 'overview' && (
            <div className="max-w-4xl mx-auto">
              <div className="mb-6 animate-fade-up">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Bonjour, {currentUser.firstName} 👋</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Voici un aperçu de votre journée et des activités de l'équipe.</p>
              </div>

              {/* StatCards with stagger */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard icon="📋" label="Total"     value={stats.total}        color="green" progress={75}                    delay={0}   />
                <StatCard icon="✅" label="Terminées" value={stats.completed}    color="green" progress={stats.completionRate} sub={`${stats.completionRate}%`} delay={80}  />
                <StatCard icon="⏳" label="En cours"  value={stats.active}       color="blue"  progress={(stats.active / Math.max(stats.total,1)) * 100} delay={160} />
                <StatCard icon="🔥" label="Urgentes"  value={stats.highPriority} color="red"   progress={stats.highPriority * 12} delay={240} />
              </div>

              {/* Progress bar */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-5 mb-6 shadow-sm animate-fade-up anim-fill" style={{ animationDelay: '320ms' }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Progression globale</span>
                  <span className="text-sm font-bold text-emerald-600 animate-count-up anim-fill">{stats.completionRate}%</span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${stats.completionRate}%`, transitionDelay: '500ms' }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-2">{stats.completed} sur {stats.total} tâches terminées</p>
              </div>

              {/* Split layout */}
              <div className="grid md:grid-cols-2 gap-5 mb-5">
                <div>
                  <div className="flex items-center justify-between mb-3 animate-fade-up anim-fill" style={{ animationDelay: '380ms' }}>
                    <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm">Tâches prioritaires</h3>
                    <Button variant="ghost" size="sm" onClick={() => changeSection('tasks')}>Tout voir →</Button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {tasks.filter(t => !t.completed).slice(0, 4).map((t, i) => (
                      <TaskCard key={t.id} task={t} onToggle={handleToggle} onDelete={handleDelete} onEdit={openEdit} onOpenDetail={openDetail} compact index={i} />
                    ))}
                    {tasks.filter(t => !t.completed).length === 0 && (
                      <div className="text-center py-8 animate-scale-in">
                        <div className="text-3xl mb-2">🎉</div>
                        <p className="text-sm font-semibold text-slate-500">Toutes vos tâches sont terminées !</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Personal completed tasks */}
                <div className="animate-fade-up anim-fill" style={{ animationDelay: '420ms' }}>
                  <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm mb-3">Tâches récemment terminées</h3>
                  <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-4 space-y-3">
                    {tasks.filter(t => t.completed).slice(0, 6).length === 0 ? (
                      <div className="text-center py-6">
                        <div className="text-2xl mb-2">📭</div>
                        <p className="text-sm text-slate-400">Aucune tâche terminée pour l'instant.</p>
                      </div>
                    ) : (
                      tasks.filter(t => t.completed).slice(0, 6).map((t, i) => (
                        <div key={t.id}
                          className="flex items-center gap-2.5 animate-stagger-in anim-fill cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg px-1 py-0.5 transition-colors"
                          style={{ animationDelay: `${460 + i * 50}ms` }}
                          onClick={() => openDetail(t)}
                        >
                          <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                            <span className="text-emerald-600 text-xs">✓</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-slate-600 dark:text-slate-300 truncate line-through">{t.title}</p>
                          </div>
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                            t.priority === 'high' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                            t.priority === 'medium' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
                            'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                          }`}>
                            {t.priority === 'high' ? '🔥 Haute' : t.priority === 'medium' ? '⚡ Moy.' : '🟢 Basse'}
                          </span>
                        </div>
                      ))
                    )}
                    {tasks.filter(t => t.completed).length > 6 && (
                      <button onClick={() => changeSection('tasks')} className="w-full text-xs text-emerald-600 hover:text-emerald-700 font-medium pt-1 transition-colors">
                        Voir toutes ({tasks.filter(t => t.completed).length}) →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══ TASKS ══ */}
          {section === 'tasks' && (
            <div className="max-w-4xl mx-auto">
              <TaskList
                tasks={filteredTasks} filters={filters}
                onToggle={handleToggle} onDelete={handleDelete} onEdit={openEdit} onOpenDetail={openDetail}
                onFilterChange={setFilter} onResetFilters={resetFilters} onAdd={openAdd}
              />
            </div>
          )}

          {/* ══ CALENDAR ══ */}
          {section === 'calendar' && <CalendarPage tasks={tasks} onOpenTask={openDetail} />}

          {/* ══ STATS ══ */}
          {section === 'stats' && (
            <div className="max-w-4xl mx-auto">
              <h2 className="text-base font-bold text-slate-700 dark:text-slate-200 mb-5 animate-fade-up">Statistiques de productivité</h2>
              <div className="grid md:grid-cols-2 gap-5 mb-5">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 animate-fade-up anim-fill" style={{ animationDelay: '40ms' }}>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Répartition des tâches</p>
                  <div className="flex items-center gap-5">
                    <svg width="110" height="110" viewBox="0 0 110 110" className="animate-scale-in anim-fill" style={{ animationDelay: '150ms' }}>
                      <circle cx="55" cy="55" r="40" fill="none" stroke="#f1f5f9" strokeWidth="18"/>
                      <circle cx="55" cy="55" r="40" fill="none" stroke="#10b981" strokeWidth="18"
                        strokeDasharray={`${stats.completionRate * 2.51} ${251 - stats.completionRate * 2.51}`}
                        strokeLinecap="round" transform="rotate(-90 55 55)"
                        className="transition-all duration-1000 ease-out" style={{ transitionDelay: '400ms' }}
                      />
                      <circle cx="55" cy="55" r="40" fill="none" stroke="#6366f1" strokeWidth="18"
                        strokeDasharray={`${(stats.active / Math.max(stats.total, 1)) * 251} ${251 - (stats.active / Math.max(stats.total, 1)) * 251}`}
                        strokeDashoffset={`-${stats.completionRate * 2.51}`}
                        strokeLinecap="round" transform="rotate(-90 55 55)"
                      />
                      <text x="55" y="51" textAnchor="middle" fill="#1e293b" fontSize="14" fontWeight="bold">{stats.completionRate}%</text>
                      <text x="55" y="64" textAnchor="middle" fill="#94a3b8" fontSize="9">fait</text>
                    </svg>
                    <div className="flex flex-col gap-3">
                      {[
                        { label: 'Terminées', val: stats.completed, color: 'bg-emerald-500' },
                        { label: 'En cours',  val: stats.active,    color: 'bg-indigo-500' },
                        { label: 'Total',     val: stats.total,     color: 'bg-slate-300'  },
                      ].map((r, i) => (
                        <div key={r.label}
                          className="flex items-center gap-2 text-sm animate-stagger-in anim-fill"
                          style={{ animationDelay: `${200 + i * 60}ms` }}>
                          <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${r.color}`} />
                          <span className="text-slate-500">{r.label}</span>
                          <span className="font-bold text-slate-800 ml-1">{r.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 animate-fade-up anim-fill" style={{ animationDelay: '100ms' }}>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Activité cette semaine</p>
                  <div className="flex items-end gap-2 h-24">
                    {WEEKLY.map((d, i) => (
                      <div key={d.d} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className={`w-full rounded-t-md transition-all duration-700 ease-out ${i === 3 ? 'bg-emerald-500' : i === 6 ? 'bg-slate-200 dark:bg-slate-700' : 'bg-emerald-200'}`}
                          style={{
                            height: `${(d.v / maxWeekly) * 80}px`,
                            transitionDelay: `${150 + i * 60}ms`,
                            animation: `fade-up 0.5s cubic-bezier(0.16,1,0.3,1) ${150 + i * 60}ms both`,
                          }}
                        />
                        <span className="text-[10px] text-slate-400">{d.d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Categories breakdown */}
              <div className="animate-fade-up anim-fill" style={{ animationDelay: '200ms' }}>
                <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm mb-3">Tâches par catégorie</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {(['Travail', 'Personnel', 'Santé', 'Études', 'Autre'] as const).map((cat, i) => {
                    const count = tasks.filter(t => t.category === cat).length;
                    const done  = tasks.filter(t => t.category === cat && t.completed).length;
                    const rate  = count > 0 ? Math.round((done / count) * 100) : 0;
                    const icons: Record<string, string> = { Travail: '💼', Personnel: '🏠', Santé: '💪', Études: '📚', Autre: '📌' };
                    const colors: Record<string, string> = { Travail: 'text-blue-600', Personnel: 'text-purple-600', Santé: 'text-emerald-600', Études: 'text-amber-600', Autre: 'text-slate-500' };
                    const bars:   Record<string, string> = { Travail: 'bg-blue-500', Personnel: 'bg-purple-500', Santé: 'bg-emerald-500', Études: 'bg-amber-500', Autre: 'bg-slate-400' };
                    return (
                      <div key={cat}
                        className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 text-center hover:-translate-y-1 hover:shadow-md transition-all duration-200 animate-stagger-in anim-fill"
                        style={{ animationDelay: `${260 + i * 50}ms` }}>
                        <div className="text-2xl mb-1">{icons[cat]}</div>
                        <div className={`text-2xl font-extrabold ${colors[cat]} mb-0.5`}>{count}</div>
                        <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-2">{cat}</div>
                        <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full ${bars[cat]} rounded-full transition-all duration-700`} style={{ width: `${rate}%`, transitionDelay: `${400 + i * 60}ms` }} />
                        </div>
                        <div className="text-[9px] text-slate-400 mt-1">{rate}% fait</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Priority breakdown */}
              <div className="animate-fade-up anim-fill" style={{ animationDelay: '460ms' }}>
                <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm mb-3">Tâches par priorité</h3>
                <div className="grid grid-cols-3 gap-4">
                  {([
                    { key: 'high',   label: 'Haute',   icon: '🔥', color: 'text-red-600',    bar: 'bg-red-500',    bg: 'bg-red-50 dark:bg-red-900/20',    border: 'border-red-100 dark:border-red-800' },
                    { key: 'medium', label: 'Moyenne', icon: '⚡', color: 'text-amber-600',  bar: 'bg-amber-500',  bg: 'bg-amber-50 dark:bg-amber-900/20',  border: 'border-amber-100 dark:border-amber-800' },
                    { key: 'low',    label: 'Basse',   icon: '🟢', color: 'text-emerald-600', bar: 'bg-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-100 dark:border-emerald-800' },
                  ] as const).map((p, i) => {
                    const total = tasks.filter(t => t.priority === p.key).length;
                    const done  = tasks.filter(t => t.priority === p.key && t.completed).length;
                    const rate  = total > 0 ? Math.round((done / total) * 100) : 0;
                    return (
                      <div key={p.key}
                        className={`${p.bg} rounded-2xl border ${p.border} p-5 hover:-translate-y-1 hover:shadow-md transition-all duration-200 animate-stagger-in anim-fill`}
                        style={{ animationDelay: `${520 + i * 60}ms` }}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-lg">{p.icon}</span>
                          <span className={`text-2xl font-extrabold ${p.color}`}>{total}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">{p.label}</div>
                        <div className="h-1.5 bg-white/60 dark:bg-slate-700 rounded-full overflow-hidden mb-1">
                          <div className={`h-full ${p.bar} rounded-full transition-all duration-700`} style={{ width: `${rate}%`, transitionDelay: `${600 + i * 60}ms` }} />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{done} terminée{done > 1 ? 's' : ''}</span>
                          <span>{rate}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ══ PROFILE ══ */}
          {section === 'profile' && (
            <div className="max-w-xl mx-auto">
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 flex items-center gap-4 mb-5 animate-fade-up">
                <div className="w-16 h-16 rounded-full bg-emerald-600 flex items-center justify-center text-2xl font-bold text-white flex-shrink-0 hover:scale-110 transition-transform duration-200">
                  {(authUser?.firstName?.[0] ?? currentUser.firstName[0])}{(authUser?.lastName?.[0] ?? currentUser.lastName[0])}
                </div>
                <div>
                  <h2 className="font-bold text-slate-800 dark:text-white text-lg">{authUser?.firstName ?? currentUser.firstName} {authUser?.lastName ?? currentUser.lastName}</h2>
                  <p className="text-sm text-slate-500">{authUser?.email ?? currentUser.email}</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">✓ Compte actif — Plan Gratuit</p>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 animate-fade-up anim-fill" style={{ animationDelay: '80ms' }}>
                {profileErrors.form && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3 mb-4">
                    {profileErrors.form}
                  </div>
                )}
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">Informations personnelles</h3>
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Prénom" value={profileForm.firstName}
                      onChange={e => setProfileForm(f => ({ ...f, firstName: e.target.value }))} />
                    <Input label="Nom" value={profileForm.lastName}
                      onChange={e => setProfileForm(f => ({ ...f, lastName: e.target.value }))} />
                  </div>
                  <Input label="Adresse e-mail" type="email" value={profileForm.email}
                    onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))} />

                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2 pb-3 border-b border-slate-100 dark:border-slate-700">Changer le mot de passe</h3>
                  <Input label="Mot de passe actuel" type="password" placeholder="••••••••"
                    value={profileForm.currentPassword}
                    onChange={e => setProfileForm(f => ({ ...f, currentPassword: e.target.value }))}
                    error={profileErrors.currentPassword} />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Nouveau" type="password" placeholder="••••••••"
                      value={profileForm.newPassword}
                      onChange={e => setProfileForm(f => ({ ...f, newPassword: e.target.value }))}
                      error={profileErrors.newPassword} />
                    <Input label="Confirmer" type="password" placeholder="••••••••"
                      value={profileForm.confirmPassword}
                      onChange={e => setProfileForm(f => ({ ...f, confirmPassword: e.target.value }))} />
                  </div>
                  <div className="flex gap-3 pt-1">
                    <Button isLoading={profileSaving} onClick={async () => {
                      setProfileErrors({});
                      const errs: typeof profileErrors = {};
                      if (profileForm.newPassword && profileForm.newPassword.length < 8)
                        errs.newPassword = 'Minimum 8 caractères';
                      if (profileForm.newPassword !== profileForm.confirmPassword)
                        errs.confirmPassword = 'Les mots de passe ne correspondent pas';
                      if (Object.keys(errs).length) { setProfileErrors(errs); return; }
                      setProfileSaving(true);
                      const result = await updateProfile({
                        firstName: profileForm.firstName,
                        lastName: profileForm.lastName,
                        email: profileForm.email,
                        currentPassword: profileForm.currentPassword || undefined,
                        newPassword: profileForm.newPassword || undefined,
                      });
                      setProfileSaving(false);
                      if (result.ok) {
                        toast('✅ Profil mis à jour !');
                        setProfileForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }));
                      } else {
                        setProfileErrors({ form: result.error });
                      }
                    }}>Enregistrer</Button>
                    <Button variant="ghost" onClick={() => { logout(); navigate('/login'); }}>Se déconnecter</Button>
                  </div>
                </div>
              </div>

              {/* Notifications section */}
              {notifications.length > 0 && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 mt-4 animate-fade-up anim-fill" style={{ animationDelay: '160ms' }}>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">Invitations d'équipe ({notifications.filter(n => !n.read).length} nouvelles)</h3>
                  <div className="flex flex-col gap-3">
                    {notifications.map(n => (
                      <div key={n.id} className={`rounded-xl p-3 border ${n.read ? 'bg-slate-50 dark:bg-slate-700/30 border-slate-100 dark:border-slate-700' : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'}`}>
                        <p className="text-sm text-slate-700 dark:text-slate-200">
                          <span className="font-semibold">{n.invitation.fromName}</span> vous invite dans l'équipe <span className="font-semibold text-emerald-600">{n.invitation.teamName}</span>
                        </p>
                        <p className="text-xs text-slate-400 mb-2">{new Date(n.createdAt).toLocaleDateString('fr-FR')}</p>
                        {n.invitation.status === 'pending' ? (
                          <div className="flex gap-2">
                            <button onClick={() => { respondToInvitation(n.id, true); toast('✅ Invitation acceptée !'); }}
                              className="text-xs px-3 py-1 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">Accepter</button>
                            <button onClick={() => { respondToInvitation(n.id, false); toast('Invitation refusée.'); }}
                              className="text-xs px-3 py-1 bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors">Refuser</button>
                          </div>
                        ) : (
                          <span className={`text-xs font-semibold ${n.invitation.status === 'accepted' ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {n.invitation.status === 'accepted' ? '✓ Acceptée' : '✗ Refusée'}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Task detail */}
      {liveDetailTask && (
        <TaskDetail
          task={liveDetailTask} currentUser={currentUser}
          onClose={closeDetail} onToggle={handleToggle} onEdit={(t) => { closeDetail(); openEdit(t); }}
          onAssign={assignTask} onAddMember={addMember} onRemoveMember={removeMember}
        />
      )}

      {/* Form modal */}
      <Modal open={modalOpen} onClose={closeModal} title={editing ? 'Modifier la tâche' : 'Nouvelle tâche'}>
        <TaskForm task={editing} onSubmit={handleSubmit} onCancel={closeModal} />
      </Modal>

      {/* FAB */}
      <button
        onClick={openAdd}
        className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg shadow-emerald-300 flex items-center justify-center text-2xl md:hidden transition-all active:scale-90 hover:scale-110 hover:rotate-90 duration-200"
      >+</button>

      {/* Toast */}
      <div className={`fixed bottom-6 left-1/2 z-50 bg-slate-800 text-white text-sm px-5 py-3 rounded-xl shadow-xl flex items-center gap-2 transition-all duration-400 ${
        toastShow
          ? 'opacity-100 -translate-x-1/2 translate-y-0 animate-toast-in'
          : 'opacity-0 -translate-x-1/2 translate-y-3 pointer-events-none'
      }`}>
        {toastMsg}
      </div>
    </div>
  );
};