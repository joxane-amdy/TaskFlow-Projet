import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useTheme } from '../context/ThemeContext';

function strength(pwd: string): { score: number; label: string; color: string } {
  let s = 0;
  if (pwd.length >= 8) s++;
  if (/[A-Z]/.test(pwd)) s++;
  if (/[0-9]/.test(pwd)) s++;
  if (/[^a-zA-Z0-9]/.test(pwd)) s++;
  const map = [
    { label: '',          color: 'bg-slate-200 dark:bg-slate-600' },
    { label: 'Faible',    color: 'bg-red-400' },
    { label: 'Moyen',     color: 'bg-amber-400' },
    { label: 'Fort',      color: 'bg-emerald-400' },
    { label: 'Très fort', color: 'bg-emerald-600' },
  ];
  return { score: s, ...map[s] };
}

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Partial<typeof form> & { agree?: string; form?: string }>({});

  const str = strength(form.password);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(p => ({ ...p, [k]: e.target.value }));
    setErrors(p => ({ ...p, [k]: undefined }));
  };

  const validate = () => {
    const e: typeof errors = {};
    if (!form.firstName.trim()) e.firstName = 'Prénom requis';
    if (!form.lastName.trim()) e.lastName = 'Nom requis';
    if (!form.email) e.email = 'E-mail requis';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Format invalide';
    if (!form.password) e.password = 'Mot de passe requis';
    else if (form.password.length < 8) e.password = 'Minimum 8 caractères';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Les mots de passe ne correspondent pas';
    if (!agreed) e.agree = 'Veuillez accepter les conditions';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await register(form);
    if (result.ok) navigate('/dashboard');
    else setErrors({ form: result.error ?? 'Erreur lors de la création du compte.' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 flex items-center justify-center p-4 py-12">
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

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-8 relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-2xl" />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">Créer un compte ✨</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-7">Rejoignez des milliers d'utilisateurs organisés.</p>

          {errors.form && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3 mb-5">{errors.form}</div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Prénom" placeholder="Marie" value={form.firstName} onChange={set('firstName')} error={errors.firstName} />
              <Input label="Nom" placeholder="Dupont" value={form.lastName} onChange={set('lastName')} error={errors.lastName} />
            </div>
            <Input label="Adresse e-mail" type="email" placeholder="vous@exemple.com" value={form.email} onChange={set('email')} error={errors.email} />

            <div>
              <Input label="Mot de passe" type="password" placeholder="Min. 8 caractères" value={form.password} onChange={set('password')} error={errors.password} />
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${i <= str.score ? str.color : 'bg-slate-100 dark:bg-slate-700'}`} />
                    ))}
                  </div>
                  {str.label && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{str.label}</p>}
                </div>
              )}
            </div>

            <Input label="Confirmer le mot de passe" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} />

            <div className="flex items-start gap-2.5">
              <input type="checkbox" id="tos" checked={agreed}
                onChange={e => { setAgreed(e.target.checked); setErrors(p => ({ ...p, agree: undefined })); }}
                className="mt-0.5 accent-emerald-600 w-4 h-4 cursor-pointer" />
              <label htmlFor="tos" className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed cursor-pointer">
                J'accepte les <span className="text-emerald-600 hover:underline">Conditions d'utilisation</span> et la <span className="text-emerald-600 hover:underline">Politique de confidentialité</span>
              </label>
            </div>
            {errors.agree && <p className="text-xs text-red-500 -mt-2">{errors.agree}</p>}

            <Button type="submit" fullWidth isLoading={isLoading} size="lg">Créer mon compte</Button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  );
};