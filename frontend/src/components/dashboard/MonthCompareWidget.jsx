import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus, Calendar, TrendingDown } from 'lucide-react';

export const MonthCompareWidget = ({ compareData, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-6 border border-[#DDD6C7] dark:border-[#242B36] animate-pulse h-36 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-[#EDE8DD] dark:border-[#242B36] border-t-[#D96B27] animate-spin" />
      </div>
    );
  }

  if (!compareData) return null;

  const {
    current_month_total = 0,
    previous_month_total = 0,
    percentage_change = 0,
    is_increase = false,
  } = compareData;

  const current = Number(current_month_total);
  const previous = Number(previous_month_total);
  const diff = Math.abs(current - previous);

  const formatCurrency = (val) =>
    '₹' +
    Number(val).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const isZeroChange = diff === 0;

  return (
    <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-5 sm:p-6 border border-[#DDD6C7] dark:border-[#242B36] relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-[#D96B27]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C8476]">
              Month-over-Month
            </span>
          </div>
          <h4 className="text-xl sm:text-2xl font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
            {formatCurrency(current)}
          </h4>
          <p className="text-xs text-[#6B6458] dark:text-[#A0998C] mt-0.5 money-num">
            vs {formatCurrency(previous)} last month
          </p>
        </div>

        <div className="flex flex-col items-end">
          {isZeroChange ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#F6F3EC] dark:bg-[#0E1116] text-[#6B6458] dark:text-[#A0998C] border border-[#DDD6C7] dark:border-[#242B36] money-num">
              <Minus className="w-3.5 h-3.5" />
              0.0%
            </span>
          ) : is_increase ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#D9383A]/10 text-[#D9383A] dark:text-[#FB7185] border border-[#D9383A]/25 money-num">
              <ArrowUpRight className="w-3.5 h-3.5" />
              +{percentage_change}%
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#15803D]/10 text-[#15803D] dark:text-[#34D399] border border-[#15803D]/25 money-num">
              <ArrowDownRight className="w-3.5 h-3.5" />
              {percentage_change}%
            </span>
          )}

          <span className="text-[11px] font-semibold text-[#6B6458] dark:text-[#A0998C] mt-1.5 money-num">
            {isZeroChange
              ? 'Identical to last month'
              : is_increase
              ? `${formatCurrency(diff)} more spend`
              : `${formatCurrency(diff)} lower spend`}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#EDE8DD] dark:border-[#242B36] flex items-center gap-2 text-xs text-[#6B6458] dark:text-[#A0998C]">
        <TrendingDown className="w-3.5 h-3.5 text-[#D96B27] shrink-0" />
        <span>
          {isZeroChange
            ? 'Monthly spending is currently tracking evenly.'
            : is_increase
            ? 'Spending is trending higher this month. Check category limits below.'
            : 'Spending pace is lower compared to the same window last month.'}
        </span>
      </div>
    </div>
  );
};

export default MonthCompareWidget;
