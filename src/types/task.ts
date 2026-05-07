export type Priority = 'low' | 'medium' | 'high';
export type Category = 'Travail' | 'Personnel' | 'Santé' | 'Études' | 'Autre';

export interface TaskMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface HistoryEntry {
  id: string;
  taskId: string;
  author: TaskMember;
  action: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'mention' | 'assignment' | 'due_soon' | 'completed';
  message: string;
  taskId?: string;
  taskTitle?: string;
  read: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  category: Category;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
  assignedTo?: TaskMember;
  members: TaskMember[];
  history: HistoryEntry[];
}

export interface TaskFilters {
  status: 'all' | 'active' | 'completed';
  priority: Priority | 'all';
  search: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  active: number;
  highPriority: number;
  completionRate: number;
}
