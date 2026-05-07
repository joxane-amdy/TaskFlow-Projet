import React, { useEffect, useRef, useState } from 'react';

/* ── Animated counter ── */
function useCountUp(target: number, duration = 800) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(timer); }
      else setVal(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return val;
}

/* ── Card ── */
interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  delay?: number;
}
const pads = { sm: 'p-4', md: 'p-5', lg: 'p-6' };

export const Card: React.FC<CardProps> = ({ children, className = '', padding = 'md', animate = false, delay = 0 }) => (
  <div
    className={`bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm ${pads[padding]} ${animate ? 'animate-fade-up anim-fill' : ''} ${className}`}
    style={animate && delay ? { animationDelay: `${delay}ms` } : undefined}
  >
    {children}
  </div>
);

/* ── StatCard ── */
interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  color?: 'green' | 'blue' | 'amber' | 'red';
  progress?: number;
  delay?: number;
}
const colors = {
  green: { wrap: 'bg-emerald-50 dark:bg-emerald-900/30', icon: 'text-emerald-600', bar: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400' },
  blue:  { wrap: 'bg-blue-50 dark:bg-blue-900/30',       icon: 'text-blue-600',    bar: 'bg-blue-500',    text: 'text-blue-700 dark:text-blue-400'   },
  amber: { wrap: 'bg-amber-50 dark:bg-amber-900/30',     icon: 'text-amber-600',   bar: 'bg-amber-400',   text: 'text-amber-700 dark:text-amber-400'  },
  red:   { wrap: 'bg-red-50 dark:bg-red-900/30',         icon: 'text-red-500',     bar: 'bg-red-400',     text: 'text-red-600 dark:text-red-400'    },
};

export const StatCard: React.FC<StatCardProps> = ({ icon, label, value, sub, color = 'green', progress, delay = 0 }) => {
  const c = colors[color];
  const numVal = typeof value === 'number' ? value : parseInt(value as string) || 0;
  const animated = useCountUp(numVal, 900);
  const displayVal = typeof value === 'number' ? animated : value;

  return (
    <div
      className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 animate-fade-up anim-fill card-hover"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start gap-3">
        <div className={`w-11 h-11 rounded-xl ${c.wrap} flex items-center justify-center text-xl flex-shrink-0 animate-scale-in anim-fill`}
          style={{ animationDelay: `${delay + 100}ms` }}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-2xl font-bold text-slate-800 dark:text-white animate-count-up anim-fill"
            style={{ animationDelay: `${delay + 80}ms` }}>{displayVal}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</p>
          {sub && <p className={`text-xs font-semibold mt-0.5 ${c.text}`}>{sub}</p>}
        </div>
      </div>
      {progress !== undefined && (
        <div className="mt-3 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${c.bar} transition-all duration-1000 ease-out`}
            style={{ width: `${Math.min(progress, 100)}%`, transitionDelay: `${delay + 200}ms` }}
          />
        </div>
      )}
    </div>
  );
};

/* ── Badge ── */
interface BadgeProps {
  children: React.ReactNode;
  color?: 'green' | 'amber' | 'red' | 'slate' | 'blue';
}
const badgeColors = {
  green: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800',
  amber: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800',
  red:   'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800',
  slate: 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600',
  blue:  'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800',
};

export const Badge: React.FC<BadgeProps> = ({ children, color = 'slate' }) => (
  <span className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded ${badgeColors[color]}`}>
    {children}
  </span>
);

/* ── Modal ── */
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children }) => {
  const [visible, setVisible] = useState(false);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
      const t = setTimeout(() => setRendered(false), 300);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!rendered) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={`bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md border border-slate-100 dark:border-slate-700 transition-all duration-350 ${visible ? 'animate-modal-pop' : 'opacity-0 scale-95'}`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-800 dark:text-white animate-fade-down">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center transition-all duration-150 hover:rotate-90"
          >✕</button>
        </div>
        <div className="p-6 animate-fade-up anim-fill" style={{ animationDelay: '60ms' }}>{children}</div>
      </div>
    </div>
  );
};
