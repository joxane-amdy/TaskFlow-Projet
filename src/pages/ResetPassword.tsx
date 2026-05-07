import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useTheme } from '../context/ThemeContext';

type Step = 'email' | 'sent' | 'newPassword' | 'done';

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { resetPassword, setNewPassword } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwdErrs, setPwdErrs] = useState<{ pwd?: string; confirm?: string }>({});
  const [loading, setLoading] = useState(false);

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { setEmailErr("L'e-mail est requis"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailErr('Format invalide'); return; }
    setLoading(true);
    const result = await resetPassword(email);
    setLoading(false);
    if (!result.ok) { setEmailErr(result.error ?? 'Erreur inconnue.'); return; }
    setStep('sent');
  };

  const submitPwd = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof pwdErrs = {};
    if (!pwd || pwd.length < 8) errs.pwd = 'Minimum 8 caractères';
    if (pwd !== confirm) errs.confirm = 'Les mots de passe ne correspondent pas';
    setPwdErrs(errs);
    if (Object.keys(errs).length) return;
    const result = await setNewPassword(email, pwd);
    if (result.ok) setStep('done');
    else setPwdErrs({ pwd: result.error });
  };

  const STEPS: Step[] = ['email', 'sent', 'newPassword', 'done'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="absolute top-5 left-6">
        <button onClick={() => navigate('/login')} className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-emerald-600 transition-colors font-medium">
          ← Retour à la connexion
        </button>
      </div>
      <div className="absolute top-5 right-6">
        <button onClick={toggleTheme} className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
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
          <button onClick={() => navigate('/')} className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-200">
              <span className="text-white font-bold text-lg">✓</span>
            </div>
            <span className="font-extrabold text-slate-800 dark:text-white text-xl">Task<span className="text-emerald-600">Flow</span></span>
          </button>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-8 relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-2xl" />

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center border-2 transition-all ${
                  s === step ? 'bg-emerald-600 border-emerald-600 text-white'
                    : (STEPS.indexOf(s) < STEPS.indexOf(step)
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 border-emerald-400 text-emerald-700 dark:text-emerald-400'
                        : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-400')
                }`}>
                  {STEPS.indexOf(s) < STEPS.indexOf(step) ? '✓' : i + 1}
                </div>
                {i < 3 && <div className={`flex-1 h-px max-w-[40px] ${STEPS.indexOf(s) < STEPS.indexOf(step) ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-600'}`} />}
              </React.Fragment>
            ))}
          </div>

          {step === 'email' && (
            <>
              <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-5">🔑</div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white text-center mb-1">Mot de passe oublié ?</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-7">
                Entrez votre e-mail pour vérifier que votre compte existe.
              </p>
              <form onSubmit={submitEmail} className="flex flex-col gap-4">
                <Input label="Adresse e-mail" type="email" placeholder="vous@exemple.com" value={email}
                  onChange={e => { setEmail(e.target.value); setEmailErr(''); }} error={emailErr} autoFocus />
                <Button type="submit" fullWidth isLoading={loading} size="lg">Vérifier mon e-mail</Button>
              </form>
            </>
          )}

          {step === 'sent' && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-3xl mx-auto mb-5">✉️</div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">Compte vérifié !</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
                Le compte <span className="font-semibold text-emerald-600">{email}</span> a été trouvé. Définissez un nouveau mot de passe.
              </p>
              <Button fullWidth size="lg" onClick={() => setStep('newPassword')}>Définir un nouveau mot de passe →</Button>
            </div>
          )}

          {step === 'newPassword' && (
            <>
              <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-5">🔒</div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white text-center mb-1">Nouveau mot de passe</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-7">Choisissez un mot de passe fort et mémorable.</p>
              <form onSubmit={submitPwd} className="flex flex-col gap-4">
                <Input label="Nouveau mot de passe" type="password" placeholder="Min. 8 caractères" value={pwd}
                  onChange={e => { setPwd(e.target.value); setPwdErrs(p => ({ ...p, pwd: undefined })); }}
                  error={pwdErrs.pwd} />
                <Input label="Confirmer le mot de passe" type="password" placeholder="••••••••" value={confirm}
                  onChange={e => { setConfirm(e.target.value); setPwdErrs(p => ({ ...p, confirm: undefined })); }}
                  error={pwdErrs.confirm} />
                <Button type="submit" fullWidth size="lg">Réinitialiser le mot de passe</Button>
              </form>
            </>
          )}

          {step === 'done' && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-3xl mx-auto mb-5">✅</div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">Mot de passe mis à jour !</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">Votre mot de passe a été réinitialisé avec succès.</p>
              <Button fullWidth size="lg" onClick={() => navigate('/login')}>Se connecter maintenant</Button>
            </div>
          )}

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            <Link to="/login" className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors">
              ← Retour à la connexion
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};