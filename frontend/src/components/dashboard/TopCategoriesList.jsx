import React from 'react';
import { Layers, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useUIStore } from '../../store/useUIStore';

const RANK_BADGE_CLASSES = [
  'bg-[#D96B27]/15 text-[#D96B27] dark:text-[#FA7F35] border-[#D96B27]/30',
  'bg-[#14191F]/10 dark:bg-[#F3F0EA]/10 text-[#14191F] dark:text-[#F3F0EA] border-[#DDD6C7] dark:border-[#353C49]',
  'bg-[#15803D]/15 text-[#15803D] dark:text-[#34D399] border-[#15803D]/30',
  'bg-[#F6F3EC] dark:bg-[#0E1116] text-[#6B6458] dark:text-[#A0998C] border-[#DDD6C7] dark:border-[#242B36]',
  'bg-[#F6F3EC] dark:bg-[#0E1116] text-[#6B6458] dark:text-[#A0998C] border-[#DDD6C7] dark:border-[#242B36]',
];

const BAR_COLOR_CLASSES = [
  'bg-[#D96B27]',
  'bg-[#14191F] dark:bg-[#DDD5C4]',
  'bg-[#15803D]',
  'bg-[#B45309]',
  'bg-[#6B6458]',
];

export const TopCategoriesList = ({ categories = [], isLoading = false }) => {
  const { openGlobalCategory } = useUIStore();

  if (isLoading) {
    return (
      <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-5 sm:p-6 border border-[#DDD6C7] dark:border-[#242B36] animate-pulse space-y-4">
        <div className="h-6 bg-[#EDE8DD] dark:bg-[#242B36] rounded w-1/3" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 bg-[#F6F3EC] dark:bg-[#0E1116] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const formatCurrency = (val) =>
    '₹' +
    Number(val).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-5 sm:p-6 border border-[#DDD6C7] dark:border-[#242B36] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-[#D96B27] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#14191F] dark:text-[#F3F0EA]">
                Top Categories
              </h3>
              <p className="text-xs text-[#6B6458] dark:text-[#A0998C] font-medium">
                Highest expense drivers this month
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openGlobalCategory}
            className="text-xs font-semibold text-[#D96B27] dark:text-[#FA7F35] hover:underline inline-flex items-center gap-1 transition-colors min-h-[36px] cursor-pointer"
          >
            Manage
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {!categories || categories.length === 0 ? (
          <div className="py-8 text-center text-[#8C8476] text-xs">
            No category spending recorded for this period yet.
          </div>
        ) : (
          <div className="space-y-3.5">
            {categories.map((cat, idx) => {
              const rankClass =
                RANK_BADGE_CLASSES[idx] ||
                'bg-[#F6F3EC] dark:bg-[#0E1116] text-[#6B6458] dark:text-[#A0998C] border-[#DDD6C7] dark:border-[#242B36]';
              const barClass = BAR_COLOR_CLASSES[idx] || 'bg-[#8C8476]';

              return (
                <div key={cat.category_id || idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-5 rounded-md flex items-center justify-center font-bold text-[10px] border money-num shrink-0 ${rankClass}`}
                      >
                        #{idx + 1}
                      </span>
                      <span className="font-semibold text-[#14191F] dark:text-[#F3F0EA] truncate">
                        {cat.category_name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 money-num">
                      <span className="font-bold text-[#14191F] dark:text-[#F3F0EA]">
                        {formatCurrency(cat.total_amount)}
                      </span>
                      <span className="text-[11px] font-medium text-[#8C8476]">
                        ({cat.percentage}%)
                      </span>
                    </div>
                  </div>

                  <div className="w-full bg-[#EDE8DD] dark:bg-[#242B36] h-1.5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(cat.percentage, 100)}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className={`h-full rounded-full ${barClass}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopCategoriesList;
