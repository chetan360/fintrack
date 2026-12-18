import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import RecoveryPlanner from '../components/cashflow/RecoveryPlanner';
import { cashflowApi } from '../api/endpoints/cashflow';

vi.mock('../api/endpoints/cashflow', () => ({ cashflowApi: { recoveryPlan: vi.fn() } }));
vi.mock('recharts', async () => ({ ...await vi.importActual('recharts'), ResponsiveContainer: () => null }));

const makePlan = selected => ({
  options: [{category_id: 'shopping', category_name: 'Shopping', historical_spend: 6000, suggested_cut_percent: 50, daily_saving: 100, selected}],
  target_daily_saving: 100, immediate_gap: 0, protected_category_count: 1,
  selected_daily_saving: selected ? 100 : 0, projected_saving: selected ? 2900 : 0,
  first_remaining_breach: selected ? null : '2027-01-08',
  simulation: { buffer: 2000, buffer_gap: 800, recovery_gap: selected ? 0 : 800, timeline: [] },
});

describe('Recovery planner', () => {
  it('starts with no cuts and recalculates when the user approves a category', async () => {
    cashflowApi.recoveryPlan.mockResolvedValueOnce({data: makePlan(false)}).mockResolvedValueOnce({data: makePlan(true)});
    render(<RecoveryPlanner decision={{scenario: 'purchase', amount: 12000}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Build a recovery plan' }));
    const choice = await screen.findByRole('checkbox', { name: /Shopping/ });
    expect(choice).not.toBeChecked();
    fireEvent.click(choice);
    expect(await screen.findByText(/projected daily closing balance stays above your buffer/)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Shopping/ })).toBeChecked();
    expect(cashflowApi.recoveryPlan).toHaveBeenLastCalledWith({decision: {scenario: 'purchase', amount: 12000}, selected_category_ids: ['shopping']});
  });
});
