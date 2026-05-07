import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useTheme } from '../context/ThemeContext';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!email) e.email = "L'e-mail est requis";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Format invalide';
    if (!password) e.password = 'Le mot de passe est requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await login({ email, password });
    if (result.ok) navigate('/dashboard');
    else setErrors({ form: result.error ?? 'Identifiants incorrects.' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="absolute top-5 left-6">
        <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-emerald-600 transition-colors font-medium">
          ← Retour à l'accueil
        </button>
      </div>
      <div className="absolute top-5 right-6">
        <button onClick={toggleTheme} title={isDark ? 'Mode clair' : 'Mode sombre'}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          {isDark ? (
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
          )}
        </button>
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <button onClick={() => navigate('/')} className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-200 group-hover:bg-emerald-700 transition-colors">
              <span className="text-white font-bold text-lg">✓</span>
            </div>
            <span className="font-extrabold text-slate-800 dark:text-white text-xl">Task<span className="text-emerald-600">Flow</span></span>
          </button>
        </div>

        <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-8">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-2xl" />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">Bon retour 👋</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-7">Connectez-vous pour retrouver vos tâches.</p>

          {errors.form && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3 mb-5">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label="Adresse e-mail" type="email" placeholder="vous@exemple.com" value={email}
              onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })); }}
              error={errors.email} autoComplete="email" />
            <div>
              <Input label="Mot de passe" type="password" placeholder="••••••••" value={password}
                onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })); }}
                error={errors.password} autoComplete="current-password" />
              <div className="text-right mt-1.5">
                <Link to="/reset-password" className="text-xs text-emerald-600 hover:text-emerald-700 font-medium transition-colors">
                  Mot de passe oublié ?
                </Link>
              </div>
            </div>
            <Button type="submit" fullWidth isLoading={isLoading} size="lg">Se connecter</Button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-100 dark:bg-slate-700" />
            <span className="text-xs text-slate-400 uppercase tracking-wider">ou</span>
            <div className="flex-1 h-px bg-slate-100 dark:bg-slate-700" />
          </div>

          <p className="text-center text-sm text-slate-400 dark:text-slate-500 mb-5">
            La connexion sociale n'est pas disponible en mode démo.
          </p>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Pas encore de compte ?{' '}
            <Link to="/register" className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors">S'inscrire</Link>
          </p>
        </div>
      </div>
    </div>
  );
};