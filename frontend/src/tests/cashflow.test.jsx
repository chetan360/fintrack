import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import CashflowPulseCard from '../components/cashflow/CashflowPulseCard';
import CashflowProjectionChart from '../components/cashflow/CashflowProjectionChart';
import { useCashflowStore } from '../store/useCashflowStore';

// Mock Recharts ResponsiveContainer for jsdom
vi.mock('recharts', async () => {
  const actual = await vi.importActual('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => <div className="recharts-mock">{children}</div>,
  };
});

describe('CashflowPulseCard Component', () => {
  it('renders liquid balance, month inflow, net cash flow, and upcoming obligations', () => {
    const onOpenIncomeModal = vi.fn();
    const onOpenBalanceModal = vi.fn();
    const onOpenRecurring = vi.fn();

    const summary = {
      current_balance: '42500.00',
      low_balance_threshold: '5000.00',
      total_income_current_month: '65000.00',
      total_expense_current_month: '22500.00',
      net_cashflow_current_month: '42500.00',
      savings_rate_percent: 65.4,
      estimated_runway_days: 56,
      upcoming_bills_7d: '12500.00',
      upcoming_bills_count: 1,
      is_low_balance_risk: false,
      upcoming_obligations: [
        {
          id: 'rule-1',
          title: 'House Rent',
          rule_type: 'expense',
          amount: '12500.00',
          due_day: 1,
          days_until_due: 2,
          category_name: 'Rent',
        },
      ],
    };

    render(
      <CashflowPulseCard
        cashflowSummary={summary}
        isLoading={false}
        onOpenIncomeModal={onOpenIncomeModal}
        onOpenBalanceModal={onOpenBalanceModal}
        onOpenRecurring={onOpenRecurring}
      />
    );

    expect(screen.getByText(/Cash flow at a glance/i)).toBeInTheDocument();
    expect(screen.getByText(/65\.4%/i)).toBeInTheDocument();
    expect(screen.getByText(/56 days/i)).toBeInTheDocument();
    expect(screen.getByText(/House Rent/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Log Income/i }));
    expect(onOpenIncomeModal).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Update Balance/i }));
    expect(onOpenBalanceModal).toHaveBeenCalledTimes(1);
  });

  it('shows Low Balance Risk badge when threshold risk is active', () => {
    render(
      <CashflowPulseCard
        cashflowSummary={{
          current_balance: '1200.00',
          low_balance_threshold: '5000.00',
          total_income_current_month: '0.00',
          total_expense_current_month: '8000.00',
          net_cashflow_current_month: '-8000.00',
          savings_rate_percent: 0,
          estimated_runway_days: 4,
          upcoming_bills_7d: '0.00',
          upcoming_bills_count: 0,
          is_low_balance_risk: true,
          upcoming_obligations: [],
        }}
        isLoading={false}
        onOpenIncomeModal={vi.fn()}
        onOpenBalanceModal={vi.fn()}
        onOpenRecurring={vi.fn()}
      />
    );

    expect(screen.getByText(/Low Balance Risk/i)).toBeInTheDocument();
    expect(screen.getByText(/4 days/i)).toBeInTheDocument();
  });
});

describe('CashflowProjectionChart Component', () => {
  it('renders 30-day projection summary, safe-to-spend, and stress-test panel', () => {
    useCashflowStore.setState({
      projection: {
        horizon_days: 30,
        starting_balance: '20000.00',
        ending_balance: '8500.00',
        lowest_balance: '1400.00',
        lowest_balance_date: '2026-12-22',
        low_balance_threshold: '3000.00',
        variable_daily_burn: '350.00',
        safe_to_spend_today: '220.00',
        has_cash_crunch: true,
        crunch_days_count: 4,
        first_crunch_date: '2026-12-22',
        first_negative_date: null,
        crunch_summary: 'Buffer Warning: Balance dips below ₹3,000 on 2026-12-22 around Rent.',
        timeline: [
          {
            date: '2026-12-17',
            label: '17 Dec',
            projected_balance: '20000.00',
            scheduled_inflow: '0.00',
            scheduled_outflow: '0.00',
            variable_burn: '0.00',
            is_crunch: false,
            events: [],
          },
        ],
      },
      isLoadingProjection: false,
      fetchProjection: vi.fn().mockResolvedValue(null),
    });

    render(<CashflowProjectionChart onOpenRecurring={vi.fn()} />);

    expect(screen.getByText(/30-Day Cash-Flow Timeline & Cash-Crunch Radar/i)).toBeInTheDocument();
    expect(screen.getByText(/Buffer Warning: Balance dips below/i)).toBeInTheDocument();
    expect(screen.getByText(/₹220\/day/i)).toBeInTheDocument();
    expect(screen.getByText(/4 \/ 30d/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /What-If Stress Test/i }));
    expect(screen.getByText(/Interactive Cash-Flow Stress Simulator/i)).toBeInTheDocument();
  });
});
