import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
}

const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed select-none';

const variants: Record<Variant, string> = {
  primary:   'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500 active:scale-[0.98] shadow-sm hover:shadow-emerald-200 hover:shadow-md',
  secondary: 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 border-2 border-emerald-200 dark:border-emerald-700 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-600 focus:ring-emerald-400',
  ghost:     'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white focus:ring-slate-300',
  danger:    'bg-red-500 text-white hover:bg-red-600 focus:ring-red-400 active:scale-[0.98]',
};

const sizes: Record<Size, string> = {
  sm: 'text-xs px-3 py-1.5 h-8',
  md: 'text-sm px-4 py-2.5 h-10',
  lg: 'text-base px-6 py-3 h-12',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary', size = 'md', isLoading = false,
  fullWidth = false, leftIcon, children, className = '', disabled, ...props
}) => (
  <button
    className={[base, variants[variant], sizes[size], fullWidth ? 'w-full' : '', className].join(' ')}
    disabled={disabled || isLoading}
    {...props}
  >
    {isLoading
      ? <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      : leftIcon}
    {children}
  </button>
);
