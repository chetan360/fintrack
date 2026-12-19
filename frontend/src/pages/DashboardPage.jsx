import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Wallet,
  CreditCard,
  AlertTriangle,
  Plus,
  Target,
  Users,
  Calendar,
  Hourglass,
  Command,
  FlaskConical,
  ArrowUpRight,
} from 'lucide-react';
import { dashboardApi } from '../api/endpoints/dashboard';
import { CardSkeleton } from '../components/common/Skeleton';
import Button from '../components/common/Button';
import { useNavigate } from 'react-router-dom';
import BudgetTracker from '../components/budgets/BudgetTracker';
import OverspendingBanner from '../components/budgets/OverspendingBanner';
import BudgetModal from '../components/budgets/BudgetModal';
import ReceiptScannerModal from '../components/expenses/ReceiptScannerModal';
import ExpenseModal from '../components/expenses/ExpenseModal';
import AIQuickInput from '../components/expenses/AIQuickInput';
import AIForecastCard from '../components/dashboard/AIForecastCard';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import SpendingTrendChart from '../components/dashboard/SpendingTrendChart';
import MonthCompareWidget from '../components/dashboard/MonthCompareWidget';
import TopCategoriesList from '../components/dashboard/TopCategoriesList';
import AnimatedCounter from '../components/common/AnimatedCounter';
import FinTrackCard3D from '../components/dashboard/FinTrackCard3D';
import CashflowPulseCard from '../components/cashflow/CashflowPulseCard';
import CashflowProjectionChart from '../components/cashflow/CashflowProjectionChart';
import DecisionSimulator from '../components/cashflow/DecisionSimulator';
import IncomeResilience from '../components/cashflow/IncomeResilience';
import FinancialHealthCard from '../components/cashflow/FinancialHealthCard';
import { useBudgetStore } from '../store/useBudgetStore';
import { useUIStore } from '../store/useUIStore';
import { useCashflowStore } from '../store/useCashflowStore';
import {
  DEMO_BUDGET_STATUS,
  DEMO_CASHFLOW_SUMMARY,
  DEMO_CATEGORY_CHART,
  DEMO_COMPARE_DATA,
  DEMO_DASHBOARD_SUMMARY,
  DEMO_TREND_DATA,
} from '../data/demoData';

const DASHBOARD_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'plan-ahead', label: 'Plan ahead' },
  { id: 'spending', label: 'Spending & budgets' },
  { id: 'ai-forecast', label: 'AI forecast' },
];

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [liveSummary, setLiveSummary] = useState(null);
  const [liveCategoryChartData, setLiveCategoryChartData] = useState([]);
  const [liveTrendData, setLiveTrendData] = useState([]);
  const [liveCompareData, setLiveCompareData] = useState(null);
  const [granularity, setGranularity] = useState('daily');
  const [activeTab, setActiveTab] = useState('overview');

  const [isLoadingSummary, setIsLoadingSummary] = useState(true);
  const [isLoadingCategoryChart, setIsLoadingCategoryChart] = useState(true);
  const [isLoadingTrend, setIsLoadingTrend] = useState(true);
  const [isLoadingCompare, setIsLoadingCompare] = useState(true);
  const [error, setError] = useState(null);

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isReceiptScannerOpen, setIsReceiptScannerOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [prefillExpense, setPrefillExpense] = useState(null);

  const { fetchAll, status } = useBudgetStore();
  const {
    summary: storeCashflowSummary,
    isLoadingSummary: isLoadingCashflow,
    fetchSummary: fetchCashflowSummary,
    recurringRules,
    fetchRecurring,
  } = useCashflowStore();
  const {
    openBillSplitter,
    openSubscriptions,
    openTimeMachine,
    openCommandPalette,
    openGlobalIncome,
    openGlobalAIChat,
    openGlobalAffordability,
    isDemoMode,
    toggleDemoMode,
  } = useUIStore();

  const fetchOverview = useCallback(async () => {
    if (isDemoMode) {
      setIsLoadingSummary(false);
      setIsLoadingCompare(false);
      setIsLoadingCategoryChart(false);
      setError(null);
      return;
    }
    try {
      fetchAll();
      fetchCashflowSummary();
      fetchRecurring();
      const [sumRes, compRes, catRes] = await Promise.all([
        dashboardApi.getSummary(),
        dashboardApi.getCompare(),
        dashboardApi.getByCategory(),
      ]);

      setLiveSummary(sumRes.data);
      setLiveCompareData(compRes.data);
      setLiveCategoryChartData(catRes.data || []);
      setIsLoadingSummary(false);
      setIsLoadingCompare(false);
      setIsLoadingCategoryChart(false);
    } catch (err) {
      setError(err.message || 'Could not connect to live backend.');
      setIsLoadingSummary(false);
      setIsLoadingCompare(false);
      setIsLoadingCategoryChart(false);
    }
  }, [fetchAll, fetchCashflowSummary, fetchRecurring, isDemoMode]);

  const fetchTrends = useCallback(
    async (gran) => {
      if (isDemoMode) {
        setIsLoadingTrend(false);
        return;
      }
      setIsLoadingTrend(true);
      try {
        const res = await dashboardApi.getOverTime({ granularity: gran });
        setLiveTrendData(res.data || []);
      } catch (err) {
        console.error('Failed to load spending trend:', err);
      } finally {
        setIsLoadingTrend(false);
      }
    },
    [isDemoMode]
  );

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    fetchTrends(granularity);
  }, [fetchTrends, granularity]);

  const summary = isDemoMode ? DEMO_DASHBOARD_SUMMARY : liveSummary;
  const categoryChartData = isDemoMode ? DEMO_CATEGORY_CHART : liveCategoryChartData;
  const trendData = isDemoMode ? DEMO_TREND_DATA : liveTrendData;
  const compareData = isDemoMode ? DEMO_COMPARE_DATA : liveCompareData;
  const cashflowSummary = isDemoMode ? DEMO_CASHFLOW_SUMMARY : storeCashflowSummary;
  const activeBudgetOverall = isDemoMode
    ? DEMO_BUDGET_STATUS.overall
    : status?.overall || summary?.overall_budget_status;

  const handleGranularityChange = (newGran) => {
    setGranularity(newGran);
  };

  const formatCurrency = (val) => {
    const num = Number(val || 0);
    return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleSectionJump = (id) => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 sm:space-y-8"
    >
      {/* Demo Mode Banner (client-side only) */}
      {isDemoMode && (
        <div className="rounded-2xl px-4 py-3 bg-[#D96B27]/10 border border-[#D96B27]/35 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#14191F] dark:text-[#F3F0EA]">
            <FlaskConical className="w-4 h-4 text-[#D96B27] shrink-0" />
            <span>
              <strong className="font-semibold">Demo data active:</strong> Showing illustrative Indian cash-flow telemetry (salary, rent, UPI, EMI, SIP). Zero writes to PostgreSQL.
            </span>
          </div>
          <button
            type="button"
            onClick={toggleDemoMode}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116] cursor-pointer"
          >
            Exit Demo Data
          </button>
        </div>
      )}

      {/* Cockpit Header */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D96B27] dark:text-[#FA7F35]">
            Calm Financial Cockpit
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#14191F] dark:text-[#F3F0EA] font-editorial mt-0.5">
            Financial Command Center
          </h1>
          <p className="text-xs sm:text-sm text-[#524C42] dark:text-[#A0998C] mt-1">
            Health score, cash-flow horizon, and purchase decisions in one disciplined view.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            onClick={openGlobalAffordability}
            icon={Target}
            variant="secondary"
            size="md"
            className="flex-1 sm:flex-none"
          >
            Can I Afford This?
          </Button>
          <Button
            onClick={() => openGlobalIncome('income')}
            icon={Plus}
            variant="secondary"
            size="md"
            className="flex-1 sm:flex-none"
          >
            Log Income
          </Button>
          <Button
            onClick={() => {
              setPrefillExpense(null);
              setIsExpenseModalOpen(true);
            }}
            icon={Plus}
            size="md"
            className="flex-1 sm:flex-none"
          >
            Add Expense
          </Button>
        </div>
      </motion.div>

      {/* Animated Cockpit Section Tabs */}
      <nav
        aria-label="Dashboard sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[#DDD6C7] dark:border-[#242B36] pb-3"
      >
        {DASHBOARD_SECTIONS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleSectionJump(tab.id);
              }}
              className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors min-h-[38px] inline-flex items-center ${
                isActive
                  ? 'text-[#FFFDF9] dark:text-[#0E1116]'
                  : 'text-[#524C42] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="dashboardActiveTab"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-[#14191F] dark:bg-[#F3F0EA] -z-0"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </a>
          );
        })}
      </nav>

      {/* TIER 1 — HERO: Financial Health Index & Cash-Flow Pulse */}
      <motion.div id="overview" className="scroll-mt-24 space-y-6" variants={itemVariants}>
        <FinancialHealthCard
          refreshKey={cashflowSummary}
          onOpenFinny={openGlobalAIChat}
          onOpenBalance={() => openGlobalIncome('balance')}
          onOpenRecurring={openSubscriptions}
          onOpenExpense={() => {
            setPrefillExpense(null);
            setIsExpenseModalOpen(true);
          }}
          hasExpenses={Boolean((summary?.total_spent_overall || 0) > 0)}
          hasRecurring={Boolean((recurringRules?.length || 0) > 0)}
        />

        <CashflowPulseCard
          cashflowSummary={cashflowSummary}
          isLoading={isLoadingCashflow && !isDemoMode}
          onOpenIncomeModal={() => openGlobalIncome('income')}
          onOpenBalanceModal={() => openGlobalIncome('balance')}
          onOpenRecurring={openSubscriptions}
        />

        <AIQuickInput
          onExpenseCreated={fetchOverview}
          onOpenEditModal={(prefill) => {
            setPrefillExpense(prefill);
            setIsExpenseModalOpen(true);
          }}
        />
      </motion.div>

      {/* TIER 2 — WHAT'S COMING: 30-Day Cash-Flow Timeline & Cash-Crunch Radar */}
      <motion.div variants={itemVariants} className="space-y-4">
        <CashflowProjectionChart onOpenRecurring={openSubscriptions} />
      </motion.div>

      {/* TIER 3 — WHAT TO DO / PLAN AHEAD */}
      <div id="plan-ahead" className="scroll-mt-24 pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D96B27] dark:text-[#FA7F35]">
            Scenario Copilot
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#14191F] dark:text-[#F3F0EA] font-editorial">
            Plan ahead before spending
          </h2>
          <p className="text-xs sm:text-sm text-[#524C42] dark:text-[#A0998C] mt-0.5">
            Test big purchases, income delays, and recovery cuts against your 30-day cash buffer.
          </p>
        </div>

        <button
          type="button"
          onClick={openGlobalAffordability}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D96B27] dark:text-[#FA7F35] hover:underline self-start sm:self-auto cursor-pointer"
        >
          <span>Open Quick Affordability Check</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <motion.div id="decision-simulator" className="scroll-mt-24" variants={itemVariants}>
        <DecisionSimulator />
      </motion.div>

      <motion.div id="income-resilience" className="scroll-mt-24" variants={itemVariants}>
        <IncomeResilience onOpenRecurring={openSubscriptions} />
      </motion.div>

      {/* Money Tools Ribbon */}
      <motion.div variants={itemVariants} className="flex items-center gap-2.5 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C8476] shrink-0 hidden md:inline">
          Money tools:
        </span>

        {[
          { label: 'Bill & Group Splitter', icon: Users, onClick: openBillSplitter },
          { label: 'Subscriptions Radar', icon: Calendar, onClick: openSubscriptions },
          { label: 'Wealth Time Machine', icon: Hourglass, onClick: openTimeMachine },
          { label: 'Spotlight (Ctrl+K)', icon: Command, onClick: openCommandPalette },
        ].map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.label}
              type="button"
              onClick={tool.onClick}
              className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FFFDF9] hover:bg-[#EDE8DD] dark:bg-[#151A22] dark:hover:bg-[#1E2530] border border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] text-xs font-semibold transition-colors shrink-0 cursor-pointer min-h-[38px]"
            >
              <Icon className="w-3.5 h-3.5 text-[#D96B27]" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </motion.div>

      {/* SPENDING & BUDGETS SECTION */}
      <div id="spending" className="scroll-mt-24 pt-2 flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D96B27] dark:text-[#FA7F35]">
            Outflow Telemetry
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#14191F] dark:text-[#F3F0EA] font-editorial">
            Spending &amp; budgets
          </h2>
          <p className="text-xs sm:text-sm text-[#524C42] dark:text-[#A0998C] mt-0.5">
            Track category allocation, monthly limits, and recent transactions.
          </p>
        </div>
        <Button onClick={() => setIsBudgetModalOpen(true)} icon={Target} variant="secondary" size="md">
          Set Budget
        </Button>
      </div>

      <motion.div variants={itemVariants}>
        <OverspendingBanner onManageBudgets={() => setIsBudgetModalOpen(true)} />
      </motion.div>

      {error && !isDemoMode && (
        <div className="p-4 rounded-2xl bg-[#D9383A]/10 border border-[#D9383A]/30 text-[#D9383A] dark:text-[#FB7185] text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Asymmetric Cockpit Bento: Card + Confident Metric Strip */}
      {isLoadingSummary && !isDemoMode ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 xl:col-span-4 flex justify-center lg:justify-start">
            <FinTrackCard3D
              currentMonthSpent={summary?.total_spent_current_month || 0}
              budgetStatus={activeBudgetOverall}
              className="w-full"
            />
          </div>

          <div className="lg:col-span-7 xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-3xl p-5 bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
                  This Month
                </span>
                <Wallet className="w-4 h-4 text-[#D96B27]" />
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
                <AnimatedCounter value={summary?.total_spent_current_month || 0} prefix="₹" />
              </p>
              <p className="mt-3 pt-2.5 border-t border-[#EDE8DD] dark:border-[#242B36] text-xs text-[#6B6458] dark:text-[#A0998C] money-num">
                Avg {formatCurrency(summary?.average_daily_spend)}/day
              </p>
            </div>

            <div className="rounded-3xl p-5 bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
                  Total Lifetime
                </span>
                <TrendingUp className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
                <AnimatedCounter value={summary?.total_spent_overall || 0} prefix="₹" />
              </p>
              <p className="mt-3 pt-2.5 border-t border-[#EDE8DD] dark:border-[#242B36] text-xs text-[#6B6458] dark:text-[#A0998C]">
                All recorded transactions
              </p>
            </div>

            {(() => {
              const isOver = activeBudgetOverall && Number(activeBudgetOverall.remaining_amount) < 0;
              return (
                <button
                  type="button"
                  onClick={() => setIsBudgetModalOpen(true)}
                  className="text-left rounded-3xl p-5 bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] hover:border-[#D96B27] transition-colors flex flex-col justify-between cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
                      Remaining Budget
                    </span>
                    <Target className={`w-4 h-4 ${isOver ? 'text-[#D9383A]' : 'text-[#15803D] dark:text-[#34D399]'}`} />
                  </div>
                  <p
                    className={`mt-2 text-2xl sm:text-3xl font-bold money-num ${
                      isOver ? 'text-[#D9383A] dark:text-[#FB7185]' : 'text-[#14191F] dark:text-[#F3F0EA]'
                    }`}
                  >
                    {activeBudgetOverall ? (
                      <AnimatedCounter value={Number(activeBudgetOverall.remaining_amount)} prefix="₹" />
                    ) : (
                      'No Goal Set'
                    )}
                  </p>
                  <p className="mt-3 pt-2.5 border-t border-[#EDE8DD] dark:border-[#242B36] text-xs text-[#6B6458] dark:text-[#A0998C] w-full money-num">
                    {activeBudgetOverall ? `${activeBudgetOverall.percentage_used}% used` : 'Click to set goal →'}
                  </p>
                </button>
              );
            })()}

            <div className="rounded-3xl p-5 bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
                  Weekly Pace
                </span>
                <CreditCard className="w-4 h-4 text-[#D96B27]" />
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
                <AnimatedCounter value={summary?.average_weekly_spend || 0} prefix="₹" />
              </p>
              <p className="mt-3 pt-2.5 border-t border-[#EDE8DD] dark:border-[#242B36] text-xs text-[#6B6458] dark:text-[#A0998C]">
                7-day run rate
              </p>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div variants={itemVariants}>
        <MonthCompareWidget compareData={compareData} isLoading={isLoadingCompare && !isDemoMode} />
      </motion.div>

      <motion.div variants={itemVariants} id="ai-forecast" className="scroll-mt-24">
        <AIForecastCard onRefreshOverview={fetchOverview} />
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <SpendingTrendChart
            data={trendData}
            granularity={granularity}
            onGranularityChange={handleGranularityChange}
            isLoading={isLoadingTrend && !isDemoMode}
          />
        </div>
        <div className="lg:col-span-5">
          <CategoryPieChart
            data={categoryChartData}
            isLoading={isLoadingCategoryChart && !isDemoMode}
          />
        </div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <BudgetTracker />
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopCategoriesList
          categories={summary?.top_categories || []}
          isLoading={isLoadingSummary && !isDemoMode}
        />

        <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-5 sm:p-6 border border-[#DDD6C7] dark:border-[#242B36] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#14191F] dark:text-[#F3F0EA]">
                  Recent Transactions
                </h3>
                <p className="text-xs text-[#6B6458] dark:text-[#A0998C] font-medium">
                  Latest outflow activity
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/expenses')}>
                View All
              </Button>
            </div>

            {summary && summary.recent_expenses.length > 0 ? (
              <div className="divide-y divide-[#EDE8DD] dark:divide-[#242B36]">
                {summary.recent_expenses.map((exp) => (
                  <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#14191F] dark:text-[#F3F0EA] truncate">
                        {exp.title}
                      </p>
                      <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">
                        {exp.category_name} · {exp.expense_date}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#14191F] dark:text-[#F3F0EA] money-num shrink-0">
                      {formatCurrency(exp.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-[#8C8476] text-xs">
                No recent transactions found.
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onBudgetChange={fetchOverview}
      />

      <ReceiptScannerModal
        isOpen={isReceiptScannerOpen}
        onClose={() => setIsReceiptScannerOpen(false)}
        onExpenseCreated={fetchOverview}
      />

      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setPrefillExpense(null);
        }}
        expenseToEdit={prefillExpense}
        onSuccess={fetchOverview}
      />
    </motion.div>
  );
};

export default DashboardPage;
