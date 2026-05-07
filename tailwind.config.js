/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        emerald: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
      },
      keyframes: {
        /* Entrées */
        'fade-in': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-down': {
          '0%':   { opacity: '0', transform: 'translateY(-12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-left': {
          '0%':   { opacity: '0', transform: 'translateX(-16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%':   { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in-right': {
          '0%':   { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        /* Modals */
        'modal-backdrop': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'modal-pop': {
          '0%':   { opacity: '0', transform: 'scale(0.94) translateY(12px)' },
          '60%':  { opacity: '1', transform: 'scale(1.01) translateY(-2px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        /* Sidebar */
        'sidebar-item': {
          '0%':   { opacity: '0', transform: 'translateX(-10px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        /* Notifications */
        'notif-drop': {
          '0%':   { opacity: '0', transform: 'translateY(-8px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        /* Stat counters */
        'count-up': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        /* Progress bar */
        'bar-grow': {
          '0%':   { width: '0%' },
          '100%': { width: 'var(--bar-width)' },
        },
        /* Pulse dot */
        'ping-soft': {
          '0%, 100%': { transform: 'scale(1)',    opacity: '1'   },
          '50%':       { transform: 'scale(1.15)', opacity: '0.7' },
        },
        /* Toast */
        'toast-in': {
          '0%':   { opacity: '0', transform: 'translateX(-50%) translateY(12px) scale(0.95)' },
          '60%':  { opacity: '1', transform: 'translateX(-50%) translateY(-3px) scale(1.01)' },
          '100%': { opacity: '1', transform: 'translateX(-50%) translateY(0) scale(1)' },
        },
        /* Card hover shine */
        'shine': {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center'  },
        },
        /* Spinner */
        'spin-smooth': {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        /* Stagger list */
        'stagger-in': {
          '0%':   { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        /* Calendar cell */
        'cell-pop': {
          '0%':   { transform: 'scale(0.8)', opacity: '0' },
          '80%':  { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)',   opacity: '1' },
        },
        /* Comment bubble */
        'bubble-in': {
          '0%':   { opacity: '0', transform: 'scale(0.85) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        /* Check bounce */
        'check-pop': {
          '0%':   { transform: 'scale(0)' },
          '60%':  { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in':        'fade-in 0.35s ease both',
        'fade-up':        'fade-up 0.4s cubic-bezier(0.16,1,0.3,1) both',
        'fade-down':      'fade-down 0.35s cubic-bezier(0.16,1,0.3,1) both',
        'fade-left':      'fade-left 0.4s cubic-bezier(0.16,1,0.3,1) both',
        'scale-in':       'scale-in 0.3s cubic-bezier(0.16,1,0.3,1) both',
        'slide-in-right': 'slide-in-right 0.4s cubic-bezier(0.16,1,0.3,1) both',
        'modal-backdrop': 'modal-backdrop 0.25s ease both',
        'modal-pop':      'modal-pop 0.45s cubic-bezier(0.16,1,0.3,1) both',
        'sidebar-item':   'sidebar-item 0.35s cubic-bezier(0.16,1,0.3,1) both',
        'notif-drop':     'notif-drop 0.3s cubic-bezier(0.16,1,0.3,1) both',
        'count-up':       'count-up 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'ping-soft':      'ping-soft 2s ease-in-out infinite',
        'toast-in':       'toast-in 0.45s cubic-bezier(0.16,1,0.3,1) both',
        'spin-smooth':    'spin-smooth 0.8s linear infinite',
        'stagger-in':     'stagger-in 0.4s cubic-bezier(0.16,1,0.3,1) both',
        'cell-pop':       'cell-pop 0.35s cubic-bezier(0.16,1,0.3,1) both',
        'bubble-in':      'bubble-in 0.3s cubic-bezier(0.16,1,0.3,1) both',
        'check-pop':      'check-pop 0.3s cubic-bezier(0.16,1,0.3,1) both',
      },
    },
  },
  plugins: [],
};
