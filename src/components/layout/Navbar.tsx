import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { useTheme } from '../../context/ThemeContext';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { toggleTheme, isDark } = useTheme();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  const ThemeIcon = () => isDark ? (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  );

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-emerald-700/98 backdrop-blur shadow-lg shadow-emerald-900/20 border-b border-emerald-600'
        : 'bg-emerald-700/95 backdrop-blur-sm'
    }`}>
      <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
        {/* Logo */}
        <button onClick={() => navigate('/')} className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-white/30 transition-colors">
            <span className="text-white font-bold text-sm">✓</span>
          </div>
          <span className="font-bold text-white text-lg">Task<span className="text-emerald-200">Flow</span></span>
        </button>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6 text-sm text-emerald-100">
          <a href="#features" className="hover:text-white transition-colors">Fonctionnalités</a>
          <a href="#how" className="hover:text-white transition-colors">Comment ça marche</a>
        </div>

        {/* CTAs + Theme toggle */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={toggleTheme}
            title={isDark ? 'Mode clair' : 'Mode sombre'}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-emerald-100 hover:bg-white/20 transition-colors"
          >
            <ThemeIcon />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 rounded-lg transition-colors"
          >
            Connexion
          </button>
          <button
            onClick={() => navigate('/register')}
            className="px-4 py-2 text-sm font-semibold bg-white text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors shadow-sm"
          >
            Commencer gratuit
          </button>
        </div>

        {/* Mobile */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-emerald-100 hover:bg-white/20 transition-colors"
          >
            <ThemeIcon />
          </button>
          <button className="p-2 rounded-lg text-emerald-100 hover:bg-white/20" onClick={() => setOpen(!open)}>
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-emerald-800 border-t border-emerald-600 px-5 py-4 flex flex-col gap-3">
          <a href="#features" className="text-sm text-emerald-100 hover:text-white" onClick={() => setOpen(false)}>Fonctionnalités</a>
          <a href="#how" className="text-sm text-emerald-100 hover:text-white" onClick={() => setOpen(false)}>Comment ça marche</a>
          <div className="flex gap-2 pt-2 border-t border-emerald-600">
            <button
              onClick={() => navigate('/login')}
              className="flex-1 py-2 text-sm font-semibold text-white border border-white/30 rounded-lg hover:bg-white/10 transition-colors"
            >Connexion</button>
            <button
              onClick={() => navigate('/register')}
              className="flex-1 py-2 text-sm font-semibold bg-white text-emerald-700 rounded-lg hover:bg-emerald-50 transition-colors"
            >S'inscrire</button>
          </div>
        </div>
      )}
    </nav>
  );
};
