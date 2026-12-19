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
      <div className="rounded-3xl p-5 bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] animate-pulse h-36" />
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
    <div className="rounded-3xl p-5 sm:p-6 bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-[#D96B27] flex items-center justify-center">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-[#14191F] dark:text-[#F3F0EA] font-editorial">
                Cash flow at a glance
              </h2>
              {isRisk && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#D9383A]/15 text-[#D9383A] dark:text-[#FB7185] border border-[#D9383A]/30">
                  <AlertTriangle className="w-3 h-3" />
                  Low Balance Risk
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">
              Inflows vs outflows, liquid runway &amp; upcoming fixed obligations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenBalanceModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F6F3EC] hover:bg-[#ECE6DA] dark:bg-[#0E1116] dark:hover:bg-[#1E2530] border border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] transition-colors cursor-pointer min-h-[40px]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Update Balance</span>
          </button>
          <button
            type="button"
            onClick={onOpenIncomeModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#15803D] hover:bg-[#136634] text-white transition-colors cursor-pointer min-h-[40px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Income</span>
          </button>
        </div>
      </div>

      {/* Asymmetric 12-col Metric Grid: Liquid Balance emphasized */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-3.5">
        <button
          type="button"
          onClick={onOpenBalanceModal}
          className="xl:col-span-4 text-left p-4 rounded-2xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] hover:border-[#D96B27] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
              Liquid Balance
            </span>
            <Wallet className="w-4 h-4 text-[#D96B27]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
            <AnimatedCounter value={currentBalance} prefix="₹" decimals={0} />
          </p>
          <p className="mt-1 text-[11px] text-[#6B6458] dark:text-[#A0998C] money-num">
            Alert below ₹{Number(cashflowSummary?.low_balance_threshold || 2000).toLocaleString('en-IN')}
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenIncomeModal}
          className="xl:col-span-3 text-left p-4 rounded-2xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] hover:border-[#15803D] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
              Month Inflow
            </span>
            <ArrowDownLeft className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
          </div>
          <p className="mt-2 text-xl font-bold text-[#15803D] dark:text-[#34D399] money-num">
            <AnimatedCounter value={monthIncome} prefix="+₹" decimals={0} />
          </p>
          <p className="mt-1 text-[11px] text-[#6B6458] dark:text-[#A0998C] money-num">
            Outflow: ₹{monthExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </button>

        <div className="xl:col-span-3 p-4 rounded-2xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
              Net Cash Flow
            </span>
            <ArrowUpRight
              className={`w-4 h-4 ${
                netCashflow >= 0 ? 'text-[#15803D] dark:text-[#34D399]' : 'text-[#D9383A] dark:text-[#FB7185]'
              }`}
            />
          </div>
          <p
            className={`mt-2 text-xl font-bold money-num ${
              netCashflow >= 0 ? 'text-[#15803D] dark:text-[#34D399]' : 'text-[#D9383A] dark:text-[#FB7185]'
            }`}
          >
            {netCashflow >= 0 ? '+' : '-'}₹
            {Math.abs(netCashflow).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
          <p className="mt-1 text-[11px] text-[#6B6458] dark:text-[#A0998C] money-num">
            Savings Rate: <span className="font-semibold">{savingsRate}%</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenRecurring}
          className="xl:col-span-2 text-left p-4 rounded-2xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] hover:border-[#D96B27] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
              Runway
            </span>
            <Clock className="w-4 h-4 text-[#D96B27]" />
          </div>
          <p className="mt-2 text-xl font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
            {runwayDays === null || runwayDays === undefined ? '∞ Stable' : `${runwayDays} days`}
          </p>
          <p className="mt-1 text-[11px] text-[#6B6458] dark:text-[#A0998C] money-num truncate">
            7d bills: ₹{upcoming7d.toLocaleString('en-IN', { maximumFractionDigits: 0 })} ({upcomingCount})
          </p>
        </button>
      </div>

      {/* Upcoming DB-backed Recurring Obligations */}
      {upcomingList.length > 0 && (
        <div className="pt-3 border-t border-[#EDE8DD] dark:border-[#242B36] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8C8476] shrink-0">
            <CalendarClock className="w-3.5 h-3.5" />
            Next 14d:
          </span>
          {upcomingList.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={onOpenRecurring}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold shrink-0 border transition-colors cursor-pointer ${
                item.rule_type === 'income'
                  ? 'bg-[#15803D]/10 border-[#15803D]/25 text-[#15803D] dark:text-[#34D399]'
                  : item.days_until_due <= 3
                  ? 'bg-[#D9383A]/10 border-[#D9383A]/25 text-[#D9383A] dark:text-[#FB7185]'
                  : 'bg-[#F6F3EC] dark:bg-[#0E1116] border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA]'
              }`}
            >
              <span>{item.title}</span>
              <span className="font-bold money-num">
                {item.rule_type === 'income' ? '+' : '-'}₹{Number(item.amount).toLocaleString('en-IN')}
              </span>
              <span className="opacity-75 money-num">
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
