/**
 * Client-side realistic Indian Demo Dataset for hackathon presentation / judge evaluation.
 * Never writes to PostgreSQL or calls backend endpoints.
 */

const formatDateOffset = (daysOffset) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

const formatLabelOffset = (daysOffset) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

export const formatINR = (value, decimals = 0) => {
  const num = Number(value || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};

export const DEMO_CATEGORIES = [
  { id: 'demo-cat-rent', name: 'Rent & Housing', expense_count: 1 },
  { id: 'demo-cat-food', name: 'Food & Dining', expense_count: 9 },
  { id: 'demo-cat-groceries', name: 'Groceries', expense_count: 5 },
  { id: 'demo-cat-utilities', name: 'Bills & Utilities', expense_count: 4 },
  { id: 'demo-cat-transport', name: 'Transport & Fuel', expense_count: 6 },
  { id: 'demo-cat-subscriptions', name: 'Subscriptions', expense_count: 3 },
  { id: 'demo-cat-sip', name: 'SIP & Investments', expense_count: 2 },
  { id: 'demo-cat-emi', name: 'EMI & Loans', expense_count: 1 },
];

export const DEMO_EXPENSES = [
  {
    id: 'demo-exp-1',
    title: 'House Rent — Indiranagar 1BHK',
    amount: 18500,
    category_id: 'demo-cat-rent',
    category_name: 'Rent & Housing',
    expense_date: formatDateOffset(-14),
    payment_mode: 'upi',
    notes: 'Monthly rent transfer via UPI',
  },
  {
    id: 'demo-exp-2',
    title: 'HDFC Two-Wheeler EMI',
    amount: 4200,
    category_id: 'demo-cat-emi',
    category_name: 'EMI & Loans',
    expense_date: formatDateOffset(-12),
    payment_mode: 'upi',
    notes: 'Auto-debit monthly installment',
  },
  {
    id: 'demo-exp-3',
    title: 'Nifty 50 Index SIP',
    amount: 8000,
    category_id: 'demo-cat-sip',
    category_name: 'SIP & Investments',
    expense_date: formatDateOffset(-10),
    payment_mode: 'upi',
    notes: 'Scheduled wealth builder SIP',
  },
  {
    id: 'demo-exp-4',
    title: 'BigBasket Weekly Groceries',
    amount: 3420,
    category_id: 'demo-cat-groceries',
    category_name: 'Groceries',
    expense_date: formatDateOffset(-7),
    payment_mode: 'upi',
    notes: 'Fresh produce, staples & dairy',
  },
  {
    id: 'demo-exp-5',
    title: 'Swiggy Dinner Bowl',
    amount: 485,
    category_id: 'demo-cat-food',
    category_name: 'Food & Dining',
    expense_date: formatDateOffset(-5),
    payment_mode: 'upi',
    notes: 'Weekday dinner order',
  },
  {
    id: 'demo-exp-6',
    title: 'JioFiber Broadband + Mobile',
    amount: 1124,
    category_id: 'demo-cat-utilities',
    category_name: 'Bills & Utilities',
    expense_date: formatDateOffset(-4),
    payment_mode: 'upi',
    notes: 'JioFiber 100Mbps + Jio recharge',
  },
  {
    id: 'demo-exp-7',
    title: 'Uber Auto & Metro Commute',
    amount: 640,
    category_id: 'demo-cat-transport',
    category_name: 'Transport & Fuel',
    expense_date: formatDateOffset(-3),
    payment_mode: 'upi',
    notes: 'Office commute week',
  },
  {
    id: 'demo-exp-8',
    title: 'Zomato Weekend Lunch',
    amount: 920,
    category_id: 'demo-cat-food',
    category_name: 'Food & Dining',
    expense_date: formatDateOffset(-2),
    payment_mode: 'card',
    notes: 'Lunch with friends',
  },
  {
    id: 'demo-exp-9',
    title: 'Netflix 4K + Spotify Duo',
    amount: 828,
    category_id: 'demo-cat-subscriptions',
    category_name: 'Subscriptions',
    expense_date: formatDateOffset(-1),
    payment_mode: 'card',
    notes: 'Monthly streaming bundle',
  },
  {
    id: 'demo-exp-10',
    title: 'DMart Household Restock',
    amount: 2180,
    category_id: 'demo-cat-groceries',
    category_name: 'Groceries',
    expense_date: formatDateOffset(0),
    payment_mode: 'upi',
    notes: 'Monthly household supplies',
  },
];

export const DEMO_DASHBOARD_SUMMARY = {
  total_spent_overall: 184250,
  total_spent_current_month: 40297,
  average_daily_spend: 2120.89,
  average_weekly_spend: 9840.0,
  top_categories: [
    { category_id: 'demo-cat-rent', category_name: 'Rent & Housing', total_amount: 18500, percentage: 45.9 },
    { category_id: 'demo-cat-sip', category_name: 'SIP & Investments', total_amount: 8000, percentage: 19.9 },
    { category_id: 'demo-cat-groceries', category_name: 'Groceries', total_amount: 5600, percentage: 13.9 },
    { category_id: 'demo-cat-emi', category_name: 'EMI & Loans', total_amount: 4200, percentage: 10.4 },
    { category_id: 'demo-cat-food', category_name: 'Food & Dining', total_amount: 1405, percentage: 3.5 },
  ],
  recent_expenses: DEMO_EXPENSES.slice(0, 6),
  overall_budget_status: {
    limit_amount: 55000,
    spent_amount: 40297,
    remaining_amount: 14703,
    percentage_used: 73.3,
    status: 'on_track',
  },
};

export const DEMO_CATEGORY_CHART = [
  { category_id: 'demo-cat-rent', category_name: 'Rent & Housing', amount: 18500, percentage: 45.9 },
  { category_id: 'demo-cat-sip', category_name: 'SIP & Investments', amount: 8000, percentage: 19.9 },
  { category_id: 'demo-cat-groceries', category_name: 'Groceries', amount: 5600, percentage: 13.9 },
  { category_id: 'demo-cat-emi', category_name: 'EMI & Loans', amount: 4200, percentage: 10.4 },
  { category_id: 'demo-cat-food', category_name: 'Food & Dining', amount: 1405, percentage: 3.5 },
  { category_id: 'demo-cat-utilities', category_name: 'Bills & Utilities', amount: 1124, percentage: 2.8 },
  { category_id: 'demo-cat-subscriptions', category_name: 'Subscriptions', amount: 828, percentage: 2.1 },
  { category_id: 'demo-cat-transport', category_name: 'Transport & Fuel', amount: 640, percentage: 1.6 },
];

export const DEMO_COMPARE_DATA = {
  current_month_total: 40297,
  previous_month_total: 44800,
  difference: -4503,
  percentage_change: -10.1,
  trend: 'down',
};

export const DEMO_TREND_DATA = [
  { label: formatLabelOffset(-12), amount: 4200 },
  { label: formatLabelOffset(-10), amount: 8000 },
  { label: formatLabelOffset(-7), amount: 3420 },
  { label: formatLabelOffset(-5), amount: 485 },
  { label: formatLabelOffset(-4), amount: 1124 },
  { label: formatLabelOffset(-3), amount: 640 },
  { label: formatLabelOffset(-2), amount: 920 },
  { label: formatLabelOffset(-1), amount: 828 },
  { label: formatLabelOffset(0), amount: 2180 },
];

export const DEMO_BUDGET_STATUS = {
  overall: {
    id: 'demo-bud-overall',
    limit_amount: 55000,
    spent_amount: 40297,
    remaining_amount: 14703,
    percentage_used: 73.3,
    status: 'on_track',
  },
  categories: [
    {
      category_id: 'demo-cat-rent',
      category_name: 'Rent & Housing',
      limit_amount: 18500,
      spent_amount: 18500,
      remaining_amount: 0,
      percentage_used: 100.0,
      status: 'on_track',
    },
    {
      category_id: 'demo-cat-groceries',
      category_name: 'Groceries',
      limit_amount: 7000,
      spent_amount: 5600,
      remaining_amount: 1400,
      percentage_used: 80.0,
      status: 'near_limit',
    },
    {
      category_id: 'demo-cat-food',
      category_name: 'Food & Dining',
      limit_amount: 3500,
      spent_amount: 1405,
      remaining_amount: 2095,
      percentage_used: 40.1,
      status: 'on_track',
    },
    {
      category_id: 'demo-cat-utilities',
      category_name: 'Bills & Utilities',
      limit_amount: 2500,
      spent_amount: 1124,
      remaining_amount: 1376,
      percentage_used: 45.0,
      status: 'on_track',
    },
  ],
};

export const DEMO_CASHFLOW_SUMMARY = {
  current_balance: 38450,
  monthly_income_target: 85000,
  emergency_fund_target: 200000,
  low_balance_threshold: 8000,
  total_income_current_month: 85000,
  total_expense_current_month: 40297,
  net_cashflow_current_month: 44703,
  savings_rate_percent: 52.6,
  recurring_income_monthly: 85000,
  recurring_expense_monthly: 29253,
  net_recurring_monthly: 55747,
  avg_daily_burn: 1120,
  estimated_runway_days: 34,
  upcoming_bills_7d: 5849,
  upcoming_bills_count: 3,
  emergency_fund_progress_percent: 19.2,
  is_low_balance_risk: false,
  upcoming_obligations: [
    {
      id: 'demo-rec-1',
      title: 'BESCOM Electricity Bill',
      rule_type: 'expense',
      amount: 1650,
      due_day: 21,
      days_until_due: 2,
      category_name: 'Bills & Utilities',
    },
    {
      id: 'demo-rec-2',
      title: 'Airtel Postpaid + Jio',
      rule_type: 'expense',
      amount: 999,
      due_day: 23,
      days_until_due: 4,
      category_name: 'Bills & Utilities',
    },
    {
      id: 'demo-rec-3',
      title: 'Bike EMI Auto-Debit',
      rule_type: 'expense',
      amount: 4200,
      due_day: 25,
      days_until_due: 6,
      category_name: 'EMI & Loans',
    },
    {
      id: 'demo-rec-4',
      title: 'Monthly Tech Salary',
      rule_type: 'income',
      amount: 85000,
      due_day: 1,
      days_until_due: 13,
      category_name: 'Salary',
    },
  ],
};

export const DEMO_FINANCIAL_HEALTH = {
  score: 81,
  status: 'resilient',
  explanation: '24 days of cash buffer. Your projected balance stays safe through payday on the 1st.',
  current_balance: 38450,
  projected_buffer_gap: 0,
  cash_only_runway_days: 24,
  horizon_days: 30,
  first_negative_date: null,
  first_buffer_breach: null,
  components: [
    {
      key: 'buffer',
      label: 'Cash Buffer Coverage',
      points: 28,
      weight: 30,
      explanation: 'Recorded balance of ₹38,450 comfortably covers your ₹8,000 safety floor.',
    },
    {
      key: 'runway',
      label: 'Bill & Obligation Runway',
      points: 25,
      weight: 30,
      explanation: '24 days of cash-only runway covers upcoming BESCOM, Jio, and Bike EMI.',
    },
    {
      key: 'savings',
      label: 'Net Cash-Flow Surplus',
      points: 18,
      weight: 20,
      explanation: '52.6% monthly savings rate after ₹8,000 SIP and fixed living costs.',
    },
    {
      key: 'stability',
      label: 'Spend Velocity Control',
      points: 10,
      weight: 20,
      explanation: 'Swiggy/Zomato discretionary spends are 10.1% lower than last month.',
    },
  ],
};

export const buildDemoProjection = (days = 30, incomeDropPct = 0, extraMonthlyEmi = 0) => {
  const startBal = 38450;
  const threshold = 8000;
  const dailyBurn = 850;
  let running = startBal;
  let lowest = startBal;
  let lowestDate = formatDateOffset(0);
  let crunchDays = 0;
  let firstCrunchDate = null;
  let firstNegativeDate = null;
  let totalIn = 0;
  let totalOut = 0;

  const timeline = [];
  for (let i = 0; i < days; i++) {
    const dt = formatDateOffset(i);
    const lbl = formatLabelOffset(i);
    let inflow = 0;
    let outflow = 0;
    const burn = i > 0 ? dailyBurn : 0;
    const events = [];

    // Bill 1 on day 2
    if (i === 2) {
      outflow += 1650;
      events.push({ title: 'BESCOM Electricity', rule_type: 'expense', amount: 1650 });
    }
    // Bike EMI on day 6
    if (i === 6) {
      outflow += 4200;
      events.push({ title: 'HDFC Bike EMI', rule_type: 'expense', amount: 4200 });
    }
    // Rent + SIP crunch dip before salary around day 10
    if (i === 9) {
      outflow += 18500;
      events.push({ title: 'House Rent', rule_type: 'expense', amount: 18500 });
    }
    // Simulated extra EMI stress test
    if (extraMonthlyEmi > 0 && i === 4) {
      outflow += Number(extraMonthlyEmi);
      events.push({ title: 'Simulated EMI', rule_type: 'stress_test', amount: Number(extraMonthlyEmi) });
    }
    // Payday on day 13 & day 43
    if (i === 13 || i === 43) {
      const salary = Math.round(85000 * (1 - incomeDropPct / 100));
      inflow += salary;
      events.push({ title: 'Monthly Salary Credit', rule_type: 'income', amount: salary });
    }
    // SIP on day 17
    if (i === 17) {
      outflow += 8000;
      events.push({ title: 'Nifty 50 SIP', rule_type: 'expense', amount: 8000 });
    }

    running = Math.round(running + inflow - outflow - burn);
    totalIn += inflow;
    totalOut += outflow + burn;

    const isCrunch = running < threshold;
    if (isCrunch) {
      crunchDays += 1;
      if (!firstCrunchDate) firstCrunchDate = dt;
    }
    if (running < 0 && !firstNegativeDate) firstNegativeDate = dt;
    if (running < lowest) {
      lowest = running;
      lowestDate = dt;
    }

    timeline.push({
      date: dt,
      label: lbl,
      projected_balance: running,
      scheduled_inflow: inflow,
      scheduled_outflow: outflow,
      variable_burn: burn,
      is_crunch: isCrunch,
      events,
      is_past: i === 0,
    });
  }

  const safeToSpend =
    lowest >= threshold
      ? Math.round(dailyBurn + (lowest - threshold) / days)
      : Math.max(250, Math.round(dailyBurn - (threshold - lowest) / 10));

  return {
    horizon_days: days,
    starting_balance: startBal,
    ending_balance: running,
    lowest_balance: lowest,
    lowest_balance_date: lowestDate,
    low_balance_threshold: threshold,
    variable_daily_burn: dailyBurn,
    safe_to_spend_today: safeToSpend,
    total_projected_inflow: totalIn,
    total_projected_outflow: totalOut,
    has_cash_crunch: crunchDays > 0,
    crunch_days_count: crunchDays,
    first_crunch_date: firstCrunchDate,
    first_negative_date: firstNegativeDate,
    crunch_summary:
      crunchDays > 0
        ? `Cash dip alert: Rent & bills pull balance to ₹${lowest.toLocaleString('en-IN')} on ${lowestDate} before Salary arrives. Keep daily spend ≤ ₹${safeToSpend.toLocaleString('en-IN')}.`
        : `Healthy trajectory: Balance stays above your ₹${threshold.toLocaleString('en-IN')} buffer across all ${days} days.`,
    income_drop_pct: incomeDropPct,
    extra_monthly_emi: extraMonthlyEmi,
    timeline,
  };
};

export const DEMO_AI_FORECAST = {
  current_month_to_date: 40297,
  predicted_total_month_end: 51400,
  days_remaining: 12,
  daily_recommended_spend: 1225,
  historical_average_monthly: 44800,
  confidence_score: 0.94,
  summary:
    'With ₹40,297 logged and ₹5,849 in upcoming electricity & EMI debits, you are projected to finish the month at ₹51,400 — ₹3,600 under your ₹55,000 budget ceiling.',
  anomalies: [
    {
      title: 'House Rent — Indiranagar',
      amount: 18500,
      category_name: 'Rent & Housing',
      expense_date: formatDateOffset(-14),
      severity: 'medium',
      explanation: 'Scheduled fixed housing outflow (45.9% of monthly spend).',
    },
  ],
  category_forecasts: [
    {
      category_name: 'Groceries',
      current_spend: 5600,
      predicted_month_end: 7450,
      budget_limit: 7000,
      projected_status: 'at_risk',
      risk_level: 'medium',
    },
    {
      category_name: 'Food & Dining',
      current_spend: 1405,
      predicted_month_end: 2350,
      budget_limit: 3500,
      projected_status: 'within_budget',
      risk_level: 'low',
    },
  ],
  proactive_tips: [
    'Keep variable UPI spends under ₹1,225/day until salary credit to protect your ₹8,000 safety floor.',
    'Groceries are pacing ₹450 above your ₹7,000 cap — switch one mid-week BigBasket order to essentials only.',
    'Your ₹8,000 Nifty 50 SIP and ₹4,200 EMI are fully funded by current liquid balance.',
  ],
};
