import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DecisionSimulator from '../components/cashflow/DecisionSimulator';
import { cashflowApi } from '../api/endpoints/cashflow';

vi.mock('../api/endpoints/cashflow', () => ({ cashflowApi: { simulateDecision: vi.fn() } }));
vi.mock('recharts', async () => ({ ...await vi.importActual('recharts'), ResponsiveContainer: () => null }));

describe('Financial Decision Simulator', () => {
  it('submits a purchase and displays the projected shortfall and alternative date', async () => {
    cashflowApi.simulateDecision.mockResolvedValue({ data: {
      baseline_lowest: 8700, scenario_lowest: -3300, recovery_lowest: -3300,
      buffer_gap: 5300, buffer: 2000, first_buffer_breach: '2027-01-05',
      first_negative_date: '2027-01-05', earliest_purchase_date: '2027-01-10',
      applied_daily_saving: 0, starting_balance: 20000, variable_daily_burn: 100,
      timeline: [],
    } });
    render(<DecisionSimulator />);
    fireEvent.change(screen.getByLabelText('Amount (₹)'), { target: { value: '12000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run simulation' }));
    expect(await screen.findByText('Projected cash shortfall')).toBeInTheDocument();
    expect(screen.getByText(/Earliest date.*2027-01-10/)).toBeInTheDocument();
    expect(cashflowApi.simulateDecision).toHaveBeenCalledWith(expect.objectContaining({ scenario: 'purchase', amount: '12000' }));
  });
});
