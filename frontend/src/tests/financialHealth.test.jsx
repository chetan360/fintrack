import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import FinancialHealthCard from '../components/cashflow/FinancialHealthCard';
import { cashflowApi } from '../api/endpoints/cashflow';

vi.mock('../api/endpoints/cashflow', () => ({ cashflowApi: { getFinancialHealth: vi.fn() } }));

describe('Financial Health Score', () => {
  it('shows score, component explanations, urgent risk, and Finny action', async () => {
    cashflowApi.getFinancialHealth.mockResolvedValue({ data: { score: 67, status: 'shortfall_risk', explanation: 'Projected shortfall before payday.', components: [{key:'buffer',label:'Cash buffer',points:30,weight:30,explanation:'Recorded balance meets buffer.'}], current_balance:10000, cash_only_runway_days:4, horizon_days:30, projected_buffer_gap:2900, first_negative_date:'2027-01-05' } });
    const onOpenFinny = vi.fn();
    render(<FinancialHealthCard onOpenFinny={onOpenFinny}/>);
    expect(await screen.findByText('67')).toBeInTheDocument();
    expect(screen.getByText('Projected shortfall')).toBeInTheDocument();
    expect(screen.getByText('Recorded balance meets buffer.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'Ask Finny'}));
    expect(onOpenFinny).toHaveBeenCalledOnce();
  });
});
