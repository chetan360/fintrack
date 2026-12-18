import React, { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, Sparkles, RefreshCw, ShieldCheck } from 'lucide-react';
import { cashflowApi } from '../../api/endpoints/cashflow';

const statusLabels = {
  insufficient_data: 'More data needed', shortfall_risk: 'Projected shortfall',
  buffer_risk: 'Cash buffer at risk', income_dependent: 'Depends on future income', resilient: 'Resilient forecast',
};
const money = value => new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR', maximumFractionDigits: 0}).format(Number(value));

export default function FinancialHealthCard({ refreshKey, onOpenFinny, onOpenBalance, onOpenRecurring }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setHealth(null);
    (async () => {
      try { const response = await cashflowApi.getFinancialHealth(); if (active) setHealth(response.data); }
      catch (err) { if (active) setError(err?.message || 'Unable to load financial health.'); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [refreshKey, refresh]);

  const navigateTo = id => document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});

  const statusColor = health?.status === 'resilient' ? 'text-emerald-100' : health?.status === 'shortfall_risk' ? 'text-rose-200' : health?.status === 'insufficient_data' ? 'text-slate-100' : 'text-amber-200';
  return (
    <section className="overflow-hidden rounded-[20px] bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.2fr)]">
        <div className="relative overflow-hidden p-5 sm:p-7 bg-emerald-900 text-white flex flex-col justify-between min-h-[250px]">
          <div aria-hidden="true" className="absolute -right-16 -top-24 w-64 h-64 rounded-full border-[30px] border-white/5 pointer-events-none" />
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex items-center gap-2"><Activity className="w-5 h-5 text-emerald-200" /><h2 className="text-base sm:text-lg font-semibold">Financial Health Score</h2></div>
            <button type="button" aria-label="Refresh financial health" disabled={loading} onClick={() => setRefresh(v => v + 1)} className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-50"><RefreshCw className={"w-4 h-4 " + (loading ? "animate-spin" : "")} /></button>
          </div>
          {loading && <p role="status" className="relative text-sm text-slate-200 py-8">Calculating your financial health…</p>}
          {error && <p role="alert" className="relative text-sm text-rose-200 py-8">{error}</p>}
          {health && <div className="relative mt-4">
            <div className="flex items-baseline gap-2"><span className="text-6xl sm:text-7xl font-semibold tracking-[-0.06em] font-['Outfit'] tabular-nums">{health.score ?? '—'}</span><span className="text-lg text-emerald-200">/100</span></div>
            {health.score != null && <progress aria-label="Financial health score" max={100} value={health.score} className="health-meter w-full h-2 mt-3" />}
            <p className={"text-sm font-semibold mt-3 " + statusColor}><ShieldCheck className="inline w-4 h-4 mr-1.5"/>{statusLabels[health.status] || 'Forecast available'}</p>
            <p className="text-sm text-slate-200 leading-relaxed mt-2">{health.explanation}</p>
          </div>}
          <div className="relative mt-4 flex flex-wrap gap-2">
            {health?.status === 'insufficient_data' ? <><button type="button" onClick={onOpenBalance} className="rounded-lg px-3 py-2 text-sm font-semibold bg-white text-emerald-900 hover:bg-emerald-50">Confirm balance</button><button type="button" onClick={onOpenRecurring} className="rounded-lg px-3 py-2 text-sm font-medium border border-white/30 hover:bg-white/10">Add bills & paydays</button></> : <button type="button" onClick={onOpenFinny} className="inline-flex gap-2 items-center rounded-lg px-4 py-2.5 bg-white hover:bg-emerald-50 text-emerald-900 text-sm font-semibold"><Sparkles className="w-4 h-4"/>Ask Finny<ArrowUpRight className="w-4 h-4" /></button>}
          </div>
        </div>
        <div className="p-5 sm:p-7 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4"><h3 className="font-semibold text-slate-900 dark:text-white">What drives your score</h3><span className="text-xs text-slate-500 dark:text-slate-400">30-day outlook</span></div>
            {health ? <div className="space-y-3.5">{health.components.map(component => <div key={component.key} className="space-y-1.5"><div className="flex items-center justify-between gap-2"><span className="font-medium text-sm text-slate-800 dark:text-slate-100">{component.label}</span><span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">{component.points == null ? 'Not scored' : component.points + '/' + component.weight}</span></div><progress aria-label={component.label} value={component.points ?? 0} max={component.weight} className="health-meter-light w-full h-1.5"/><p className="text-xs text-slate-500 dark:text-slate-400">{component.explanation}</p></div>)}</div> : <p className="text-sm text-slate-500 dark:text-slate-400">Your reserve, projected cash buffer coverage, and cash-only runway determine the score.</p>}
          </div>
          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => navigateTo('decision-simulator')} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-emerald-800 dark:text-emerald-200">Simulate a decision<ArrowUpRight className="w-3.5 h-3.5"/></button>
            <button type="button" onClick={() => navigateTo('income-resilience')} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-emerald-800 dark:text-emerald-200">Test income risk<ArrowUpRight className="w-3.5 h-3.5"/></button>
          </div>
        </div>
      </div>
      {health && <div className="border-t border-slate-200 dark:border-slate-800 px-5 sm:px-7 py-4 bg-slate-50/60 dark:bg-slate-950/30">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">{[['Recorded balance',money(health.current_balance)],['Forecast buffer gap',money(health.projected_buffer_gap)],['Cash-only runway',health.cash_only_runway_days >= health.horizon_days ? health.horizon_days + '+ days' : health.cash_only_runway_days + ' days']].map(([label,value]) => <div key={label}><p className="text-xs text-slate-500 dark:text-slate-400">{label}</p><p className="text-xl font-semibold tracking-tight tabular-nums mt-0.5">{value}</p></div>)}</div>
        {(health.first_negative_date || health.first_buffer_breach) && health.score != null && <p className="mt-3 text-xs font-medium text-amber-700 dark:text-amber-300">{health.first_negative_date ? 'First projected negative closing balance: ' + health.first_negative_date + '.' : 'First projected buffer breach: ' + health.first_buffer_breach + '.'}</p>}
        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">FinTrack planning indicator, not a credit score. Missing components are excluded and scored weights normalized.</p>
      </div>}
    </section>
  );
}
