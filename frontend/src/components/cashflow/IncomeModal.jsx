import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Plus,
  Trash2,
  Wallet,
  ShieldCheck,
  Check,
  ArrowDownLeft,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useCashflowStore } from '../../store/useCashflowStore';
import { useUIStore } from '../../store/useUIStore';

const INCOME_SOURCES = [
  { value: 'salary', label: 'Salary' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'business', label: 'Business' },
  { value: 'investment', label: 'Investment' },
  { value: 'refund', label: 'Refund' },
  { value: 'gift', label: 'Gift' },
  { value: 'other', label: 'Other' },
];

export const IncomeModal = ({ isOpen, onClose, onSuccess, initialTab = 'income' }) => {
  const {
    incomes,
    profile,
    fetchIncomes,
    fetchProfile,
    addIncome,
    deleteIncome,
    updateProfile,
  } = useCashflowStore();
  const { addToast } = useUIStore();

  const todayStr = new Date().toISOString().split('T')[0];

  const [activeTab, setActiveTab] = useState(initialTab);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('salary');
  const [incomeDate, setIncomeDate] = useState(todayStr);
  const [notes, setNotes] = useState('');
  const [adjustBalance, setAdjustBalance] = useState(true);
  const [isSavingIncome, setIsSavingIncome] = useState(false);

  const [balanceInput, setBalanceInput] = useState('');
  const [incomeTargetInput, setIncomeTargetInput] = useState('');
  const [emergencyTargetInput, setEmergencyTargetInput] = useState('');
  const [lowThresholdInput, setLowThresholdInput] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      fetchIncomes({ page: 1, page_size: 10 });
      fetchProfile().then((prof) => {
        if (prof) {
          setBalanceInput(String(prof.current_balance ?? '0'));
          setIncomeTargetInput(
            prof.monthly_income_target !== null && prof.monthly_income_target !== undefined
              ? String(prof.monthly_income_target)
              : ''
          );
          setEmergencyTargetInput(String(prof.emergency_fund_target ?? '0'));
          setLowThresholdInput(String(prof.low_balance_threshold ?? '2000'));
        }
      });
    }
  }, [isOpen, initialTab, fetchIncomes, fetchProfile]);

  const handleLogIncome = async (e) => {
    e.preventDefault();
    const numAmt = Number(amount);
    if (!title.trim() || !numAmt || numAmt <= 0) {
      addToast('Enter a valid income title and positive amount.', 'error');
      return;
    }

    setIsSavingIncome(true);
    try {
      await addIncome({
        title: title.trim(),
        source,
        amount: numAmt,
        income_date: incomeDate || todayStr,
        notes: notes.trim() || null,
        adjust_balance: adjustBalance,
      });
      addToast(`Logged ₹${numAmt.toLocaleString('en-IN')} income!`, 'success');
      setTitle('');
      setAmount('');
      setNotes('');
      if (onSuccess) onSuccess();
    } catch (err) {
      addToast(err.message || 'Failed to log income.', 'error');
    } finally {
      setIsSavingIncome(false);
    }
  };

  const handleDeleteIncome = async (id) => {
    try {
      await deleteIncome(id);
      addToast('Income entry removed.', 'info');
      if (onSuccess) onSuccess();
    } catch (err) {
      addToast(err.message || 'Failed to delete income.', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await updateProfile({
        current_balance: balanceInput === '' ? 0 : Number(balanceInput),
        monthly_income_target: incomeTargetInput === '' ? null : Number(incomeTargetInput),
        emergency_fund_target: emergencyTargetInput === '' ? 0 : Number(emergencyTargetInput),
        low_balance_threshold: lowThresholdInput === '' ? 2000 : Number(lowThresholdInput),
      });
      addToast('Cash-flow balance & guardrails updated!', 'success');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to update cash-flow profile.', 'error');
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cash Inflows & Balance Core"
      maxWidth="max-w-xl"
    >
      <div className="space-y-5">
        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setActiveTab('income')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'income'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Log Cash Inflow</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('balance')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'balance'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>Balance & Guardrails</span>
          </button>
        </div>

        {activeTab === 'income' ? (
          <div className="space-y-5">
            <form onSubmit={handleLogIncome} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Title / Description
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Monthly Salary, Freelance..."
                    required
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="50000"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none font-['Outfit']"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Source
                  </label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {INCOME_SOURCES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Date Received
                  </label>
                  <input
                    type="date"
                    max={todayStr}
                    value={incomeDate}
                    onChange={(e) => setIncomeDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes..."
                  maxLength={500}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={adjustBalance}
                  onChange={(e) => setAdjustBalance(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Automatically credit this amount to my liquid balance</span>
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="secondary" onClick={onClose}>
                  Close
                </Button>
                <Button type="submit" icon={Plus} isLoading={isSavingIncome}>
                  Record Inflow
                </Button>
              </div>
            </form>

            {/* Recent Inflows */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recent Cash Inflows ({incomes.length})
              </h4>
              {incomes.length === 0 ? (
                <p className="text-xs text-slate-400 dark:text-slate-500 py-3 text-center">
                  No inflows logged yet. Record your salary, freelance, or refund above.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {incomes.map((inc) => (
                    <div
                      key={inc.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {inc.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                          {inc.source} • {inc.income_date}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-['Outfit']">
                          +₹{Number(inc.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteIncome(inc.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Delete inflow"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Set your current liquid cash balance and safety guardrails so FinTrack can compute real cash runway and upcoming low-balance alerts.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Current Liquid Balance (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none font-['Outfit']"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Low-Balance Alert Threshold (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={lowThresholdInput}
                  onChange={(e) => setLowThresholdInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none font-['Outfit']"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Monthly Income Target (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={incomeTargetInput}
                  onChange={(e) => setIncomeTargetInput(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none font-['Outfit']"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Emergency Fund Goal (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={emergencyTargetInput}
                  onChange={(e) => setEmergencyTargetInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none font-['Outfit']"
                />
              </div>
            </div>

            {profile && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                <span>Synced with PostgreSQL Cashflow Profile</span>
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" icon={Check} isLoading={isSavingProfile}>
                Save Guardrails
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};

export default IncomeModal;
