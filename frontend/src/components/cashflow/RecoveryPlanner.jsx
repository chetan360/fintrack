import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cashflowApi } from '../../api/endpoints/cashflow';

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));

export default function RecoveryPlanner({ decision = null }) {
  const [open, setOpen] = useState(false);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function preview(ids = []) {
    setLoading(true);
    setError('');
    try {
      const response = await cashflowApi.recoveryPlan({ decision, selected_category_ids: ids });
      setPlan(response.data);
    } catch (err) {
      setError(err?.message || 'Could not calculate your recovery plan. Please retry.');
    } finally { setLoading(false); }
  }

  function toggleOpen() {
    if (!open && !plan && !loading) preview();
    setOpen(!open);
  }

  function toggleOption(id) {
    const selected = plan.options.filter(option => option.selected).map(option => option.category_id);
    preview(selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id]);
  }

  const simulation = plan?.simulation;
  const chart = simulation?.timeline.map(point => ({ ...point, simulated: Number(point.simulated), recovery: Number(point.recovery) })) || [];
  return <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#242B36] bg-[#F6F3EC] dark:bg-[#0E1116] overflow-hidden">
    <button type="button" aria-expanded={open} onClick={toggleOpen} className="w-full px-4 py-3 flex items-center gap-2 text-left text-sm font-semibold text-[#14191F] dark:text-[#F3F0EA] hover:bg-[#EDE8DD]/60 dark:hover:bg-[#1E2530]/60 transition-colors cursor-pointer">
      <ShieldCheck className="w-5 h-5 shrink-0 text-[#D96B27]" />
      <span className="flex-1">{decision ? 'Build a recovery plan' : 'Financial Recovery Planner'}</span>
      {open ? <ChevronUp className="w-4 h-4 text-[#8C8476]" /> : <ChevronDown className="w-4 h-4 text-[#8C8476]" />}
    </button>
    {open && <div className="px-4 pb-4 space-y-3">
      <p className="text-xs text-slate-600 dark:text-slate-300">Choose spending you can safely reduce. FinTrack estimates adjustments from your last 30 days of expenses and protects recorded recurring obligations and common essential categories.</p>
      {loading && <p role="status" className="text-xs text-emerald-700 dark:text-emerald-300">Recalculating your forecast…</p>}
      {error && <div role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error} <button type="button" onClick={() => preview()} className="underline font-semibold">Refresh plan</button></div>}
      {plan && <>
        {Number(simulation.buffer_gap) === 0 ? <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Your projected buffer is already covered. No spending reduction is needed for this forecast.</p> : <>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-white dark:bg-slate-900 p-3"><p className="text-[11px] text-slate-500 dark:text-slate-400">Original buffer gap</p><p className="text-base font-bold text-rose-600 dark:text-rose-400">{money(simulation.buffer_gap)}</p></div>
            <div className="rounded-lg bg-white dark:bg-slate-900 p-3"><p className="text-[11px] text-slate-500 dark:text-slate-400">Remaining buffer gap</p><p className={`text-base font-bold ${Number(simulation.recovery_gap) > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>{money(simulation.recovery_gap)}</p></div>
          </div>
          {Number(plan.immediate_gap) > 0 && <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">Today's closing balance is projected to be {money(plan.immediate_gap)} below your buffer. Future spending cuts cannot repair today's gap.</p>}
          {plan.target_daily_saving && <p className="text-xs text-slate-600 dark:text-slate-300">Estimated daily reduction needed to prevent future buffer breaches: <strong>{money(plan.target_daily_saving)}/day.</strong></p>}
          {plan.options.length ? <fieldset disabled={loading} className="space-y-2 disabled:opacity-60">
            <legend className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2">Select only flexible spending</legend>
            {plan.options.map(option => <label key={option.category_id} className={`flex items-center gap-2 rounded-lg border p-3 cursor-pointer ${option.selected ? 'border-emerald-500 bg-white dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50'}`}>
              <input type="checkbox" checked={option.selected} onChange={() => toggleOption(option.category_id)} className="accent-emerald-600 shrink-0" />
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-900 dark:text-white break-words">{option.category_name}</span><span className="block text-[11px] text-slate-500 dark:text-slate-400">Spent {money(option.historical_spend)} · reduce by {option.suggested_cut_percent}%</span></span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0">{money(option.daily_saving)}/day</span>
            </label>)}
          </fieldset> : <p className="text-xs text-slate-600 dark:text-slate-300">No adjustable categories were found in your recent expense history. Record more expenses or review other options such as postponing a planned purchase.</p>}
          <div className="rounded-lg p-3 bg-white dark:bg-slate-900 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300"><p>Applied daily cut <strong className="block text-sm text-slate-900 dark:text-white">{money(plan.selected_daily_saving)}</strong></p><p>Estimated saved in forecast <strong className="block text-sm text-emerald-600 dark:text-emerald-400">{money(plan.projected_saving)}</strong></p></div>
          {Number(plan.selected_daily_saving) > 0 && <div className="h-52 w-full min-w-0"><ResponsiveContainer width="100%" height="100%"><LineChart data={chart}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/><XAxis dataKey="label" minTickGap={25} tick={{fontSize: 10}}/><YAxis width={45} tickFormatter={v => `${v / 1000}k`} tick={{fontSize: 10}}/><Tooltip formatter={money}/><Legend/><ReferenceLine y={Number(simulation.buffer)} stroke="#f59e0b" strokeDasharray="4 4"/><Line name="Without plan" dataKey="simulated" stroke="#f43f5e" strokeWidth={2} dot={false}/><Line name="With plan" dataKey="recovery" stroke="#4689c4" strokeWidth={2.5} dot={false}/></LineChart></ResponsiveContainer></div>}
          <p aria-live="polite" className="text-xs font-medium text-slate-700 dark:text-slate-200">{plan.first_remaining_breach ? `With these choices, the buffer may still be breached on ${plan.first_remaining_breach}.` : 'With these choices, the projected daily closing balance stays above your buffer.'}</p>
        </>}
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{plan.protected_category_count} recorded categories protected. Estimates are capped by projected variable spending. This plan replaces any manual spending-cut estimate and never changes your transactions or budgets.</p>
      </>}
    </div>}
  </section>;
}
