import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  ReferenceArea,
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
import { useUIStore } from '../../store/useUIStore';
import { buildDemoProjection } from '../../data/demoData';

const ProjectionTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  const balance = Number(pt.projected_balance ?? pt.past_balance ?? 0);

  return (
    <div className="bg-[#14191F] text-[#F3F0EA] px-3.5 py-2.5 rounded-xl border border-[#242B36] text-xs space-y-1.5 max-w-xs">
      <div className="flex items-center justify-between gap-4">
        <span className="font-semibold text-[#A0998C]">
          {pt.label} ({pt.date})
        </span>
        {pt.is_crunch && (
          <span className="px-1.5 py-0.5 rounded bg-[#D9383A]/20 text-[#FB7185] text-[10px] font-bold uppercase">
            Buffer Dip
          </span>
        )}
      </div>
      <p
        className={`text-sm font-bold money-num ${
          balance < 0 || pt.is_crunch ? 'text-[#FB7185]' : 'text-[#34D399]'
        }`}
      >
        Projected: {balance < 0 ? '-' : ''}₹
        {Math.abs(balance).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </p>
      {pt.events && pt.events.length > 0 && (
        <div className="pt-1.5 border-t border-[#242B36] space-y-1">
          {pt.events.map((ev, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 text-[11px]">
              <span className="text-[#DDD5C4] truncate">{ev.title}</span>
              <span
                className={
                  ev.rule_type === 'income'
                    ? 'text-[#34D399] font-semibold money-num'
                    : 'text-[#FB7185] font-semibold money-num'
                }
              >
                {ev.rule_type === 'income' ? '+' : '-'}₹
                {Number(ev.amount).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const EventMarkerDot = (props) => {
  const { cx, cy, payload } = props;
  if (!cx || !cy || !payload?.events?.length) return null;
  const hasIncome = payload.events.some((e) => e.rule_type === 'income');
  const fill = hasIncome ? '#15803D' : '#D9383A';
  return (
    <circle
      cx={cx}
      cy={cy}
      r={4.5}
      fill={fill}
      stroke="#FFFDF9"
      strokeWidth={1.75}
    />
  );
};

export const CashflowProjectionChart = ({ onOpenRecurring }) => {
  const { projection: storeProjection, isLoadingProjection, fetchProjection } = useCashflowStore();
  const isDemoMode = useUIStore((s) => s.isDemoMode);

  const [days, setDays] = useState(30);
  const [incomeDropPct, setIncomeDropPct] = useState(0);
  const [extraEmi, setExtraEmi] = useState(0);
  const [showStressPanel, setShowStressPanel] = useState(false);

  useEffect(() => {
    if (!isDemoMode) {
      fetchProjection({
        days,
        income_drop_pct: incomeDropPct,
        extra_monthly_emi: extraEmi,
      });
    }
  }, [days, incomeDropPct, extraEmi, fetchProjection, isDemoMode]);

  const projection = useMemo(() => {
    if (isDemoMode) return buildDemoProjection(days, incomeDropPct, extraEmi);
    return storeProjection;
  }, [isDemoMode, days, incomeDropPct, extraEmi, storeProjection]);

  const timeline = useMemo(() => {
    const raw = projection?.timeline || [];
    return raw.map((pt, idx) => {
      const bal = Number(pt.projected_balance || 0);
      return {
        ...pt,
        projected_balance: bal,
        // Day 0..1 solid anchor ("today"), rest dashed forecast
        past_balance: idx <= 1 ? bal : null,
        future_balance: idx >= 1 ? bal : null,
      };
    });
  }, [projection]);

  const threshold = Number(projection?.low_balance_threshold || 2000);
  const minVal = useMemo(() => {
    if (!timeline.length) return 0;
    return Math.min(0, ...timeline.map((t) => t.projected_balance));
  }, [timeline]);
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
    <div className="rounded-3xl p-5 sm:p-6 bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              hasCrunch
                ? 'bg-[#D9383A]/10 text-[#D9383A] dark:text-[#FB7185] border-[#D9383A]/25'
                : 'bg-[#D96B27]/10 text-[#D96B27] dark:text-[#FA7F35] border-[#D96B27]/25'
            }`}
          >
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-[#14191F] dark:text-[#F3F0EA] font-editorial">
                {days}-Day Cash-Flow Timeline &amp; Cash-Crunch Radar
              </h3>
              {isStressActive && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#D96B27]/15 text-[#D96B27] dark:text-[#FA7F35] border border-[#D96B27]/30">
                  What-If Active
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">
              Solid line marks today · dashed line forecasts paydays, bills, and danger zones below buffer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] p-1 rounded-xl">
            {[14, 30, 60].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold money-num transition-colors cursor-pointer min-h-[32px] ${
                  days === d
                    ? 'bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116]'
                    : 'text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA]'
                }`}
              >
                {d}D
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowStressPanel((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer min-h-[40px] ${
              showStressPanel || isStressActive
                ? 'bg-[#D96B27]/15 border-[#D96B27]/40 text-[#D96B27] dark:text-[#FA7F35]'
                : 'bg-[#F6F3EC] hover:bg-[#ECE6DA] dark:bg-[#0E1116] dark:hover:bg-[#1E2530] border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA]'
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
          className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isNegative
              ? 'bg-[#D9383A]/10 border-[#D9383A]/30 text-[#14191F] dark:text-[#F3F0EA]'
              : hasCrunch
              ? 'bg-[#D96B27]/10 border-[#D96B27]/30 text-[#14191F] dark:text-[#F3F0EA]'
              : 'bg-[#15803D]/10 border-[#15803D]/25 text-[#14191F] dark:text-[#F3F0EA]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {hasCrunch ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D9383A] dark:text-[#FB7185]" />
            ) : (
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#15803D] dark:text-[#34D399]" />
            )}
            <p className="text-xs font-medium leading-relaxed">{projection.crunch_summary}</p>
          </div>
          {onOpenRecurring && (
            <button
              type="button"
              onClick={onOpenRecurring}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#D96B27] dark:text-[#FA7F35] hover:underline shrink-0 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Adjust Bills &amp; Paydays</span>
            </button>
          )}
        </div>
      )}

      {/* Interactive Stress Test Controls */}
      {showStressPanel && (
        <div className="p-4 rounded-2xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#14191F] dark:text-[#F3F0EA] flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-[#D96B27]" />
              <span>Interactive Cash-Flow Stress Simulator</span>
            </p>
            {isStressActive && (
              <button
                type="button"
                onClick={handleResetStress}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B6458] hover:text-[#14191F] dark:hover:text-[#F3F0EA] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#524C42] dark:text-[#A0998C]">
                  Simulate Income Drop
                </span>
                <span className="font-bold text-[#D96B27] money-num">{incomeDropPct}%</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[0, 15, 25, 40].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setIncomeDropPct(pct)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold money-num border cursor-pointer transition-colors ${
                      incomeDropPct === pct
                        ? 'bg-[#D96B27] text-[#FFFDF9] border-[#D96B27]'
                        : 'bg-[#FFFDF9] dark:bg-[#151A22] border-[#DDD6C7] dark:border-[#242B36] text-[#524C42] dark:text-[#A0998C]'
                    }`}
                  >
                    -{pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#524C42] dark:text-[#A0998C]">
                  Simulate New Monthly EMI / Bill
                </span>
                <span className="font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
                  ₹{Number(extraEmi).toLocaleString('en-IN')}/mo
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[0, 3000, 5000, 10000].map((emi) => (
                  <button
                    key={emi}
                    type="button"
                    onClick={() => setExtraEmi(emi)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold money-num border cursor-pointer transition-colors ${
                      extraEmi === emi
                        ? 'bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116] border-[#14191F] dark:border-[#F3F0EA]'
                        : 'bg-[#FFFDF9] dark:bg-[#151A22] border-[#DDD6C7] dark:border-[#242B36] text-[#524C42] dark:text-[#A0998C]'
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

      {/* Trajectory KPI Strip */}
      {projection && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#F6F3EC]/80 dark:bg-[#0E1116]/80 border border-[#DDD6C7] dark:border-[#242B36]">
            <span className="text-[11px] font-semibold text-[#6B6458] dark:text-[#A0998C] flex items-center gap-1">
              <Zap className="w-3 h-3 text-[#15803D] dark:text-[#34D399]" />
              Safe-to-Spend Today
            </span>
            <p className="mt-1 text-base sm:text-lg font-bold text-[#15803D] dark:text-[#34D399] money-num">
              ₹{Number(projection.safe_to_spend_today || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}/day
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F6F3EC]/80 dark:bg-[#0E1116]/80 border border-[#DDD6C7] dark:border-[#242B36]">
            <span className="text-[11px] font-semibold text-[#6B6458] dark:text-[#A0998C]">
              Lowest ({projection.lowest_balance_date})
            </span>
            <p
              className={`mt-1 text-base sm:text-lg font-bold money-num ${
                Number(projection.lowest_balance) < threshold
                  ? 'text-[#D9383A] dark:text-[#FB7185]'
                  : 'text-[#14191F] dark:text-[#F3F0EA]'
              }`}
            >
              ₹{Number(projection.lowest_balance || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F6F3EC]/80 dark:bg-[#0E1116]/80 border border-[#DDD6C7] dark:border-[#242B36]">
            <span className="text-[11px] font-semibold text-[#6B6458] dark:text-[#A0998C]">
              {days}D End Balance
            </span>
            <p className="mt-1 text-base sm:text-lg font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
              ₹{Number(projection.ending_balance || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F6F3EC]/80 dark:bg-[#0E1116]/80 border border-[#DDD6C7] dark:border-[#242B36]">
            <span className="text-[11px] font-semibold text-[#6B6458] dark:text-[#A0998C]">
              Buffer Dip Days
            </span>
            <p
              className={`mt-1 text-base sm:text-lg font-bold money-num ${
                projection.crunch_days_count > 0
                  ? 'text-[#D96B27] dark:text-[#FA7F35]'
                  : 'text-[#15803D] dark:text-[#34D399]'
              }`}
            >
              {projection.crunch_days_count} / {days}d
            </p>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#6B6458] dark:text-[#A0998C]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#15803D] inline-block" /> Current balance
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t-2 border-dashed border-[#D96B27] inline-block" /> Forecast trajectory
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#15803D] inline-block" /> Payday
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D9383A] inline-block" /> Scheduled Bill
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#D9383A]/15 border border-[#D9383A]/30 inline-block" /> Danger zone
        </span>
      </div>

      {/* Smooth Forecast Chart with Danger Zone Shading */}
      {isLoadingProjection && timeline.length === 0 && !isDemoMode ? (
        <div className="h-64 rounded-2xl bg-[#ECE6DA] dark:bg-[#1E2530] animate-pulse" />
      ) : (
        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={timeline} margin={{ top: 12, right: 14, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="cockpitCashGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={hasCrunch ? '#D96B27' : '#15803D'} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={hasCrunch ? '#D96B27' : '#15803D'} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#8C8476" strokeOpacity={0.2} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#8C8476' }}
                tickLine={false}
                axisLine={false}
                minTickGap={22}
              />
              <YAxis
                tickFormatter={formatYAxis}
                tick={{ fontSize: 11, fill: '#8C8476' }}
                tickLine={false}
                axisLine={false}
                width={58}
              />
              <Tooltip content={<ProjectionTooltip />} />
              {/* Shaded Danger Zone below Buffer Line */}
              <ReferenceArea
                y1={minVal}
                y2={threshold}
                fill="#D9383A"
                fillOpacity={0.08}
                ifOverflow="extendDomain"
              />
              <ReferenceLine
                y={threshold}
                stroke="#D96B27"
                strokeDasharray="4 4"
                label={{
                  value: `Buffer ₹${threshold.toLocaleString('en-IN')}`,
                  position: 'insideTopRight',
                  fill: '#D96B27',
                  fontSize: 10,
                }}
              />
              <ReferenceLine y={0} stroke="#D9383A" strokeOpacity={0.5} />
              <Area
                type="monotone"
                dataKey="projected_balance"
                stroke="none"
                fillOpacity={1}
                fill="url(#cockpitCashGradient)"
              />
              <Line
                type="monotone"
                dataKey="past_balance"
                stroke="#15803D"
                strokeWidth={2.75}
                dot={false}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="future_balance"
                stroke={hasCrunch ? '#D96B27' : '#15803D'}
                strokeWidth={2.5}
                strokeDasharray="5 4"
                dot={<EventMarkerDot />}
                activeDot={{ r: 5, fill: '#D96B27', stroke: '#FFFDF9', strokeWidth: 2 }}
                connectNulls={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default CashflowProjectionChart;
