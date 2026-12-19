import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Plus,
  Target,
  SlidersHorizontal,
} from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

export const BottomNav = () => {
  const location = useLocation();
  const {
    openGlobalAddExpense,
    openGlobalBudget,
    openGlobalSettings,
  } = useUIStore();

  const isDashboardActive = location.pathname === '/';
  const isExpensesActive = location.pathname === '/expenses';

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF9]/95 dark:bg-[#151A22]/95 backdrop-blur-md border-t border-[#DDD6C7] dark:border-[#242B36] pb-safe lg:hidden"
    >
      <div className="flex items-center justify-around h-16 px-2 max-w-lg mx-auto">
        <NavLink
          to="/"
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[11px] font-medium transition-colors ${
            isDashboardActive
              ? 'text-[#D96B27] dark:text-[#FA7F35] font-semibold'
              : 'text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA]'
          }`}
        >
          <LayoutDashboard className={`w-5 h-5 ${isDashboardActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="mt-1">Dashboard</span>
        </NavLink>

        <NavLink
          to="/expenses"
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[11px] font-medium transition-colors ${
            isExpensesActive
              ? 'text-[#D96B27] dark:text-[#FA7F35] font-semibold'
              : 'text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA]'
          }`}
        >
          <Receipt className={`w-5 h-5 ${isExpensesActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="mt-1">Expenses</span>
        </NavLink>

        <div className="flex flex-col items-center justify-center flex-1 h-full -mt-4">
          <button
            onClick={openGlobalAddExpense}
            aria-label="Quick Add Expense"
            className="w-12 h-12 rounded-full bg-[#D96B27] text-white flex items-center justify-center border-2 border-[#FFFDF9] dark:border-[#151A22] active:scale-95 transition-transform focus:outline-none"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
          <span className="text-[10px] font-semibold text-[#D96B27] dark:text-[#FA7F35] mt-1">Add</span>
        </div>

        <button
          onClick={openGlobalBudget}
          aria-label="Manage Budget Goals"
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-[11px] font-medium text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA] transition-colors focus:outline-none"
        >
          <Target className="w-5 h-5 stroke-2" />
          <span className="mt-1">Budgets</span>
        </button>

        <button
          onClick={openGlobalSettings}
          aria-label="Settings and options"
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-[11px] font-medium text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA] transition-colors focus:outline-none"
        >
          <SlidersHorizontal className="w-5 h-5 stroke-2" />
          <span className="mt-1">More</span>
        </button>
      </div>
    </nav>
  );
};

export default BottomNav;
