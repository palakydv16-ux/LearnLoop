import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Lock, Sparkles, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';
import { DynamicIcon } from '../components/DynamicIcon';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { LoopMascot } from '../components/LoopMascot';

export function AchievementsPage() {
  const [badges, setBadges] = useState([]);
  const [stats, setStats] = useState({ total: 0, unlocked: 0, claimed: 0 });
  const [loading, setLoading] = useState(true);
  const [claimingKey, setClaimingKey] = useState(null);
  const [revealBadge, setRevealBadge] = useState(null);
  const [confetti, setConfetti] = useState(false);

  const loadBadges = async () => {
    try {
      const { data } = await api.get('/achievements');
      setBadges(data.data.badges || []);
      setStats(data.data.stats || { total: 0, unlocked: 0, claimed: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBadges();
  }, []);

  const handleClaim = async (badge) => {
    setClaimingKey(badge.key);
    try {
      const { data } = await api.post(`/achievements/${badge.key}/claim`);
      setRevealBadge(data.data.badge);
      setConfetti(true);
      setTimeout(() => setConfetti(false), 2000);
      toast.success(`Claimed "${badge.title}"!`);
      await loadBadges();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setClaimingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <ConfettiBurst show={confetti} />

      <div className="rounded-3xl ll-sidebar-gradient text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D6BFFF]">
            <Award className="w-4 h-4" /> Trophy Room
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
            Achievements & Badges
          </h1>
          <p className="mt-2 text-sm text-[#E6DAF9]">
            Every badge is verified on the backend. Complete learning milestones, streaks, and
            quizzes to unlock and claim your collection.
          </p>
        </div>

        <div className="flex gap-3 shrink-0">
          <div className="px-4 py-3 rounded-2xl bg-white/12 text-center min-w-[84px]">
            <p className="font-display text-2xl font-extrabold">{stats.unlocked}</p>
            <p className="text-[11px] text-[#D6BFFF]">Unlocked</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-white/12 text-center min-w-[84px]">
            <p className="font-display text-2xl font-extrabold">{stats.claimed}</p>
            <p className="text-[11px] text-[#D6BFFF]">Claimed</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-white/12 text-center min-w-[84px]">
            <p className="font-display text-2xl font-extrabold">{stats.total}</p>
            <p className="text-[11px] text-[#D6BFFF]">Total</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-[#D6BFFF] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {badges.map((b) => {
            const pct = Math.min(100, Math.round(((b.progress || 0) / (b.threshold || 1)) * 100));
            return (
              <motion.div
                key={b.key}
                whileHover={{ y: -3 }}
                className={`p-6 rounded-2xl border flex flex-col justify-between transition ${
                  b.claimed
                    ? 'bg-white border-[#6941A5] shadow-md'
                    : b.unlocked
                    ? 'll-card-lavender border-[#6941A5] shadow-md'
                    : 'bg-white/75 border-[#EAE1F7] opacity-90'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-13 h-13 rounded-2xl flex items-center justify-center shadow-sm ${
                        b.unlocked ? 'text-white' : 'bg-[#D6BFFF] text-[#8C7CA6]'
                      }`}
                      style={b.unlocked ? { backgroundColor: b.color || '#6941A5' } : undefined}
                    >
                      <DynamicIcon name={b.icon} className="w-6.5 h-6.5" />
                    </div>

                    {b.claimed ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Claimed
                      </span>
                    ) : b.unlocked ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#6941A5] text-white text-[11px] font-bold">
                        <Sparkles className="w-3.5 h-3.5" /> Ready!
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F1FA] text-[#5A467A] text-[11px] font-semibold">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-display font-extrabold text-lg text-[#24143D]">
                    {b.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5A467A] leading-relaxed">{b.description}</p>
                  <p className="mt-2 text-[11px] font-semibold text-[#382451]">
                    Condition: {b.conditionLabel}
                  </p>
                </div>

                <div className="mt-5">
                  {b.unlocked && !b.claimed ? (
                    <button
                      type="button"
                      onClick={() => handleClaim(b)}
                      disabled={claimingKey === b.key}
                      className="w-full ll-btn-primary py-2.5 text-xs inline-flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {claimingKey === b.key ? 'Claiming...' : 'Claim Badge'}
                    </button>
                  ) : b.claimed ? (
                    <p className="text-[11px] text-emerald-700 font-semibold text-center py-1.5">
                      Claimed on {new Date(b.claimedAt).toLocaleDateString()}
                    </p>
                  ) : (
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-[#5A467A] mb-1">
                        <span>Progress</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#D6BFFF] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#6941A5] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Special Badge Reveal Modal */}
      <AnimatePresence>
        {revealBadge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24143D]/55 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.75, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl p-8 text-center shadow-2xl border border-[#D6BFFF]"
            >
              <button
                type="button"
                onClick={() => setRevealBadge(null)}
                className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-[#F5F1FA]"
              >
                <X className="w-4 h-4" />
              </button>

              <LoopMascot size={110} state="celebrate" className="mx-auto" />
              <div
                className="w-16 h-16 rounded-2xl text-white flex items-center justify-center mx-auto -mt-2 shadow-lg"
                style={{ backgroundColor: revealBadge.color || '#6941A5' }}
              >
                <DynamicIcon name={revealBadge.icon} className="w-8 h-8" />
              </div>

              <span className="inline-block mt-4 px-3 py-1 rounded-full bg-[#D6BFFF] text-[#6941A5] text-xs font-bold uppercase">
                Badge Claimed!
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#24143D]">
                {revealBadge.title}
              </h2>
              <p className="mt-2 text-sm text-[#5A467A]">{revealBadge.description}</p>

              <button
                type="button"
                onClick={() => setRevealBadge(null)}
                className="mt-6 w-full ll-btn-primary py-2.5 text-sm"
              >
                Awesome!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
