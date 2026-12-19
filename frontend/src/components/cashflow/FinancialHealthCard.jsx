import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Circle,
  Wallet,
  CalendarClock,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { cashflowApi } from '../../api/endpoints/cashflow';
import { useUIStore } from '../../store/useUIStore';
import { DEMO_FINANCIAL_HEALTH, formatINR } from '../../data/demoData';

const statusMeta = {
  insufficient_data: {
    label: 'Setup in progress',
    badgeClass: 'bg-[#D96B27]/12 text-[#9F4415] dark:text-[#FDAA6E] border-[#D96B27]/30',
    strokeColor: '#D96B27',
  },
  shortfall_risk: {
    label: 'Projected shortfall',
    badgeClass: 'bg-[#D9383A]/12 text-[#B91C1C] dark:text-[#FB7185] border-[#D9383A]/35',
    strokeColor: '#D9383A',
  },
  buffer_risk: {
    label: 'Cash buffer at risk',
    badgeClass: 'bg-[#D96B27]/12 text-[#9F4415] dark:text-[#FDAA6E] border-[#D96B27]/35',
    strokeColor: '#D96B27',
  },
  income_dependent: {
    label: 'Depends on future income',
    badgeClass: 'bg-[#D96B27]/12 text-[#9F4415] dark:text-[#FDAA6E] border-[#D96B27]/30',
    strokeColor: '#D96B27',
  },
  resilient: {
    label: 'Resilient forecast',
    badgeClass: 'bg-[#15803D]/12 text-[#15803D] dark:text-[#34D399] border-[#15803D]/30',
    strokeColor: '#15803D',
  },
};

export default function FinancialHealthCard({
  refreshKey,
  onOpenFinny,
  onOpenBalance,
  onOpenRecurring,
  onOpenExpense,
  hasExpenses = false,
  hasRecurring = false,
}) {
  const isDemoMode = useUIStore((s) => s.isDemoMode);
  const [liveHealth, setLiveHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (isDemoMode) {
      setLoading(false);
      setError('');
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    setLiveHealth(null);
    (async () => {
      try {
        const response = await cashflowApi.getFinancialHealth();
        if (active) setLiveHealth(response.data);
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load financial health.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshKey, refresh, isDemoMode]);

  const health = isDemoMode ? DEMO_FINANCIAL_HEALTH : liveHealth;
  const navigateTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const isInsufficient = !health || health.score == null || health.status === 'insufficient_data';
  const scoreValue = health?.score != null ? Math.max(0, Math.min(100, Number(health.score))) : 0;
  const meta = statusMeta[health?.status] || statusMeta.resilient;

  // SVG Ring geometry
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (scoreValue / 100) * circumference;

  const balanceDone = Number(health?.current_balance || 0) > 0;
  const recurringDone = hasRecurring || (health?.cash_only_runway_days > 0 && balanceDone);
  const expenseDone = hasExpenses;
  const completedSteps = [balanceDone, recurringDone, expenseDone].filter(Boolean).length;

  return (
    <section className="overflow-hidden rounded-3xl bg-[#FFFDF9] dark:bg-[#151A22] text-[#14191F] dark:text-[#F3F0EA] border border-[#DDD6C7] dark:border-[#242B36]">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        {/* Left Hero Gauge Panel (Light-theme warm paper / Dark-theme deep ink) */}
        <div className="relative overflow-hidden p-6 sm:p-8 bg-[#F6F3EC] dark:bg-[#0E1116] text-[#14191F] dark:text-[#F3F0EA] flex flex-col justify-between min-h-[290px] cockpit-paper-grain border-b lg:border-b-0 lg:border-r border-[#DDD6C7] dark:border-[#242B36]">
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#FFFDF9] dark:bg-[#242B36] border border-[#DDD6C7] dark:border-[#353C49] text-[#D96B27] dark:text-[#FA7F35] flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-semibold font-editorial text-[#14191F] dark:text-[#FFFDF9]">
                  Financial Health Index
                </h2>
                <p className="text-[11px] text-[#6B6458] dark:text-[#A0998C]">30-day cash-flow resilience</p>
              </div>
            </div>
            {!isDemoMode && (
              <button
                type="button"
                aria-label="Refresh financial health"
                disabled={loading}
                onClick={() => setRefresh((v) => v + 1)}
                className="p-2 rounded-xl hover:bg-[#EDE8DD] dark:hover:bg-white/10 text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-white disabled:opacity-50 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>

          {loading ? (
            <div role="status" className="py-10 flex items-center gap-4">
              <div className="w-24 h-24 rounded-full border-4 border-[#DDD6C7] dark:border-[#242B36] border-t-[#D96B27] animate-spin shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-40 bg-[#DDD6C7] dark:bg-[#242B36] rounded animate-pulse" />
                <div className="h-3 w-56 bg-[#EDE8DD] dark:bg-[#1E2530] rounded animate-pulse" />
                <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">Calculating your financial health…</p>
              </div>
            </div>
          ) : error ? (
            <div role="alert" className="py-8 space-y-3">
              <p className="text-sm text-[#D9383A] dark:text-[#FB7185]">{error}</p>
              <button
                type="button"
                onClick={() => setRefresh((v) => v + 1)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FFFDF9] dark:bg-[#242B36] border border-[#DDD6C7] dark:border-[#353C49] text-[#14191F] dark:text-[#F3F0EA] hover:bg-[#EDE8DD] dark:hover:bg-[#353C49]"
              >
                Retry calculation
              </button>
            </div>
          ) : isInsufficient ? (
            /* Intentional Empty / Calibration State instead of dead -/100 */
            <div className="relative my-5 flex flex-col sm:flex-row items-center gap-5">
              <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    className="stroke-[#DDD6C7] dark:stroke-[#242B36]"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#D96B27"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray="10 8"
                    initial={{ rotate: 0 }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D96B27] dark:text-[#FDAA6E]">
                    Step {completedSteps}/3
                  </span>
                  <span className="text-[11px] text-[#6B6458] dark:text-[#A0998C] mt-0.5">Calibrating</span>
                </div>
              </div>

              <div className="space-y-2 text-center sm:text-left">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${meta.badgeClass}`}>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {meta.label}
                </span>
                <h3 className="text-xl font-semibold text-[#14191F] dark:text-[#FFFDF9] font-editorial">
                  Let&apos;s build your score
                </h3>
                <p className="text-xs text-[#524C42] dark:text-[#A0998C] leading-relaxed">
                  {health?.explanation ||
                    'Add your current liquid balance and upcoming bills so FinTrack can compute your true runway and daily safe spend.'}
                </p>
              </div>
            </div>
          ) : (
            /* Live Animated Score Ring + Plain-Language Verdict */
            <div className="relative my-5 flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    className="stroke-[#DDD6C7] dark:stroke-[#242B36]"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={meta.strokeColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: targetOffset }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-4xl font-bold tracking-tight text-[#14191F] dark:text-[#FFFDF9] money-num">
                    {health.score}
                  </span>
                  <span className="text-[11px] font-medium text-[#6B6458] dark:text-[#A0998C] money-num">/ 100</span>
                </div>
              </div>

              <div className="space-y-2 text-center sm:text-left min-w-0">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${meta.badgeClass}`}>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {meta.label}
                </span>
                <p className="text-sm sm:text-base font-medium text-[#14191F] dark:text-[#FFFDF9] leading-snug">
                  {health.explanation}
                </p>
                {health.score != null && (
                  <progress
                    aria-label="Financial health score"
                    max={100}
                    value={health.score}
                    className="health-meter w-full h-1.5 mt-1"
                  />
                )}
              </div>
            </div>
          )}

          {/* Action CTA Row */}
          <div className="relative pt-2 flex flex-wrap gap-2.5">
            {isInsufficient ? (
              <>
                <button
                  type="button"
                  onClick={onOpenBalance}
                  className="rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold bg-[#D96B27] hover:bg-[#C25818] dark:bg-[#FA7F35] dark:hover:bg-[#D96B27] text-[#FFFDF9] dark:text-[#0E1116] transition-colors min-h-[44px] cursor-pointer"
                >
                  Confirm balance
                </button>
                <button
                  type="button"
                  onClick={onOpenRecurring}
                  className="rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold bg-[#FFFDF9] dark:bg-transparent border border-[#DDD6C7] dark:border-[#353C49] text-[#14191F] dark:text-[#F3F0EA] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] transition-colors min-h-[44px] cursor-pointer"
                >
                  Add bills &amp; paydays
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenFinny}
                className="inline-flex gap-2 items-center rounded-xl px-4 py-2.5 bg-[#D96B27] hover:bg-[#C25818] dark:bg-[#FA7F35] dark:hover:bg-[#D96B27] text-[#FFFDF9] dark:text-[#0E1116] text-xs sm:text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask Finny</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Panel: Score Drivers OR 3-Step Score Calibration Checklist */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
          {isInsufficient && !loading ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C]">
                  3-Step Calibration Checklist
                </h3>
                <span className="text-xs font-semibold text-[#D96B27] dark:text-[#FA7F35] money-num">
                  {completedSteps} of 3 complete
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    done: balanceDone,
                    title: 'Confirm current liquid balance',
                    desc: 'Sets your starting runway & safety floor',
                    icon: Wallet,
                    action: onOpenBalance,
                    cta: 'Set balance',
                  },
                  {
                    done: recurringDone,
                    title: 'Add recurring bills & paydays',
                    desc: 'Rent, EMIs, SIPs, and salary dates',
                    icon: CalendarClock,
                    action: onOpenRecurring,
                    cta: 'Add rules',
                  },
                  {
                    done: expenseDone,
                    title: 'Log your first daily expense',
                    desc: 'Unlocks burn velocity & category breakdown',
                    icon: Receipt,
                    action: onOpenExpense,
                    cta: 'Log spend',
                  },
                ].map((step) => {
                  const Icon = step.icon;
                  return (
                    <button
                      key={step.title}
                      type="button"
                      onClick={step.action}
                      className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[#DDD6C7] dark:border-[#242B36] bg-[#F6F3EC]/60 dark:bg-[#0E1116]/60 hover:border-[#D96B27] text-left transition-colors min-h-[56px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {step.done ? (
                          <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-[#34D399] shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#8C8476] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#14191F] dark:text-[#F3F0EA] truncate">
                            {step.title}
                          </p>
                          <p className="text-xs text-[#6B6458] dark:text-[#A0998C] truncate">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] shrink-0">
                        <Icon className="w-3.5 h-3.5 text-[#D96B27]" />
                        {step.done ? 'Edit' : step.cta}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C]">
                  What drives your score
                </h3>
                <span className="text-xs text-[#8C8476] money-num">30-day outlook</span>
              </div>

              {health ? (
                <div className="space-y-3.5">
                  {health.components.map((component) => (
                    <div key={component.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#14191F] dark:text-[#F3F0EA]">
                          {component.label}
                        </span>
                        <span className="text-xs font-semibold money-num text-[#524C42] dark:text-[#A0998C]">
                          {component.points == null
                            ? 'Pending data'
                            : `${component.points}/${component.weight}`}
                        </span>
                      </div>
                      <progress
                        aria-label={component.label}
                        value={component.points ?? 0}
                        max={component.weight}
                        className="health-meter-light w-full h-1.5"
                      />
                      <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">
                        {component.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#6B6458] dark:text-[#A0998C]">
                  Your reserve, projected cash buffer coverage, and cash-only runway determine the score.
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-3 border-t border-[#EDE8DD] dark:border-[#242B36]">
            <button
              type="button"
              onClick={() => navigateTo('decision-simulator')}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold bg-[#F6F3EC] dark:bg-[#1E2530] hover:bg-[#ECE6DA] dark:hover:bg-[#2A3342] text-[#14191F] dark:text-[#F3F0EA] border border-[#DDD6C7] dark:border-[#242B36] transition-colors min-h-[38px]"
            >
              <span>Simulate a decision</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#D96B27]" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('income-resilience')}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold bg-[#F6F3EC] dark:bg-[#1E2530] hover:bg-[#ECE6DA] dark:hover:bg-[#2A3342] text-[#14191F] dark:text-[#F3F0EA] border border-[#DDD6C7] dark:border-[#242B36] transition-colors min-h-[38px]"
            >
              <span>Test income risk</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#D96B27]" />
            </button>
          </div>
        </div>
      </div>

      {health && (
        <div className="border-t border-[#DDD6C7] dark:border-[#242B36] px-6 sm:px-8 py-4 bg-[#F6F3EC]/70 dark:bg-[#0E1116]/60">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              ['Recorded balance', formatINR(health.current_balance)],
              ['Forecast buffer gap', formatINR(health.projected_buffer_gap)],
              [
                'Cash-only runway',
                health.cash_only_runway_days >= health.horizon_days
                  ? `${health.horizon_days}+ days`
                  : `${health.cash_only_runway_days} days`,
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">{label}</p>
                <p className="text-lg sm:text-xl font-bold tracking-tight money-num mt-0.5 text-[#14191F] dark:text-[#F3F0EA]">
                  {value}
                </p>
              </div>
            ))}
          </div>
          {(health.first_negative_date || health.first_buffer_breach) && health.score != null && (
            <p className="mt-3 text-xs font-semibold text-[#D96B27] dark:text-[#FA7F35]">
              {health.first_negative_date
                ? `First projected negative closing balance: ${health.first_negative_date}.`
                : `First projected buffer breach: ${health.first_buffer_breach}.`}
            </p>
          )}
          <p className="mt-2 text-[11px] text-[#8C8476]">
            FinTrack planning indicator, not a credit score. Missing components are excluded and scored weights normalized.
          </p>
        </div>
      )}
    </section>
  );
}
