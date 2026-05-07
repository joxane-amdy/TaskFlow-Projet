import React, { useState, useEffect } from 'react';
import { Notification } from '../../types/task';

const NOTIF_KEY = 'taskflow_notifications';

const SAMPLE_NOTIFICATIONS: Notification[] = [ ];

function loadNotifs(): Notification[] {
  try { const r = localStorage.getItem(NOTIF_KEY); return r ? JSON.parse(r) : SAMPLE_NOTIFICATIONS; }
  catch { return SAMPLE_NOTIFICATIONS; }
}
function saveNotifs(n: Notification[]) { localStorage.setItem(NOTIF_KEY, JSON.stringify(n)); }

const TYPE_ICONS: Record<string, string> = {
  mention: '💬', assignment: '👤', due_soon: '⏰', completed: '✅'
};

function fmtRelTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'À l\'instant';
  if (m < 60) return `Il y a ${m}min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h}h`;
  return `Il y a ${Math.floor(h / 24)}j`;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>(loadNotifs);
  const unread = notifications.filter(n => !n.read).length;

  const markRead = (id: string) => setNotifications(prev => {
    const next = prev.map(n => n.id === id ? { ...n, read: true } : n);
    saveNotifs(next); return next;
  });
  const markAllRead = () => setNotifications(prev => {
    const next = prev.map(n => ({ ...n, read: true }));
    saveNotifs(next); return next;
  });

  return { notifications, unread, markRead, markAllRead };
};

interface NotificationPanelProps {
  onNavigateToTask?: (taskId: string) => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({ onNavigateToTask }) => {
  const [open, setOpen] = useState(false);
  const [prevUnread, setPrevUnread] = useState(0);
  const [bellShake, setBellShake] = useState(false);
  const { notifications, unread, markRead, markAllRead } = useNotifications();

  // Shake bell when new notif arrives
  useEffect(() => {
    if (unread > prevUnread) {
      setBellShake(true);
      setTimeout(() => setBellShake(false), 600);
    }
    setPrevUnread(unread);
  }, [unread]);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`relative w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 hover:scale-110 ${bellShake ? 'animate-[wiggle_0.5s_ease]' : ''}`}
        title="Notifications"
        style={bellShake ? {
          animation: 'wiggle 0.5s ease',
        } : undefined}
      >
        <svg
          width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={`transition-transform duration-200 ${open ? 'scale-90' : ''}`}
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-ping-soft">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 z-50 overflow-hidden animate-notif-drop">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Notifications</h3>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <button onClick={markAllRead} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium transition-colors">Tout lire</button>
                )}
                <span className="text-xs text-slate-400">{unread} non lue{unread > 1 ? 's' : ''}</span>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.map((n, i) => (
                <button
                  key={n.id}
                  onClick={() => { markRead(n.id); if (n.taskId && onNavigateToTask) onNavigateToTask(n.taskId); setOpen(false); }}
                  className={`w-full flex gap-3 px-4 py-3 text-left transition-all duration-150 border-b border-slate-50 dark:border-slate-700/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 animate-stagger-in anim-fill ${!n.read ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span className="text-lg flex-shrink-0 mt-0.5">{TYPE_ICONS[n.type]}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs leading-relaxed ${!n.read ? 'font-semibold text-slate-800 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                      {n.message}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{fmtRelTime(n.createdAt)}</p>
                  </div>
                  {!n.read && <div className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-1.5 animate-ping-soft" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
