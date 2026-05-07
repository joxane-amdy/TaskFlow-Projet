import React from 'react';
import { useNavigate } from 'react-router-dom';

export const Footer: React.FC = () => {
  const navigate = useNavigate();
  return (
    <footer className="bg-slate-800 dark:bg-slate-950 text-slate-400 py-10 px-6">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <button onClick={() => navigate('/')} className="flex items-center gap-2">
          <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">✓</span>
          </div>
          <span className="font-bold text-white">Task<span className="text-emerald-400">Flow</span></span>
        </button>
        <p className="text-sm">© 2026 TaskFlow. Tous droits réservés.</p>
        <div className="flex gap-5 text-sm">
          {['Confidentialité', 'CGU', 'Contact'].map(l => (
            <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
          ))}
        </div>
      </div>
    </footer>
  );
};
