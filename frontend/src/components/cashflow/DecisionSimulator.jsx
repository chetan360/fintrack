import React, { useState } from 'react';
import { SlidersHorizontal, ShoppingBag, HeartPulse, CalendarClock, ArrowRight } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cashflowApi } from '../../api/endpoints/cashflow';
import RecoveryPlanner from './RecoveryPlanner';

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value));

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

  const field =
    'w-full rounded-xl border border-[#DDD6C7] dark:border-[#242B36] bg-[#F6F3EC] dark:bg-[#0E1116] px-3 py-2.5 text-sm text-[#14191F] dark:text-[#F3F0EA] focus:outline-none focus:border-[#D96B27]';
  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError('');
  };

  async function run(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await cashflowApi.simulateDecision({
        scenario,
        amount: scenario === 'income_delay' ? '0' : amount,
        day_offset: Number(offset),
        delay_days: Number(delay),
        daily_saving: saving,
      });
      setResult(response.data);
    } catch (err) {
      setError(err?.message || 'Unable to run the simulation. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const noIncome = scenario === 'income_delay' && result && !result.delayed_income_date;
  return (
    <section className="rounded-3xl border border-[#DDD6C7] dark:border-[#242B36] bg-[#FFFDF9] dark:bg-[#151A22] p-5 sm:p-6 space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#14191F] dark:bg-[#F3F0EA] text-[#FA7F35] dark:text-[#D96B27] flex items-center justify-center shrink-0">
          <SlidersHorizontal className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-bold text-lg text-[#14191F] dark:text-[#F3F0EA] font-editorial">
            Financial Decision Simulator
          </h2>
          <p className="text-xs sm:text-sm text-[#6B6458] dark:text-[#A0998C]">
            See the next 30 days before you commit money or face an income delay.
          </p>
        </div>
      </div>

      <form onSubmit={run} className="space-y-4">
        <fieldset disabled={loading} className="space-y-4 disabled:opacity-70">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {scenarios.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={scenario === id}
                onClick={() => {
                  setScenario(id);
                  setResult(null);
                  setError('');
                }}
                className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold text-left transition-colors cursor-pointer min-h-[44px] ${
                  scenario === id
                    ? 'bg-[#14191F] dark:bg-[#F3F0EA] border-[#14191F] dark:border-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116]'
                    : 'bg-[#F6F3EC] dark:bg-[#0E1116] border-[#DDD6C7] dark:border-[#242B36] text-[#524C42] dark:text-[#A0998C]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${scenario === id ? 'text-[#FA7F35] dark:text-[#D96B27]' : ''}`} />
                {label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {scenario === 'income_delay' ? (
              <label className="text-xs font-semibold text-[#524C42] dark:text-[#A0998C] space-y-1 block">
                <span>Delay next scheduled income (days)</span>
                <input className={field} type="number" min="1" max="30" required value={delay} onChange={update(setDelay)} />
              </label>
            ) : (
              <>
                <label className="text-xs font-semibold text-[#524C42] dark:text-[#A0998C] space-y-1 block">
                  <span>Amount (₹)</span>
                  <input
                    className={`${field} money-num font-bold`}
                    type="number"
                    min="0.01"
                    max="9999999999.99"
                    step="0.01"
                    required
                    placeholder="12000"
                    value={amount}
                    onChange={update(setAmount)}
                  />
                </label>
                <label className="text-xs font-semibold text-[#524C42] dark:text-[#A0998C] space-y-1 block">
                  <span>Days from today</span>
                  <input className={`${field} money-num`} type="number" min="0" max="29" required value={offset} onChange={update(setOffset)} />
                </label>
              </>
            )}
            <label className="text-xs font-semibold text-[#524C42] dark:text-[#A0998C] space-y-1 block">
              <span>Optional spending cut (₹/day)</span>
              <input className={`${field} money-num`} type="number" min="0" max="9999999999.99" step="0.01" required value={saving} onChange={update(setSaving)} />
            </label>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D96B27] hover:bg-[#C25818] px-4 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px] cursor-pointer"
          >
            {loading ? 'Simulating…' : 'Run simulation'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </fieldset>
      </form>

      {error && (
        <p role="alert" className="text-sm text-[#D9383A] dark:text-[#FB7185]">
          {error}
        </p>
      )}
      {noIncome && (
        <p className="text-sm text-[#D96B27] dark:text-[#FA7F35]">
          No scheduled income is in your forecast. Add a recurring payday to simulate a delay.
        </p>
      )}

      {result && !noIncome && (
        <div aria-live="polite" className="space-y-4">
          <div
            className={`rounded-2xl p-4 border ${
              Number(result.buffer_gap) > 0
                ? 'bg-[#D96B27]/10 border-[#D96B27]/30 text-[#14191F] dark:text-[#F3F0EA]'
                : 'bg-[#15803D]/10 border-[#15803D]/30 text-[#14191F] dark:text-[#F3F0EA]'
            }`}
          >
            <h3 className="font-bold">
              {Number(result.scenario_lowest) < 0
                ? 'Projected cash shortfall'
                : Number(result.buffer_gap) > 0
                ? 'Your cash buffer may be at risk'
                : 'Your projected buffer holds'}
            </h3>
            <p className="text-sm mt-1 text-[#524C42] dark:text-[#DDD5C4]">
              {result.first_buffer_breach
                ? `The scenario first falls below your ${money(result.buffer)} buffer on ${result.first_buffer_breach}.`
                : `Estimated daily closing balances stay at or above your ${money(result.buffer)} buffer.`}{' '}
              {result.first_negative_date && `First negative balance: ${result.first_negative_date}.`}
            </p>
            {Number(result.baseline_lowest) < Number(result.buffer) && (
              <p className="text-sm mt-1">Your original forecast already dips below the buffer.</p>
            )}
            {result.delayed_income_date && (
              <p className="text-sm mt-1">
                Moves {money(result.delayed_income_amount)} of scheduled income from {result.delayed_income_date} to{' '}
                {result.delayed_income_to}.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              ['Original low', result.baseline_lowest],
              ['Scenario low', result.scenario_lowest],
              ['Buffer gap', result.buffer_gap],
              ['With spending cut', result.recovery_lowest],
            ].map(([label, value]) => (
              <div
                key={label}
                className="bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] rounded-xl p-3"
              >
                <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">{label}</p>
                <p className="text-base font-bold text-[#14191F] dark:text-[#F3F0EA] money-num mt-0.5">
                  {money(value)}
                </p>
              </div>
            ))}
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={result.timeline.map((p) => ({
                  ...p,
                  baseline: Number(p.baseline),
                  simulated: Number(p.simulated),
                  recovery: Number(p.recovery),
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="label" minTickGap={25} tick={{ fontSize: 11, fill: '#8C8476' }} />
                <YAxis tickFormatter={(v) => `₹${v.toLocaleString('en-IN')}`} tick={{ fontSize: 11, fill: '#8C8476' }} width={70} />
                <Tooltip formatter={money} />
                <Legend />
                <ReferenceLine y={Number(result.buffer)} stroke="#D96B27" strokeDasharray="5 5" />
                <Line name="Original" dataKey="baseline" stroke="#15803D" strokeWidth={2} dot={false} />
                <Line name="Scenario" dataKey="simulated" stroke="#D9383A" strokeWidth={2.5} dot={false} />
                {Number(result.applied_daily_saving) > 0 && (
                  <Line name="With spending cut" dataKey="recovery" stroke="#D96B27" strokeWidth={2.5} dot={false} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {scenario === 'purchase' && (
            <p className="text-sm font-medium text-[#15803D] dark:text-[#34D399]">
              {result.earliest_purchase_date
                ? `Earliest date that preserves your buffer from purchase through forecast end: ${result.earliest_purchase_date}.`
                : 'No purchase date within this forecast preserves your buffer through its end.'}
            </p>
          )}
          {Number(result.applied_daily_saving) > 0 && (
            <p className="text-sm text-[#524C42] dark:text-[#A0998C]">
              Reducing eligible spending by up to {money(result.applied_daily_saving)}/day leaves a projected buffer gap of{' '}
              {money(result.recovery_gap)}. Only reduce spending you can safely skip.
            </p>
          )}
          <p className="text-xs text-[#8C8476]">
            Based on recorded balance {money(result.starting_balance)}, scheduled income and bills, and an estimated{' '}
            {money(result.variable_daily_burn)}/day spending rate. No transactions were changed.
          </p>
        </div>
      )}

      {!noIncome && (
        <RecoveryPlanner
          key={JSON.stringify(result?.decision_request || null)}
          decision={result?.decision_request || null}
        />
      )}
    </section>
  );
}
