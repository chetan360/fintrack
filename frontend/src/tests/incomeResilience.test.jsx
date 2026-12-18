import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import IncomeResilience from '../components/cashflow/IncomeResilience';
import { cashflowApi } from '../api/endpoints/cashflow';

vi.mock('../api/endpoints/cashflow', () => ({ cashflowApi: { incomeResilience: vi.fn() } }));
vi.mock('recharts', async () => ({ ...await vi.importActual('recharts'), ResponsiveContainer: () => null }));

const path = { lowest_balance: 10000, ending_balance: 10000, buffer_gap: 0, first_negative_date: null, runway_days: 30 };
function response(reliable = false) {
  return { data: { horizon_days: 30, starting_balance: 10000, buffer: 2000, daily_burn: 100,
    expected_income: 25000, reliable_income: reliable ? 20000 : 0, uncertain_income: reliable ? 5000 : 25000,
    reliance_percent: reliable ? 20 : 100, scheduled_sources: [{id: 'salary', title: 'Salary', total_expected: 20000, dates: ['2027-01-05'], reliable}],
    planned_summary: path, reliable_summary: path, cash_only_summary: path, bill_alerts: [], timeline: [] } };
}

describe('Income resilience', () => {
  it('lets users approve reliable scheduled income and add an unpaid invoice', async () => {
    cashflowApi.incomeResilience.mockResolvedValueOnce(response()).mockResolvedValueOnce(response(true));
    render(<IncomeResilience />);
    fireEvent.click(screen.getByRole('button', {name: /Income Resilience/}));
    const salary = await screen.findByRole('checkbox', {name: /Salary/});
    expect(salary).not.toBeChecked();
    fireEvent.click(salary);
    fireEvent.click(screen.getByRole('button', {name: /Add payment/}));
    fireEvent.change(screen.getByLabelText('Payment name'), {target: {value: 'Invoice'}});
    fireEvent.change(screen.getByLabelText('Amount (₹)'), {target: {value: '5000'}});
    fireEvent.click(screen.getByRole('button', {name: 'Compare income scenarios'}));
    expect(await screen.findByText('20%')).toBeInTheDocument();
    expect(cashflowApi.incomeResilience).toHaveBeenLastCalledWith({reliable_income_rule_ids:['salary'],expected_payments:[{title:'Invoice',amount:'5000',day_offset:7,reliable:false}]});
    expect(screen.getByText('Cash on hand only')).toBeInTheDocument();
  });
});
