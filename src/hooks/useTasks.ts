import { useState, useCallback, useMemo, useEffect } from 'react';
import { Task, TaskFilters, TaskStats, TaskMember, HistoryEntry } from '../types/task';

// Tasks are stored per user: taskflow_tasks_v2_{userId}
// Falls back to shared key for demo/unauthenticated mode
function getStorageKey(userId?: string) {
  return userId ? `taskflow_tasks_v2_${userId}` : 'taskflow_tasks_v2';
}

const NOTIF_KEY = 'taskflow_notifications';

// Default current user (overridden by auth when available)
const DEFAULT_USER: TaskMember = {
  id: 'u1', firstName: 'Marie', lastName: 'Dupont', email: 'marie@exemple.com'
};

const CURRENT_USER: TaskMember = DEFAULT_USER;

const TEAM_MEMBERS: TaskMember[] = [];

export { CURRENT_USER, TEAM_MEMBERS };

function makeHistory(action: string, author: TaskMember, taskId: string, oldValue?: string, newValue?: string): HistoryEntry {
  return {
    id: Date.now().toString() + Math.random(),
    taskId,
    author,
    action,
    oldValue,
    newValue,
    timestamp: new Date().toISOString(),
  };
}

const SEED: Task[] = [
  {
    id: '1', title: 'Préparer la présentation client', description: 'Slides pour la réunion de vendredi',
    priority: 'high', category: 'Travail', dueDate: '2025-04-25', completed: false, createdAt: '2025-04-15',
    assignedTo: TEAM_MEMBERS[1],
    members: [TEAM_MEMBERS[0], TEAM_MEMBERS[1], TEAM_MEMBERS[2]],
    comments: [],
    history: [
      makeHistory('Tâche créée', TEAM_MEMBERS[0], '1'),
      makeHistory('Assignée à', TEAM_MEMBERS[0], '1', undefined, 'Thomas Bernard'),
      makeHistory('Membres ajoutés', TEAM_MEMBERS[0], '1', undefined, 'Sophie Martin'),
    ]
  },
  {
    id: '2', title: 'Réviser les algorithmes de tri', priority: 'high', category: 'Études',
    dueDate: '2025-04-28', completed: false, createdAt: '2025-04-14',
    members: [TEAM_MEMBERS[0]],
    comments: [],
    history: [makeHistory('Tâche créée', TEAM_MEMBERS[0], '2')]
  },
  {
    id: '3', title: 'Séance de sport — cardio 45 min', priority: 'medium', category: 'Santé',
    dueDate: '2025-04-22', completed: true, createdAt: '2025-04-14',
    members: [TEAM_MEMBERS[0]],
    comments: [],
    history: [
      makeHistory('Tâche créée', TEAM_MEMBERS[0], '3'),
      makeHistory('Statut modifié', TEAM_MEMBERS[0], '3', 'En cours', 'Terminée'),
    ]
  },
  {
    id: '4', title: 'Faire les courses hebdomadaires', priority: 'low', category: 'Personnel',
    dueDate: '2025-04-26', completed: false, createdAt: '2025-04-13',
    assignedTo: TEAM_MEMBERS[0],
    members: [TEAM_MEMBERS[0], TEAM_MEMBERS[3]],
    comments: [],
    history: [makeHistory('Tâche créée', TEAM_MEMBERS[0], '4')]
  },
  {
    id: '5', title: 'Corriger les bugs du composant Auth', priority: 'high', category: 'Travail',
    dueDate: '2025-04-23', completed: false, createdAt: '2025-04-13',
    assignedTo: TEAM_MEMBERS[2],
    members: [TEAM_MEMBERS[0], TEAM_MEMBERS[2], TEAM_MEMBERS[4]],
    comments: [],
    history: [makeHistory('Tâche créée', TEAM_MEMBERS[0], '5')]
  },
];

function load(userId?: string): Task[] {
  try {
    const key = getStorageKey(userId);
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw);
    if (!userId) {
      const legacy = localStorage.getItem('taskflow_tasks_v2');
      return legacy ? JSON.parse(legacy) : SEED;
    }
    return []; // nouvel utilisateur → liste vide
  } catch { return []; }
}

function save(tasks: Task[], userId?: string) {
  localStorage.setItem(getStorageKey(userId), JSON.stringify(tasks));
}

const DEFAULT_FILTERS: TaskFilters = { status: 'all', priority: 'all', search: '' };

export function useTasks(userId?: string, authUser?: { id: string; firstName: string; lastName: string; email: string } | null) {
  const [tasks, setTasks] = useState<Task[]>(() => load(userId));

  // Build currentUser from the authenticated user if available, fallback to DEFAULT_USER
  const currentUser: TaskMember = authUser
    ? { id: authUser.id, firstName: authUser.firstName, lastName: authUser.lastName, email: authUser.email }
    : CURRENT_USER;
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);

  useEffect(() => {
  setTasks(load(userId));
  setFilters(DEFAULT_FILTERS);
}, [userId]);

const update = useCallback((fn: (t: Task[]) => Task[]) => {
  setTasks(prev => { const next = fn(prev); save(next, userId); return next; });
}, [userId]);

  const addTask = useCallback((data: Omit<Task, 'id' | 'createdAt' | 'completed' | 'members' | 'history'>) => {
    const t: Task = {
      ...data,
      id: Date.now().toString(),
      completed: false,
      createdAt: new Date().toISOString().split('T')[0],
      members: data.assignedTo ? [currentUser, data.assignedTo] : [currentUser],
      history: [makeHistory('Tâche créée', currentUser, Date.now().toString())],
    };
    update(prev => [t, ...prev]);
    return t;
  }, [update]);

  const updateTask = useCallback((id: string, data: Partial<Task>, historyAction?: string) => {
    update(prev => prev.map(t => {
      if (t.id !== id) return t;
      const newHistory = historyAction
        ? [...t.history, makeHistory(historyAction, currentUser, id)]
        : t.history;
      return { ...t, ...data, history: newHistory };
    }));
  }, [update]);

  const deleteTask = useCallback((id: string) => {
    update(prev => prev.filter(t => t.id !== id));
  }, [update]);

  const toggleTask = useCallback((id: string) => {
    update(prev => prev.map(t => {
      if (t.id !== id) return t;
      const completed = !t.completed;
      return {
        ...t, completed,
        history: [...t.history, makeHistory(
          completed ? 'Tâche marquée terminée' : 'Tâche réouverte',
          currentUser, id
        )]
      };
    }));
  }, [update, currentUser]);

  const assignTask = useCallback((taskId: string, member: TaskMember | undefined) => {
    update(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const members = member && !t.members.find(m => m.id === member.id)
        ? [...t.members, member] : t.members;
      return {
        ...t,
        assignedTo: member,
        members,
        history: [...t.history, makeHistory(
          member ? `Assignée à ${member.firstName} ${member.lastName}` : 'Assignation retirée',
          currentUser, taskId
        )]
      };
    }));
  }, [update, currentUser]);

  const addMember = useCallback((taskId: string, member: TaskMember) => {
    update(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      if (t.members.find(m => m.id === member.id)) return t;
      return {
        ...t,
        members: [...t.members, member],
        history: [...t.history, makeHistory(
          `${member.firstName} ${member.lastName} ajouté(e)`,
          currentUser, taskId
        )]
      };
    }));
  }, [update, currentUser]);

  const removeMember = useCallback((taskId: string, memberId: string) => {
    update(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const removed = t.members.find(m => m.id === memberId);
      return {
        ...t,
        members: t.members.filter(m => m.id !== memberId),
        assignedTo: t.assignedTo?.id === memberId ? undefined : t.assignedTo,
        history: removed ? [...t.history, makeHistory(
          `${removed.firstName} ${removed.lastName} retiré(e)`,
          currentUser, taskId
        )] : t.history
      };
    }));
  }, [update, currentUser]);

  const setFilter = useCallback((k: keyof TaskFilters, v: string) => {
    setFilters(f => ({ ...f, [k]: v }));
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const filteredTasks = useMemo(() => tasks.filter(t => {
    if (filters.status === 'active' && t.completed) return false;
    if (filters.status === 'completed' && !t.completed) return false;
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false;
    if (filters.search && !t.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  }), [tasks, filters]);

  const stats: TaskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    return {
      total, completed,
      active: total - completed,
      highPriority: tasks.filter(t => t.priority === 'high' && !t.completed).length,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }, [tasks]);

  return {
    tasks, filteredTasks, filters, stats,
    addTask, updateTask, deleteTask, toggleTask,
    assignTask, addMember, removeMember,
    setFilter, resetFilters,
    currentUser,
    teamMembers: TEAM_MEMBERS,
  };
}