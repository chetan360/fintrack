import React, { useState } from 'react';
import { ShieldCheck, CalendarClock, Plus, Trash2, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cashflowApi } from '../../api/endpoints/cashflow';

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
const field = 'w-full min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm text-slate-900 dark:text-white';

export default function IncomeResilience({ onOpenRecurring }) {
  const [open, setOpen] = useState(false);
  const [sources, setSources] = useState([]);
  const [reliableIds, setReliableIds] = useState([]);
  const [payments, setPayments] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);

  async function preview(ids = reliableIds, extra = payments) {
    setLoading(true); setError('');
    try {
      const response = await cashflowApi.incomeResilience({ reliable_income_rule_ids: ids, expected_payments: extra.map(({ title, amount, day_offset, reliable }) => ({ title: title.trim(), amount, day_offset: Number(day_offset), reliable })) });
      setResult(response.data); setSources(response.data.scheduled_sources); setDirty(false);
    } catch (err) { setError(err?.message || 'Unable to calculate this forecast. Please try again.'); setDirty(true); }
    finally { setLoading(false); }
  }

  function toggleOpen() {
    if (!open && !result && !loading) preview();
    setOpen(!open);
  }

  function toggleSource(id) {
    setReliableIds(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
    setDirty(true);
  }

  function changePayment(index, key, value) {
    setPayments(items => items.map((item, i) => i === index ? { ...item, [key]: value } : item)); setDirty(true);
  }

  const chart = result?.timeline.map(point => ({...point, planned: Number(point.planned), reliable: Number(point.reliable), cash_only: Number(point.cash_only)})) || [];
  return <section className="rounded-3xl border border-[#DDD6C7] dark:border-[#242B36] bg-[#FFFDF9] dark:bg-[#151A22] overflow-hidden">
    <button type="button" onClick={toggleOpen} aria-expanded={open} className="w-full flex items-center gap-3 text-left p-5 sm:p-6 hover:bg-[#F6F3EC]/50 dark:hover:bg-[#0E1116]/40 transition-colors cursor-pointer">
      <span className="p-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-[#15803D] dark:text-[#34D399] shrink-0"><ShieldCheck className="w-5 h-5" /></span>
      <span className="flex-1"><span className="block font-bold text-lg text-[#14191F] dark:text-[#F3F0EA] font-editorial">Income Resilience</span><span className="block text-xs sm:text-sm text-[#6B6458] dark:text-[#A0998C]">Can you cover your bills if expected payments don&apos;t arrive?</span></span>
      {open ? <ChevronUp className="w-5 h-5 text-[#8C8476]" /> : <ChevronDown className="w-5 h-5 text-[#8C8476]" />}
    </button>
    {open && <div className="px-4 pb-5 sm:px-5 space-y-4">
      <form onSubmit={event => {event.preventDefault(); preview();}} className="space-y-4">
        <fieldset disabled={loading} className="space-y-4 disabled:opacity-70">
          <div className="space-y-2"><h3 className="text-sm font-semibold text-slate-900 dark:text-white">Which scheduled payments can you rely on?</h3>
            {sources.length ? sources.map(source => <label key={source.id} className="flex gap-2 items-center p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200"><input type="checkbox" checked={reliableIds.includes(source.id)} onChange={() => toggleSource(source.id)} className="accent-emerald-600 shrink-0" /><span className="flex-1 min-w-0"><span className="block font-semibold break-words">{source.title}</span><span className="text-xs text-slate-500 dark:text-slate-400">{source.dates.join(', ')}</span></span><span className="font-bold shrink-0">{money(source.total_expected)}</span></label>) : <p className="text-xs text-slate-500 dark:text-slate-400">No upcoming scheduled paydays found. {onOpenRecurring && <button type="button" onClick={onOpenRecurring} className="text-emerald-700 dark:text-emerald-300 underline">Manage paydays</button>}</p>}
            <p className="text-xs text-slate-500 dark:text-slate-400">Unchecked sources are treated as uncertain. Even a reliable payment can still be delayed.</p>
          </div>
          <div className="space-y-3"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-slate-900 dark:text-white">One-time expected payments</h3><button type="button" disabled={payments.length >= 10} onClick={() => {setPayments(items => [...items, {title: '', amount: '', day_offset: '7', reliable: false}]); setDirty(true);}} className="inline-flex items-center gap-1 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 disabled:opacity-40"><Plus className="w-4 h-4"/>Add payment</button></div>
            {payments.map((payment, index) => <div key={index} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Payment name<input required maxLength={80} className={field} placeholder="Client invoice" value={payment.title} onChange={e => changePayment(index, 'title', e.target.value)} /></label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Amount (₹)<input type="number" required min="0.01" max="9999999999.99" step="0.01" className={field} value={payment.amount} onChange={e => changePayment(index, 'amount', e.target.value)} /></label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Days from today<input type="number" required min="0" max="29" className={field} value={payment.day_offset} onChange={e => changePayment(index, 'day_offset', e.target.value)} /></label>
              </div><div className="flex justify-between items-center"><label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200"><input type="checkbox" className="accent-emerald-600" checked={payment.reliable} onChange={e => changePayment(index, 'reliable', e.target.checked)} />Include in reliable-income forecast</label><button type="button" aria-label={`Remove payment ${index + 1}`} onClick={() => {setPayments(items => items.filter((_, i) => i !== index)); setDirty(true);}} className="p-1 text-rose-600"><Trash2 className="w-4 h-4" /></button></div>
            </div>)}
            <p className="text-xs text-slate-500 dark:text-slate-400">Add an unpaid invoice, stipend or expected family support here if it is not already scheduled. These are temporary forecast inputs, not recorded income.</p>
          </div>
          <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 rounded-xl px-4 py-2.5 text-sm font-semibold text-white">{loading ? 'Calculating…' : 'Compare income scenarios'}</button>
        </fieldset>
      </form>
      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error} <button type="button" onClick={() => {setReliableIds([]); preview([], payments);}} className="underline">Reset reliable sources</button></p>}
      {dirty && result && <p className="text-xs text-amber-700 dark:text-amber-300">Inputs changed. Compare scenarios again to update the forecast.</p>}
      {result && !dirty && <div aria-live="polite" className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{[["Total expected income", money(result.expected_income)], ["Uncertain income", money(result.uncertain_income)], ["Uncertain share", `${result.reliance_percent}%`]].map(([label,value]) => <div key={label} className="rounded-xl p-3 bg-slate-50 dark:bg-slate-800"><p className="text-xs text-slate-500 dark:text-slate-400">{label}</p><p className="font-bold text-slate-900 dark:text-white">{value}</p></div>)}</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">{[["All expected payments",result.planned_summary],["Only reliable income",result.reliable_summary],["Cash on hand only",result.cash_only_summary]].map(([label,path]) => <div key={label} className="rounded-xl p-3 border border-slate-200 dark:border-slate-700"><p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</p><p className={`font-bold mt-1 ${Number(path.buffer_gap)>0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>{money(path.lowest_balance)}</p><p className="text-[11px] text-slate-500 dark:text-slate-400">Lowest closing balance · {path.first_negative_date ? `${path.runway_days} days before shortfall` : `No negative balance in ${result.horizon_days} days`}</p><p className="text-[11px] text-slate-500 dark:text-slate-400">Buffer gap: {money(path.buffer_gap)}</p></div>)}</div>
        <div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={chart}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/><XAxis dataKey="label" minTickGap={25} tick={{fontSize: 10}}/><YAxis width={50} tickFormatter={v => `${v / 1000}k`} tick={{fontSize: 10}}/><Tooltip formatter={money}/><Legend/><ReferenceLine y={Number(result.buffer)} stroke="#f59e0b" strokeDasharray="4 4"/><Line name="All expected" dataKey="planned" stroke="#4689c4" strokeWidth={2.5} dot={false}/><Line name="Reliable only" dataKey="reliable" stroke="#718aa3" strokeDasharray="5 3" strokeWidth={2.5} dot={false}/><Line name="Cash only" dataKey="cash_only" stroke="#f43f5e" strokeWidth={2} strokeDasharray="2 4" dot={false}/></LineChart></ResponsiveContainer></div>
        {result.bill_alerts.length > 0 && <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 p-3 space-y-2"><h3 className="flex gap-2 items-center text-sm font-bold text-amber-900 dark:text-amber-200"><AlertTriangle className="w-4 h-4" />Bill pressure alerts</h3>{result.bill_alerts.map(alert => <div key={alert.date} className="flex flex-wrap items-start gap-2 text-xs text-amber-800 dark:text-amber-300"><CalendarClock className="w-4 h-4 shrink-0"/><span className="flex-1">{alert.date} · {alert.bills.join(', ') || 'Scheduled bills'} ({money(alert.scheduled_outflow)})<br/>Reliable-income forecast is {money(alert.gap)} below your buffer.</span></div>)}</div>}
        <p className="text-xs text-slate-500 dark:text-slate-400">Uses recorded balance {money(result.starting_balance)}, scheduled bills, estimated daily spending {money(result.daily_burn)}, and the income assumptions above. These are scenario estimates, not probabilities. Your finances remain unchanged.</p>
      </div>}
    </div>}
  </section>;
}
