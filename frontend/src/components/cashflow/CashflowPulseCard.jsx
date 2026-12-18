import React from 'react';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  AlertTriangle,
  CalendarClock,
  SlidersHorizontal,
  Plus,
} from 'lucide-react';
import SpotlightCard from '../common/SpotlightCard';
import AnimatedCounter from '../common/AnimatedCounter';

export const CashflowPulseCard = ({
  cashflowSummary,
  isLoading,
  onOpenIncomeModal,
  onOpenBalanceModal,
  onOpenRecurring,
}) => {
  if (isLoading && !cashflowSummary) {
    return (
      <div className="rounded-2xl p-5 bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 animate-pulse h-36" />
    );
  }

  const currentBalance = Number(cashflowSummary?.current_balance || 0);
  const monthIncome = Number(cashflowSummary?.total_income_current_month || 0);
  const monthExpense = Number(cashflowSummary?.total_expense_current_month || 0);
  const netCashflow = Number(cashflowSummary?.net_cashflow_current_month || 0);
  const savingsRate = Number(cashflowSummary?.savings_rate_percent || 0);
  const runwayDays = cashflowSummary?.estimated_runway_days;
  const upcoming7d = Number(cashflowSummary?.upcoming_bills_7d || 0);
  const upcomingCount = cashflowSummary?.upcoming_bills_count || 0;
  const isRisk = Boolean(cashflowSummary?.is_low_balance_risk);
  const upcomingList = cashflowSummary?.upcoming_obligations || [];

  return (
    <div className="rounded-2xl p-4 sm:p-5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-xs">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-['Outfit']">
                Live Cash-Flow Pulse
              </h2>
              {isRisk && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                  <AlertTriangle className="w-3 h-3" />
                  Low Balance Risk
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inflows vs outflows, liquid runway & upcoming fixed obligations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenBalanceModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Update Balance</span>
          </button>
          <button
            type="button"
            onClick={onOpenIncomeModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Income</span>
          </button>
        </div>
      </div>

      {/* 4 Cashflow Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <SpotlightCard
          spotlightColor="rgba(99, 102, 241, 0.16)"
          darkSpotlightColor="rgba(99, 102, 241, 0.24)"
          onClick={onOpenBalanceModal}
          className="p-3.5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Liquid Balance
            </span>
            <Wallet className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white font-['Outfit']">
            <AnimatedCounter value={currentBalance} prefix="₹" />
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Alert below ₹{Number(cashflowSummary?.low_balance_threshold || 2000).toLocaleString('en-IN')}
          </p>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor="rgba(16, 185, 129, 0.16)"
          darkSpotlightColor="rgba(16, 185, 129, 0.24)"
          onClick={onOpenIncomeModal}
          className="p-3.5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Month Inflow
            </span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-emerald-600 dark:text-emerald-400 font-['Outfit']">
            <AnimatedCounter value={monthIncome} prefix="+₹" />
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Outflow: ₹{monthExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor={netCashflow >= 0 ? 'rgba(16, 185, 129, 0.16)' : 'rgba(244, 63, 94, 0.16)'}
          darkSpotlightColor={netCashflow >= 0 ? 'rgba(16, 185, 129, 0.24)' : 'rgba(244, 63, 94, 0.24)'}
          className="p-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Net Cash Flow
            </span>
            <ArrowUpRight className={`w-4 h-4 ${netCashflow >= 0 ? 'text-emerald-500' : 'text-rose-500'}`} />
          </div>
          <p
            className={`mt-1.5 text-xl font-bold font-['Outfit'] ${
              netCashflow >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {netCashflow >= 0 ? '+' : '-'}₹
            {Math.abs(netCashflow).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Savings Rate: <span className="font-semibold">{savingsRate}%</span>
          </p>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor="rgba(59, 130, 246, 0.16)"
          darkSpotlightColor="rgba(59, 130, 246, 0.24)"
          onClick={onOpenRecurring}
          className="p-3.5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cash Runway & Bills
            </span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white font-['Outfit']">
            {runwayDays === null || runwayDays === undefined ? '∞ Stable' : `${runwayDays} days`}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Next 7d bills: ₹{upcoming7d.toLocaleString('en-IN', { maximumFractionDigits: 0 })} ({upcomingCount})
          </p>
        </SpotlightCard>
      </div>

      {/* Upcoming DB-backed Recurring Obligations */}
      {upcomingList.length > 0 && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
            <CalendarClock className="w-3.5 h-3.5" />
            Next 14d:
          </span>
          {upcomingList.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={onOpenRecurring}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 border transition-colors cursor-pointer ${
                item.rule_type === 'income'
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                  : item.days_until_due <= 3
                  ? 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>{item.title}</span>
              <span className="font-bold">
                {item.rule_type === 'income' ? '+' : '-'}₹{Number(item.amount).toLocaleString('en-IN')}
              </span>
              <span className="opacity-75">
                ({item.days_until_due === 0 ? 'Today' : `${item.days_until_due}d`})
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CashflowPulseCard;
