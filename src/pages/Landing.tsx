import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';

const FEATURES = [
  { icon: '✅', title: 'Gestion simple', desc: 'Créez et organisez vos tâches en quelques secondes. Interface épurée, zéro distraction.' },
  { icon: '🎯', title: 'Priorités claires', desc: 'Haute, moyenne ou basse priorité. Concentrez-vous sur ce qui compte vraiment.' },
  { icon: '📊', title: 'Suivi visuel', desc: 'Statistiques claires sur votre productivité. Voyez vos progrès en temps réel.' },
  { icon: '🔍', title: 'Filtres rapides', desc: 'Retrouvez n\'importe quelle tâche instantanément grâce à la recherche et aux filtres.' },
  { icon: '📂', title: 'Catégories', desc: 'Classez vos tâches par catégorie : Travail, Études, Santé, Personnel...' },
  { icon: '📅', title: 'Dates d\'échéance', desc: 'Définissez des échéances et repérez immédiatement les tâches en retard.' },
];

const STEPS = [
  { num: '1', title: 'Créez un compte', desc: 'Inscription gratuite en 30 secondes. Pas de carte bancaire requise.' },
  { num: '2', title: 'Ajoutez vos tâches', desc: 'Saisissez vos tâches, définissez la priorité, la catégorie et la date.' },
  { num: '3', title: 'Accomplissez plus', desc: 'Filtrez, cochez, suivez votre avancement et célébrez vos victoires.' },
];

const TESTIMONIALS = [
  { name: 'Sophie M.', role: 'Designer freelance', text: 'TaskFlow a transformé ma façon de m\'organiser. Simple, efficace, et agréable à utiliser.' },
  { name: 'Lucas D.', role: 'Étudiant en informatique', text: 'Enfin un gestionnaire de tâches sans fioritures. J\'adore la propreté de l\'interface.' },
  { name: 'Amina K.', role: 'Chef de projet', text: 'Je recommande TaskFlow à toute mon équipe. Prise en main immédiate et suivi parfait.' },
];

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 font-sans">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative pt-24 pb-20 px-6 overflow-hidden bg-gradient-to-b from-emerald-50 via-white to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
        <div className="absolute top-0 right-0 w-[480px] h-[480px] bg-emerald-100 dark:bg-emerald-900/20 rounded-full opacity-40 blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-emerald-50 dark:bg-emerald-900/10 rounded-full opacity-60 blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
              ✦ Gratuit et simple à utiliser
            </span>

            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-5">
              Organisez vos tâches,<br />
              <span className="text-emerald-600">accomplissez plus.</span>
            </h1>

            <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed mb-8 max-w-xl">
              TaskFlow est l'application de gestion de tâches la plus simple et efficace. Créez, priorisez et suivez vos tâches en quelques clics.
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              <Button size="lg" onClick={() => navigate('/register')}>Commencer gratuitement →</Button>
            </div>

            <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
              {['Gratuit pour toujours', 'Sans carte bancaire', 'Données privées'].map(label => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="text-emerald-500 font-bold text-base">✓</span>
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Hero preview card */}
          <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-[380px]">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm">Mes tâches du jour</span>
                <span className="text-xs bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-semibold">3 / 5</span>
              </div>
              {[
                { title: 'Préparer la présentation', done: false, pri: '🔴', cat: 'Travail' },
                { title: 'Réviser les cours', done: false, pri: '🔴', cat: 'Études' },
                { title: 'Séance de sport', done: true, pri: '🟡', cat: 'Santé' },
                { title: 'Faire les courses', done: false, pri: '🟢', cat: 'Personnel' },
              ].map((t, i) => (
                <div key={i} className={`flex items-center gap-3 py-2.5 border-b border-slate-50 dark:border-slate-700 last:border-0 ${t.done ? 'opacity-50' : ''}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center text-[9px] ${t.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-500'}`}>
                    {t.done && '✓'}
                  </div>
                  <span className={`flex-1 text-sm ${t.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>{t.title}</span>
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-medium">{t.cat}</span>
                  <span className="text-sm">{t.pri}</span>
                </div>
              ))}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>Progression</span><span className="font-semibold text-emerald-600">25%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '25%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats band */}
        <div className="max-w-5xl mx-auto mt-16 grid grid-cols-3 gap-6 relative z-10">
          {[['12 000+', 'Utilisateurs actifs'], ['98%', 'Taux de satisfaction'], ['3,2M', 'Tâches complétées']].map(([v, l]) => (
            <div key={l} className="text-center py-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
              <div className="text-2xl font-extrabold text-emerald-600 mb-0.5">{v}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-20 px-6 bg-white dark:bg-slate-900">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block mb-2">Fonctionnalités</span>
            <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-3">Tout ce dont vous avez besoin</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">Simple mais complet. Chaque fonctionnalité a été pensée pour vous faire gagner du temps.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {FEATURES.map(f => (
              <div key={f.title} className="group p-6 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-700 hover:shadow-md hover:-translate-y-1 transition-all duration-200 bg-white dark:bg-slate-800">
                <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/50 transition-colors">{f.icon}</div>
                <h3 className="font-bold text-slate-800 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="py-20 px-6 bg-emerald-50 dark:bg-slate-800">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block mb-2">Comment ça marche</span>
            <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white">Prêt en 3 étapes</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((s, i) => (
              <div key={s.num} className="relative flex flex-col items-center text-center">
                {i < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-6 left-[calc(50%+2.5rem)] right-0 h-px border-t-2 border-dashed border-emerald-200 dark:border-emerald-700" />
                )}
                <div className="w-14 h-14 rounded-full bg-emerald-600 text-white font-extrabold text-xl flex items-center justify-center mb-5 shadow-lg shadow-emerald-200 dark:shadow-emerald-900">
                  {s.num}
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-20 px-6 bg-white dark:bg-slate-900">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block mb-2">Témoignages</span>
            <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white">Ce qu'ils en pensent</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="p-6 rounded-2xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
                <div className="flex gap-0.5 mb-3">
                  {[...Array(5)].map((_, i) => <span key={i} className="text-amber-400 text-sm">★</span>)}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 italic">"{t.text}"</p>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white text-sm">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-16 px-6 bg-emerald-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-extrabold text-white mb-3">Prêt à vous organiser ?</h2>
          <p className="text-emerald-100 mb-7">Rejoignez des milliers d'utilisateurs qui accomplissent plus chaque jour.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50 focus:ring-white" onClick={() => navigate('/register')}>
              Créer un compte gratuit →
            </Button>
            <Button variant="ghost" size="lg" className="text-white border-2 border-white/30 hover:bg-white/10" onClick={() => navigate('/login')}>
              Se connecter
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
