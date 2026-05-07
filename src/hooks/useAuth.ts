import { useState, useCallback } from 'react';
import { AuthState, User, LoginCredentials, RegisterCredentials } from '../types/user';

// ─── Storage keys ────────────────────────────────────────────────────────────
const SESSION_KEY  = 'taskflow_session';       // currently logged-in user id
const USERS_KEY    = 'taskflow_users';          // { [email]: StoredUser }
const NOTIF_KEY    = 'taskflow_notifications';  // { [userId]: Notification[] }

// ─── Types ───────────────────────────────────────────────────────────────────
export interface StoredUser extends User {
  password: string;
}

export interface TeamInvitation {
  id: string;
  fromUserId: string;
  fromName: string;
  toEmail: string;
  toUserId?: string;
  teamName: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface Notification {
  id: string;
  type: 'invitation';
  invitation: TeamInvitation;
  read: boolean;
  createdAt: string;
}

// ─── Low-level helpers ───────────────────────────────────────────────────────
function getUsers(): Record<string, StoredUser> {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveUsers(users: Record<string, StoredUser>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getNotifications(userId: string): Notification[] {
  try {
    const raw = localStorage.getItem(NOTIF_KEY);
    const all: Record<string, Notification[]> = raw ? JSON.parse(raw) : {};
    return all[userId] ?? [];
  } catch { return []; }
}

function saveNotification(userId: string, notif: Notification) {
  try {
    const raw = localStorage.getItem(NOTIF_KEY);
    const all: Record<string, Notification[]> = raw ? JSON.parse(raw) : {};
    all[userId] = [...(all[userId] ?? []), notif];
    localStorage.setItem(NOTIF_KEY, JSON.stringify(all));
  } catch { /* ignore */ }
}

function updateNotifications(userId: string, notifications: Notification[]) {
  try {
    const raw = localStorage.getItem(NOTIF_KEY);
    const all: Record<string, Notification[]> = raw ? JSON.parse(raw) : {};
    all[userId] = notifications;
    localStorage.setItem(NOTIF_KEY, JSON.stringify(all));
  } catch { /* ignore */ }
}

function loadSession(): AuthState {
  try {
    const userId = localStorage.getItem(SESSION_KEY);
    if (!userId) return { user: null, isAuthenticated: false, isLoading: false };
    const users = getUsers();
    const stored = Object.values(users).find(u => u.id === userId);
    if (!stored) return { user: null, isAuthenticated: false, isLoading: false };
    const { password: _pw, ...user } = stored;
    void _pw;
    return { user, isAuthenticated: true, isLoading: false };
  } catch {
    return { user: null, isAuthenticated: false, isLoading: false };
  }
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useAuth() {
  const [state, setState] = useState<AuthState>(loadSession);
  const [notifications, setNotifications] = useState<Notification[]>(() =>
    state.user ? getNotifications(state.user.id) : []
  );

  // ── Register ───────────────────────────────────────────────────────────────
  const register = useCallback(async (creds: RegisterCredentials): Promise<{ ok: boolean; error?: string }> => {
    if (!creds.email || !creds.password) return { ok: false, error: 'Champs manquants.' };

    setState(s => ({ ...s, isLoading: true }));
    await new Promise(r => setTimeout(r, 600));

    const users = getUsers();
    const emailKey = creds.email.toLowerCase().trim();

    // Email uniqueness check
    if (users[emailKey]) {
      setState(s => ({ ...s, isLoading: false }));
      return { ok: false, error: 'Un compte avec cet e-mail existe déjà.' };
    }

    const id = Date.now().toString();
    const stored: StoredUser = {
      id,
      firstName: creds.firstName.trim(),
      lastName: creds.lastName.trim(),
      email: emailKey,
      password: creds.password,
      createdAt: new Date().toISOString().split('T')[0],
    };

    users[emailKey] = stored;
    saveUsers(users);
    localStorage.setItem(SESSION_KEY, id);

    const { password: _pw, ...user } = stored;
    void _pw;
    const notifs = getNotifications(id);
    setState({ user, isAuthenticated: true, isLoading: false });
    setNotifications(notifs);
    return { ok: true };
  }, []);

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (creds: LoginCredentials): Promise<{ ok: boolean; error?: string }> => {
    if (!creds.email || !creds.password) return { ok: false, error: 'Champs manquants.' };

    setState(s => ({ ...s, isLoading: true }));
    await new Promise(r => setTimeout(r, 600));

    const users = getUsers();
    const emailKey = creds.email.toLowerCase().trim();
    const stored = users[emailKey];

    if (!stored) {
      setState(s => ({ ...s, isLoading: false }));
      return { ok: false, error: 'Aucun compte trouvé avec cet e-mail.' };
    }

    if (stored.password !== creds.password) {
      setState(s => ({ ...s, isLoading: false }));
      return { ok: false, error: 'Mot de passe incorrect.' };
    }

    localStorage.setItem(SESSION_KEY, stored.id);
    const { password: _pw, ...user } = stored;
    void _pw;
    const notifs = getNotifications(stored.id);
    setState({ user, isAuthenticated: true, isLoading: false });
    setNotifications(notifs);
    return { ok: true };
  }, []);

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
  // On supprime uniquement la session, PAS les tâches
  // Les tâches restent sous la clé taskflow_tasks_v2_{userId}
  localStorage.removeItem(SESSION_KEY);
  setState({ user: null, isAuthenticated: false, isLoading: false });
  setNotifications([]);
}, []);

  // ── Reset password (check email exists) ───────────────────────────────────
  const resetPassword = useCallback(async (email: string): Promise<{ ok: boolean; error?: string }> => {
    await new Promise(r => setTimeout(r, 500));
    const users = getUsers();
    const emailKey = email.toLowerCase().trim();
    if (!users[emailKey]) {
      return { ok: false, error: 'Aucun compte associé à cet e-mail.' };
    }
    return { ok: true };
  }, []);

  // ── Set new password (after reset flow) ───────────────────────────────────
  const setNewPassword = useCallback(async (email: string, newPassword: string): Promise<{ ok: boolean; error?: string }> => {
    const users = getUsers();
    const emailKey = email.toLowerCase().trim();
    if (!users[emailKey]) return { ok: false, error: 'Compte introuvable.' };
    users[emailKey].password = newPassword;
    saveUsers(users);
    return { ok: true };
  }, []);

  // ── Update profile ─────────────────────────────────────────────────────────
  const updateProfile = useCallback(async (updates: {
    firstName?: string;
    lastName?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (!state.user) return { ok: false, error: 'Non connecté.' };

    setState(s => ({ ...s, isLoading: true }));
    await new Promise(r => setTimeout(r, 400));

    const users = getUsers();
    const currentEmailKey = state.user.email.toLowerCase();
    const stored = users[currentEmailKey];
    if (!stored) {
      setState(s => ({ ...s, isLoading: false }));
      return { ok: false, error: 'Utilisateur introuvable.' };
    }

    // Validate current password if changing password
    if (updates.newPassword) {
      if (!updates.currentPassword) {
        setState(s => ({ ...s, isLoading: false }));
        return { ok: false, error: 'Mot de passe actuel requis.' };
      }
      if (stored.password !== updates.currentPassword) {
        setState(s => ({ ...s, isLoading: false }));
        return { ok: false, error: 'Mot de passe actuel incorrect.' };
      }
    }

    // Email change: check uniqueness
    if (updates.email && updates.email.toLowerCase().trim() !== currentEmailKey) {
      const newEmailKey = updates.email.toLowerCase().trim();
      if (users[newEmailKey]) {
        setState(s => ({ ...s, isLoading: false }));
        return { ok: false, error: 'Cet e-mail est déjà utilisé par un autre compte.' };
      }
      delete users[currentEmailKey];
      stored.email = newEmailKey;
      users[newEmailKey] = stored;
    }

    if (updates.firstName) stored.firstName = updates.firstName.trim();
    if (updates.lastName)  stored.lastName  = updates.lastName.trim();
    if (updates.newPassword) stored.password = updates.newPassword;

    saveUsers(users);

    const { password: _pw, ...user } = stored;
    void _pw;
    setState({ user, isAuthenticated: true, isLoading: false });
    return { ok: true };
  }, [state.user]);

  // ── Invitations ────────────────────────────────────────────────────────────
  const sendInvitation = useCallback(async (toEmail: string, teamName: string): Promise<{ ok: boolean; error?: string }> => {
    if (!state.user) return { ok: false, error: 'Non connecté.' };

    const users = getUsers();
    const toEmailKey = toEmail.toLowerCase().trim();
    const targetUser = users[toEmailKey];

    if (!targetUser) {
      return { ok: false, error: 'Aucun utilisateur enregistré avec cet e-mail.' };
    }
    if (targetUser.id === state.user.id) {
      return { ok: false, error: 'Vous ne pouvez pas vous inviter vous-même.' };
    }

    const invitation: TeamInvitation = {
      id: Date.now().toString(),
      fromUserId: state.user.id,
      fromName: `${state.user.firstName} ${state.user.lastName}`,
      toEmail: toEmailKey,
      toUserId: targetUser.id,
      teamName,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const notif: Notification = {
      id: Date.now().toString() + Math.random(),
      type: 'invitation',
      invitation,
      read: false,
      createdAt: new Date().toISOString(),
    };

    saveNotification(targetUser.id, notif);
    return { ok: true };
  }, [state.user]);

  const respondToInvitation = useCallback((notifId: string, accept: boolean) => {
    if (!state.user) return;
    const updated = notifications.map(n => {
      if (n.id !== notifId) return n;
      return {
        ...n,
        read: true,
        invitation: { ...n.invitation, status: (accept ? 'accepted' : 'declined') as 'accepted' | 'declined' }
      };
    });
    setNotifications(updated);
    updateNotifications(state.user.id, updated);
  }, [notifications, state.user]);

  const markNotificationRead = useCallback((notifId: string) => {
    if (!state.user) return;
    const updated = notifications.map(n => n.id === notifId ? { ...n, read: true } : n);
    setNotifications(updated);
    updateNotifications(state.user.id, updated);
  }, [notifications, state.user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return {
    ...state,
    login,
    register,
    logout,
    resetPassword,
    setNewPassword,
    updateProfile,
    notifications,
    unreadCount,
    sendInvitation,
    respondToInvitation,
    markNotificationRead,
  };
}