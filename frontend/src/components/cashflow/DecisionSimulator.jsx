import React, { useState } from 'react';
import { Sparkles, ShoppingBag, HeartPulse, CalendarClock, ArrowRight } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cashflowApi } from '../../api/endpoints/cashflow';
import RecoveryPlanner from './RecoveryPlanner';

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
const scenarios = [
  { id: 'purchase', label: 'Can I buy this?', icon: ShoppingBag },
  { id: 'emergency', label: 'Unexpected expense', icon: HeartPulse },
  { id: 'income_delay', label: 'Income delayed', icon: CalendarClock },
];

export default function DecisionSimulator() {
  const [scenario, setScenario] = useState('purchase');
  const [amount, setAmount] = useState('');
  const [offset, setOffset] = useState('0');
  const [delay, setDelay] = useState('7');
  const [saving, setSaving] = useState('0');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const field = 'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-white';
  const update = setter => event => { setter(event.target.value); setResult(null); setError(''); };

  async function run(event) {
    event.preventDefault();
    setLoading(true); setError(''); setResult(null);
    try {
      const response = await cashflowApi.simulateDecision({ scenario, amount: scenario === 'income_delay' ? '0' : amount, day_offset: Number(offset), delay_days: Number(delay), daily_saving: saving });
      setResult(response.data);
    } catch (err) {
      setError(err?.message || 'Unable to run the simulation. Please try again.');
    } finally { setLoading(false); }
  }

  const noIncome = scenario === 'income_delay' && result && !result.delayed_income_date;
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-emerald-600 p-2.5 text-white"><Sparkles className="w-5 h-5" /></div>
        <div><h2 className="font-bold text-lg text-slate-900 dark:text-white">Financial Decision Simulator</h2><p className="text-sm text-slate-500 dark:text-slate-400">See the next 30 days before you make a money decision.</p></div>
      </div>
      <form onSubmit={run} className="space-y-4">
        <fieldset disabled={loading} className="space-y-4 disabled:opacity-70">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {scenarios.map(({id, label, icon: Icon}) => <button key={id} type="button" aria-pressed={scenario === id} onClick={() => {setScenario(id); setResult(null); setError('');}} className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold text-left ${scenario === id ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-700 dark:text-emerald-300' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}><Icon className="w-4 h-4 shrink-0" />{label}</button>)}
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {scenario === 'income_delay' ? <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Delay next scheduled income (days)<input className={field} type="number" min="1" max="30" required value={delay} onChange={update(setDelay)} /></label> : <>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Amount (₹)<input className={field} type="number" min="0.01" max="9999999999.99" step="0.01" required placeholder="12000" value={amount} onChange={update(setAmount)} /></label>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Days from today<input className={field} type="number" min="0" max="29" required value={offset} onChange={update(setOffset)} /></label>
            </>}
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Optional spending cut (₹/day)<input className={field} type="number" min="0" max="9999999999.99" step="0.01" required value={saving} onChange={update(setSaving)} /></label>
          </div>
          <button disabled={loading} type="submit" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white">{loading ? 'Simulating…' : 'Run simulation'}<ArrowRight className="w-4 h-4" /></button>
        </fieldset>
      </form>
      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
      {noIncome && <p className="text-sm text-amber-700 dark:text-amber-300">No scheduled income is in your forecast. Add a recurring payday to simulate a delay.</p>}
      {result && !noIncome && <div aria-live="polite" className="space-y-4">
        <div className={`rounded-xl p-4 ${Number(result.buffer_gap) > 0 ? 'bg-amber-50 dark:bg-amber-950 text-amber-900 dark:text-amber-200' : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200'}`}>
          <h3 className="font-bold">{Number(result.scenario_lowest) < 0 ? 'Projected cash shortfall' : Number(result.buffer_gap) > 0 ? 'Your cash buffer may be at risk' : 'Your projected buffer holds'}</h3>
          <p className="text-sm mt-1">{result.first_buffer_breach ? `The scenario first falls below your ${money(result.buffer)} buffer on ${result.first_buffer_breach}.` : `Estimated daily closing balances stay at or above your ${money(result.buffer)} buffer.`} {result.first_negative_date && `First negative balance: ${result.first_negative_date}.`}</p>
          {Number(result.baseline_lowest) < Number(result.buffer) && <p className="text-sm mt-1">Your original forecast already dips below the buffer.</p>}
          {result.delayed_income_date && <p className="text-sm mt-1">Moves {money(result.delayed_income_amount)} of scheduled income from {result.delayed_income_date} to {result.delayed_income_to}.</p>}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[["Original low", result.baseline_lowest], ["Scenario low", result.scenario_lowest], ["Buffer gap", result.buffer_gap], ["With spending cut", result.recovery_lowest]].map(([label, value]) => <div key={label} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3"><p className="text-xs text-slate-500 dark:text-slate-400">{label}</p><p className="text-base font-bold text-slate-900 dark:text-white">{money(value)}</p></div>)}
        </div>
        <div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={result.timeline.map(p => ({...p, baseline: Number(p.baseline), simulated: Number(p.simulated), recovery: Number(p.recovery)}))}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/><XAxis dataKey="label" minTickGap={25} tick={{fontSize: 11}}/><YAxis tickFormatter={v => `₹${v.toLocaleString('en-IN')}`} tick={{fontSize: 11}} width={70}/><Tooltip formatter={money}/><Legend/><ReferenceLine y={Number(result.buffer)} stroke="#f59e0b" strokeDasharray="5 5"/><Line name="Original" dataKey="baseline" stroke="#596e85" strokeWidth={2} dot={false}/><Line name="Scenario" dataKey="simulated" stroke="#f43f5e" strokeWidth={2.5} dot={false}/>{Number(result.applied_daily_saving) > 0 && <Line name="With spending cut" dataKey="recovery" stroke="#4689c4" strokeWidth={2.5} dot={false}/>}</LineChart></ResponsiveContainer></div>
        {scenario === 'purchase' && <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{result.earliest_purchase_date ? `Earliest date that preserves your buffer from purchase through forecast end: ${result.earliest_purchase_date}.` : 'No purchase date within this forecast preserves your buffer through its end.'}</p>}
        {Number(result.applied_daily_saving) > 0 && <p className="text-sm text-slate-600 dark:text-slate-300">Reducing eligible spending by up to {money(result.applied_daily_saving)}/day leaves a projected buffer gap of {money(result.recovery_gap)}. Only reduce spending you can safely skip.</p>}
        <p className="text-xs text-slate-500 dark:text-slate-400">Based on recorded balance {money(result.starting_balance)}, scheduled income and bills, and an estimated {money(result.variable_daily_burn)}/day spending rate. Daily closing balances are estimates; unrecorded payments and income changes can alter them. No transactions were changed.</p>
      </div>}
      {!noIncome && <RecoveryPlanner key={JSON.stringify(result?.decision_request || null)} decision={result?.decision_request || null} />}
    </section>
  );
}
