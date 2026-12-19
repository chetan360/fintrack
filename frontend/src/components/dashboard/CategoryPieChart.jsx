import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useNavigate } from 'react-router-dom';

// Editorial warm & grounded categorical palette (no neon/purple-blue clichés)
const SEGMENT_STYLES = [
  { bg: 'bg-[#D96B27]', bar: 'bg-[#D96B27]' },
  { bg: 'bg-[#15803D]', bar: 'bg-[#15803D]' },
  { bg: 'bg-[#14191F] dark:bg-[#DDD5C4]', bar: 'bg-[#14191F] dark:bg-[#DDD5C4]' },
  { bg: 'bg-[#B45309]', bar: 'bg-[#B45309]' },
  { bg: 'bg-[#2E6F6D]', bar: 'bg-[#2E6F6D]' },
  { bg: 'bg-[#D9383A]', bar: 'bg-[#D9383A]' },
  { bg: 'bg-[#6B6458]', bar: 'bg-[#6B6458]' },
  { bg: 'bg-[#8C8476]', bar: 'bg-[#8C8476]' },
];

const WIDTH_SCALE_CLASSES = [
  'w-[8%]', 'w-[12%]', 'w-[18%]', 'w-[24%]', 'w-[30%]',
  'w-[38%]', 'w-[46%]', 'w-[54%]', 'w-[62%]', 'w-[70%]',
  'w-[78%]', 'w-[86%]', 'w-[94%]', 'w-full',
];

const pickWidthClass = (pct) => {
  const clamped = Math.max(4, Math.min(100, Number(pct || 0)));
  const idx = Math.min(WIDTH_SCALE_CLASSES.length - 1, Math.floor((clamped / 100) * (WIDTH_SCALE_CLASSES.length - 1)));
  return WIDTH_SCALE_CLASSES[idx];
};

/**
 * Custom editorial Stacked Allocation + Ranked Proportional Category Visual
 * (replaces generic pie chart with high-clarity financial cockpit composition).
 */
export const CategoryPieChart = ({ data = [], isLoading = false }) => {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const navigate = useNavigate();

  const chartData = (data || [])
    .map((item) => ({
      ...item,
      amount: Number(item.amount || 0),
      percentage: Number(item.percentage || 0),
    }))
    .sort((a, b) => b.amount - a.amount);

  const totalAmount = chartData.reduce((acc, curr) => acc + curr.amount, 0);
  const formattedTotal =
    '₹' +
    totalAmount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  if (isLoading) {
    return (
      <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-6 border border-[#DDD6C7] dark:border-[#242B36] animate-pulse space-y-4">
        <div className="h-5 w-44 bg-[#EDE8DD] dark:bg-[#242B36] rounded" />
        <div className="h-10 w-full bg-[#EDE8DD] dark:bg-[#242B36] rounded-xl" />
        <div className="space-y-3 pt-2">
          <div className="h-8 w-full bg-[#F6F3EC] dark:bg-[#1E2530] rounded-lg" />
          <div className="h-8 w-5/6 bg-[#F6F3EC] dark:bg-[#1E2530] rounded-lg" />
          <div className="h-8 w-2/3 bg-[#F6F3EC] dark:bg-[#1E2530] rounded-lg" />
        </div>
      </div>
    );
  }

  if (!chartData || chartData.length === 0 || totalAmount === 0) {
    return (
      <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-6 border border-[#DDD6C7] dark:border-[#242B36]">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-[#D96B27]" />
          <h3 className="text-base font-bold text-[#14191F] dark:text-[#F3F0EA]">
            Spending by Category
          </h3>
        </div>
        <EmptyState
          title="No category spending yet"
          description="Log your expenses to see a clear proportional breakdown across categories."
          actionLabel="Log an Expense"
          onAction={() => navigate('/expenses')}
        />
      </div>
    );
  }

  // Relative width for ranked rows vs top category
  const maxAmount = Math.max(...chartData.map((d) => d.amount), 1);

  // Compute grid spans for custom stacked mosaic (12 columns)
  const topSegments = chartData.slice(0, 6);

  return (
    <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-5 sm:p-6 border border-[#DDD6C7] dark:border-[#242B36] flex flex-col justify-between gap-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#D96B27] shrink-0" />
              <h3 className="text-base font-bold text-[#14191F] dark:text-[#F3F0EA]">
                Spending Allocation
              </h3>
            </div>
            <p className="text-xs text-[#6B6458] dark:text-[#A0998C] mt-0.5">
              Proportional share by spend
            </p>
          </div>

          <div className="text-right">
            <span className="text-lg font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
              {formattedTotal}
            </span>
            <p className="text-[10px] uppercase tracking-wider text-[#8C8476] font-semibold">
              {chartData.length} Categories
            </p>
          </div>
        </div>

        {/* Custom Stacked Proportional Composition Strip */}
        <div className="p-2 rounded-2xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36]">
          <div className="flex items-center gap-1 h-9 rounded-xl overflow-hidden">
            {topSegments.map((seg, idx) => {
              const colorSet = SEGMENT_STYLES[idx % SEGMENT_STYLES.length];
              const isSelected = selectedIndex === idx;
              return (
                <button
                  key={seg.category_name}
                  type="button"
                  onClick={() => setSelectedIndex(isSelected ? null : idx)}
                  title={`${seg.category_name}: ₹${seg.amount.toLocaleString('en-IN')} (${seg.percentage}%)`}
                  className={`h-full transition-all flex-1 min-w-[20px] ${colorSet.bg} ${
                    selectedIndex !== null && !isSelected ? 'opacity-40' : 'opacity-100'
                  } relative group cursor-pointer`}
                >
                  <span className="sr-only">
                    {seg.category_name} {seg.percentage}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ranked Proportional Bars */}
        <div className="mt-4 space-y-2.5">
          {chartData.slice(0, 6).map((item, idx) => {
            const colorSet = SEGMENT_STYLES[idx % SEGMENT_STYLES.length];
            const relativePct = (item.amount / maxAmount) * 100;
            const widthClass = pickWidthClass(relativePct);
            const isDimmed = selectedIndex !== null && selectedIndex !== idx;

            return (
              <div
                key={item.category_name}
                onMouseEnter={() => setSelectedIndex(idx)}
                onMouseLeave={() => setSelectedIndex(null)}
                className={`p-2.5 rounded-xl border transition-all cursor-default ${
                  selectedIndex === idx
                    ? 'border-[#D96B27] bg-[#F6F3EC] dark:bg-[#0E1116]'
                    : 'border-transparent hover:border-[#DDD6C7] dark:hover:border-[#242B36]'
                } ${isDimmed ? 'opacity-50' : 'opacity-100'}`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${colorSet.bg}`} />
                    <span className="font-semibold text-[#14191F] dark:text-[#F3F0EA] truncate">
                      {item.category_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 money-num">
                    <span className="text-[#6B6458] dark:text-[#A0998C] text-[11px]">
                      {item.percentage}%
                    </span>
                    <span className="font-bold text-[#14191F] dark:text-[#F3F0EA]">
                      ₹{item.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#EDE8DD] dark:bg-[#242B36] overflow-hidden">
                  <div className={`h-full rounded-full ${colorSet.bar} ${widthClass} transition-all duration-300`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {chartData.length > 6 && (
        <p className="text-[11px] text-[#8C8476] pt-2 border-t border-[#EDE8DD] dark:border-[#242B36]">
          +{chartData.length - 6} additional categories tracked in Expenses
        </p>
      )}
    </div>
  );
};

export default CategoryPieChart;
