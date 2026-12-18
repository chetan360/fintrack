import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Calendar,
  Plus,
  Trash2,
  Check,
  Receipt,
  ArrowDownLeft,
  ArrowUpRight,
  Database,
} from 'lucide-react';
import Button from '../common/Button';
import { useUIStore } from '../../store/useUIStore';
import { useCashflowStore } from '../../store/useCashflowStore';

const normalizeMonthly = (amount, frequency) => {
  const num = Number(amount) || 0;
  if (frequency === 'weekly') return num * 4.33;
  if (frequency === 'yearly') return num / 12;
  return num;
};

export const SubscriptionsModal = ({ isOpen, onClose, onSuccess }) => {
  const { addToast } = useUIStore();
  const {
    recurringRules,
    isLoadingRecurring,
    fetchRecurring,
    addRecurring,
    deleteRecurring,
    logRecurring,
  } = useCashflowStore();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [filterType, setFilterType] = useState('all'); // 'all' | 'expense' | 'income'
  const [newRule, setNewRule] = useState({
    title: '',
    rule_type: 'expense',
    amount: '',
    due_day: 1,
    frequency: 'monthly',
    category_name: 'Entertainment',
    payment_mode: 'upi',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loggingId, setLoggingId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchRecurring();
    }
  }, [isOpen, fetchRecurring]);

  const filteredRules = useMemo(() => {
    if (filterType === 'all') return recurringRules;
    return recurringRules.filter((r) => r.rule_type === filterType);
  }, [recurringRules, filterType]);

  const { totalMonthlyExpense, totalMonthlyIncome } = useMemo(() => {
    let exp = 0;
    let inc = 0;
    for (const r of recurringRules) {
      if (!r.is_active) continue;
      const m = normalizeMonthly(r.amount, r.frequency);
      if (r.rule_type === 'income') inc += m;
      else exp += m;
    }
    return { totalMonthlyExpense: exp, totalMonthlyIncome: inc };
  }, [recurringRules]);

  if (!isOpen) return null;

  const handleAddRule = async (e) => {
    e.preventDefault();
    const amt = parseFloat(newRule.amount);
    if (!newRule.title.trim() || !amt || amt <= 0) {
      addToast('Please provide a valid title and positive amount.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await addRecurring({
        title: newRule.title.trim(),
        rule_type: newRule.rule_type,
        amount: amt,
        due_day: Math.min(31, Math.max(1, parseInt(newRule.due_day, 10) || 1)),
        frequency: newRule.frequency,
        category_name: newRule.rule_type === 'income' ? 'Income' : newRule.category_name,
        payment_mode: newRule.payment_mode,
        is_active: true,
      });
      setNewRule({
        title: '',
        rule_type: 'expense',
        amount: '',
        due_day: 1,
        frequency: 'monthly',
        category_name: 'Entertainment',
        payment_mode: 'upi',
      });
      setIsAddingNew(false);
      addToast('Recurring cash-flow rule saved to PostgreSQL!', 'success');
      if (onSuccess) onSuccess();
    } catch (err) {
      addToast(err.message || 'Failed to save recurring rule.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRule = async (id) => {
    try {
      await deleteRecurring(id);
      addToast('Recurring rule removed.', 'info');
      if (onSuccess) onSuccess();
    } catch (err) {
      addToast(err.message || 'Failed to delete recurring rule.', 'error');
    }
  };

  const handleLogForMonth = async (rule) => {
    setLoggingId(rule.id);
    try {
      const result = await logRecurring(rule.id);
      addToast(result?.message || `Logged "${rule.title}" to PostgreSQL!`, 'success');
      if (onSuccess) onSuccess();
    } catch (err) {
      addToast(err.message || 'Failed to log recurring entry.', 'error');
    } finally {
      setLoggingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
        aria-label="Close modal"
      />

      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col my-auto z-10 animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit']">
                  Recurring Cash-Flow & Bills Radar
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  <Database className="w-2.5 h-2.5" />
                  Synced
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track recurring bills, EMIs, SIPs, and scheduled paydays in PostgreSQL
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[72vh]">
          {/* Summary Bento */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-500/10 via-orange-500/5 to-transparent border border-rose-500/20">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Monthly Fixed Outflows
              </span>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-['Outfit']">
                ₹{totalMonthlyExpense.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Bills, rent, EMIs & subscriptions
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Monthly Scheduled Inflows
              </span>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-['Outfit']">
                ₹{totalMonthlyIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Net recurring: {(totalMonthlyIncome - totalMonthlyExpense) >= 0 ? '+' : '-'}₹
                {Math.abs(totalMonthlyIncome - totalMonthlyExpense).toLocaleString('en-IN', { maximumFractionDigits: 0 })}/mo
              </p>
            </div>
          </div>

          {/* Filter & Add Button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {[
                { key: 'all', label: `All (${recurringRules.length})` },
                { key: 'expense', label: 'Bills' },
                { key: 'income', label: 'Paydays' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterType(tab.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    filterType === tab.key
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {!isAddingNew && (
              <Button
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() => setIsAddingNew(true)}
              >
                Add Recurring Rule
              </Button>
            )}
          </div>

          {/* Inline Add Form */}
          {isAddingNew && (
            <form
              onSubmit={handleAddRule}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3 animate-fade-in"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  New Recurring Bill or Scheduled Income
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {/* Type selector */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewRule({ ...newRule, rule_type: 'expense' })}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    newRule.rule_type === 'expense'
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Recurring Bill / EMI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewRule({ ...newRule, rule_type: 'income' })}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    newRule.rule_type === 'income'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>Recurring Payday / Income</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={newRule.title}
                    onChange={(e) => setNewRule({ ...newRule, title: e.target.value })}
                    placeholder={
                      newRule.rule_type === 'income'
                        ? 'e.g., Monthly Salary, Retainer...'
                        : 'e.g., Rent, Netflix, JioFiber...'
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={newRule.amount}
                    onChange={(e) => setNewRule({ ...newRule, amount: e.target.value })}
                    placeholder="Amount (₹)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none font-['Outfit']"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Due Day (1–31)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newRule.due_day}
                    onChange={(e) => setNewRule({ ...newRule, due_day: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Frequency
                  </label>
                  <select
                    value={newRule.frequency}
                    onChange={(e) => setNewRule({ ...newRule, frequency: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {newRule.rule_type === 'income' ? 'Tag' : 'Category'}
                  </label>
                  <select
                    value={newRule.category_name}
                    onChange={(e) => setNewRule({ ...newRule, category_name: e.target.value })}
                    disabled={newRule.rule_type === 'income'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:opacity-60"
                  >
                    <option value="Entertainment">Entertainment</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Rent">Rent</option>
                    <option value="Health">Health</option>
                    <option value="Transport">Transport</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="submit" size="sm" icon={Check} isLoading={isSubmitting}>
                  Save Rule
                </Button>
              </div>
            </form>
          )}

          {/* Rules List */}
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {isLoadingRecurring && recurringRules.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">Loading recurring rules...</p>
            ) : filteredRules.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  No recurring bills or scheduled paydays saved yet.
                </p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Add your rent, subscriptions, EMIs, or monthly salary so the Cash-Flow Copilot can predict upcoming cash crunches.
                </p>
              </div>
            ) : (
              filteredRules.map((rule) => {
                const daysLeft = rule.days_until_due ?? 0;
                const isDueSoon = daysLeft <= 3;
                const isDueToday = daysLeft === 0;
                const isIncome = rule.rule_type === 'income';

                return (
                  <div
                    key={rule.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-600 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isIncome
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {isIncome ? <ArrowDownLeft className="w-5 h-5" /> : <Calendar className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {rule.title}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isDueToday
                                ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 animate-pulse'
                                : isDueSoon
                                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {isDueToday ? 'Due Today' : `In ${daysLeft}d`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 capitalize">
                          {isIncome ? 'Scheduled Income' : rule.category_name} • {rule.frequency} (Day {rule.due_day})
                          {rule.last_logged_date ? ` • Last logged ${rule.last_logged_date}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-700">
                      <span
                        className={`text-base font-bold font-['Outfit'] ${
                          isIncome
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {isIncome ? '+' : ''}₹
                        {Number(rule.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          icon={Receipt}
                          isLoading={loggingId === rule.id}
                          onClick={() => handleLogForMonth(rule)}
                          title="Record into PostgreSQL for current period"
                          className="!py-1.5 !px-2.5 !text-xs"
                        >
                          Log Now
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRule(rule.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          title="Delete recurring rule"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stored in PostgreSQL & factored into your cash-flow runway.
          </p>
          <Button type="button" variant="secondary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionsModal;
