import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import {
  Radar,
  AlertTriangle,
  ShieldCheck,
  Sliders,
  RotateCcw,
  Calendar,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { useCashflowStore } from '../../store/useCashflowStore';

const ProjectionTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  const balance = Number(pt.projected_balance || 0);

  return (
    <div className="bg-slate-900/95 text-white px-3.5 py-2.5 rounded-xl shadow-xl border border-slate-700/80 text-xs space-y-1.5 max-w-xs">
      <div className="flex items-center justify-between gap-4">
        <span className="font-semibold text-slate-300">{pt.label} ({pt.date})</span>
        {pt.is_crunch && (
          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold uppercase">
            Crunch
          </span>
        )}
      </div>
      <p className={`text-sm font-bold font-['Outfit'] ${balance < 0 || pt.is_crunch ? 'text-rose-400' : 'text-emerald-400'}`}>
        Projected: {balance < 0 ? '-' : ''}₹{Math.abs(balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
      {pt.events && pt.events.length > 0 && (
        <div className="pt-1 border-t border-slate-800 space-y-0.5">
          {pt.events.map((ev, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 text-[11px]">
              <span className="text-slate-300 truncate">{ev.title}</span>
              <span className={ev.rule_type === 'income' ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                {ev.rule_type === 'income' ? '+' : '-'}₹{Number(ev.amount).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const CashflowProjectionChart = ({ onOpenRecurring }) => {
  const { projection, isLoadingProjection, fetchProjection } = useCashflowStore();

  const [days, setDays] = useState(30);
  const [incomeDropPct, setIncomeDropPct] = useState(0);
  const [extraEmi, setExtraEmi] = useState(0);
  const [showStressPanel, setShowStressPanel] = useState(false);

  useEffect(() => {
    fetchProjection({
      days,
      income_drop_pct: incomeDropPct,
      extra_monthly_emi: extraEmi,
    });
  }, [days, incomeDropPct, extraEmi, fetchProjection]);

  const timeline = (projection?.timeline || []).map((pt) => ({
    ...pt,
    projected_balance: Number(pt.projected_balance || 0),
  }));

  const threshold = Number(projection?.low_balance_threshold || 2000);
  const hasCrunch = Boolean(projection?.has_cash_crunch);
  const isNegative = Boolean(projection?.first_negative_date);
  const isStressActive = incomeDropPct > 0 || extraEmi > 0;

  const formatYAxis = (val) => {
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`;
    if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(0)}k`;
    return `${sign}₹${abs}`;
  };

  const handleResetStress = () => {
    setIncomeDropPct(0);
    setExtraEmi(0);
  };

  return (
    <div className="rounded-2xl p-4 sm:p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
              hasCrunch
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit']">
                {days}-Day Cash-Flow Timeline & Cash-Crunch Radar
              </h3>
              {isStressActive && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  What-If Simulation Active
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Forward balance trajectory combining recurring paydays, fixed bills & daily spend velocity
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Horizon Selector */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {[14, 30, 60].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  days === d
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {d}D
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowStressPanel((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              showStressPanel || isStressActive
                ? 'bg-amber-500/15 border-amber-500/35 text-amber-700 dark:text-amber-300'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-transparent text-slate-700 dark:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>What-If Stress Test</span>
          </button>
        </div>
      </div>

      {/* Cash-Crunch Alert / Healthy Banner */}
      {projection && (
        <div
          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isNegative
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
              : hasCrunch
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200'
              : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {hasCrunch ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            ) : (
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
            )}
            <p className="text-xs font-medium leading-relaxed">{projection.crunch_summary}</p>
          </div>
          {onOpenRecurring && (
            <button
              type="button"
              onClick={onOpenRecurring}
              className="inline-flex items-center gap-1 text-[11px] font-bold underline shrink-0 cursor-pointer"
            >
              <Calendar className="w-3 h-3" />
              <span>Adjust Bills & Paydays</span>
            </button>
          )}
        </div>
      )}

      {/* What-If Stress Test Controls */}
      {showStressPanel && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-amber-500" />
              <span>Interactive Cash-Flow Stress Simulator</span>
            </p>
            {isStressActive && (
              <button
                type="button"
                onClick={handleResetStress}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Simulate Income Drop
                </span>
                <span className="font-bold text-amber-600 dark:text-amber-400">{incomeDropPct}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                {[0, 15, 25, 40].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setIncomeDropPct(pct)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      incomeDropPct === pct
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    -{pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Simulate New Monthly EMI / Bill
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  ₹{Number(extraEmi).toLocaleString('en-IN')}/mo
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[0, 3000, 5000, 10000].map((emi) => (
                  <button
                    key={emi}
                    type="button"
                    onClick={() => setExtraEmi(emi)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      extraEmi === emi
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {emi === 0 ? 'None' : `+₹${(emi / 1000).toFixed(0)}k`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Key Trajectory KPIs */}
      {projection && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-500" />
              Safe-to-Spend Today
            </span>
            <p className="mt-1 text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 font-['Outfit']">
              ₹{Number(projection.safe_to_spend_today || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}/day
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Lowest Point ({projection.lowest_balance_date})
            </span>
            <p
              className={`mt-1 text-base sm:text-lg font-bold font-['Outfit'] ${
                Number(projection.lowest_balance) < threshold
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              ₹{Number(projection.lowest_balance || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {days}D End Balance
            </span>
            <p className="mt-1 text-base sm:text-lg font-bold text-slate-900 dark:text-white font-['Outfit']">
              ₹{Number(projection.ending_balance || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Crunch Days
            </span>
            <p
              className={`mt-1 text-base sm:text-lg font-bold font-['Outfit'] ${
                projection.crunch_days_count > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {projection.crunch_days_count} / {days}d
            </p>
          </div>
        </div>
      )}

      {/* Area Chart */}
      {isLoadingProjection && timeline.length === 0 ? (
        <div className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-800/50 animate-pulse" />
      ) : (
        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeline} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="cashflowRadarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={hasCrunch ? '#f43f5e' : '#4689c4'}
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor={hasCrunch ? '#f43f5e' : '#4689c4'}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#8095ad" strokeOpacity={0.2} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#8095ad' }}
                tickLine={false}
                axisLine={false}
                minTickGap={22}
              />
              <YAxis
                tickFormatter={formatYAxis}
                tick={{ fontSize: 11, fill: '#8095ad' }}
                tickLine={false}
                axisLine={false}
                width={54}
              />
              <Tooltip content={<ProjectionTooltip />} />
              <ReferenceLine
                y={threshold}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                label={{
                  value: `Buffer ₹${threshold.toLocaleString('en-IN')}`,
                  position: 'insideTopRight',
                  fill: '#f59e0b',
                  fontSize: 10,
                }}
              />
              <ReferenceLine y={0} stroke="#ef4444" strokeOpacity={0.5} />
              <Area
                type="monotone"
                dataKey="projected_balance"
                stroke={hasCrunch ? '#f43f5e' : '#4689c4'}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#cashflowRadarGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default CashflowProjectionChart;
