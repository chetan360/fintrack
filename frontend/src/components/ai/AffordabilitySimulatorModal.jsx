import React, { useState, useEffect } from 'react';
import {
  X,
  Target,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Zap,
  Lightbulb,
} from 'lucide-react';
import { aiApi } from '../../api/endpoints/ai';
import { useCategoryStore } from '../../store/useCategoryStore';
import { useUIStore } from '../../store/useUIStore';

/**
 * Signature "Can I Afford This?" Big Single-Input Moment
 * Preserves existing affordabilitySimulator.test.jsx contracts & API shape.
 */
export const AffordabilitySimulatorModal = ({ isOpen, onClose }) => {
  const { categories, fetchCategories } = useCategoryStore();
  const { addToast, openGlobalAddExpense } = useUIStore();

  const [itemName, setItemName] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('one_time');
  const [emiMonths, setEmiMonths] = useState(3);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (isOpen && (!categories || categories.length === 0)) {
      fetchCategories();
    }
  }, [isOpen, categories, fetchCategories]);

  const handleReset = () => {
    setItemName('');
    setAmount('');
    setCategoryId('');
    setPaymentMethod('one_time');
    setEmiMonths(3);
    setResult(null);
    setError(null);
  };

  const handleQuickAmount = (val) => {
    const current = parseFloat(amount) || 0;
    setAmount(String(current + val));
  };

  const handleSimulate = async (e) => {
    if (e) e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!itemName.trim()) {
      addToast('Please enter what you plan to buy.', 'error');
      return;
    }
    if (!numAmount || numAmount <= 0) {
      addToast('Please enter a valid purchase price.', 'error');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const selectedCat = categories.find((c) => c.id === categoryId);
      const payload = {
        item_name: itemName.trim(),
        amount: numAmount,
        category_id: categoryId || null,
        category_name: selectedCat ? selectedCat.name : null,
        payment_method: paymentMethod,
        emi_months: paymentMethod === 'emi' ? parseInt(emiMonths, 10) : 1,
      };

      const res = await aiApi.simulateAffordability(payload);
      const data = res?.data?.data || res?.data || res;
      setResult(data);
    } catch (err) {
      console.error('Affordability simulation failed:', err);
      setError(
        err?.response?.data?.detail ||
          'Failed to simulate purchase affordability. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const getVerdictTheme = (verdict) => {
    switch (verdict) {
      case 'SAFE_TO_BUY':
        return {
          word: 'Yes — Safe',
          bg: 'bg-[#15803D]/10',
          border: 'border-[#15803D]/30',
          badge: 'bg-[#15803D] text-white',
          icon: ShieldCheck,
          iconColor: 'text-[#15803D] dark:text-[#34D399]',
          textColor: 'text-[#14191F] dark:text-[#F3F0EA]',
          subtext: 'text-[#524C42] dark:text-[#A0998C]',
        };
      case 'CAUTION':
        return {
          word: 'Careful',
          bg: 'bg-[#D96B27]/10',
          border: 'border-[#D96B27]/35',
          badge: 'bg-[#D96B27] text-white',
          icon: AlertTriangle,
          iconColor: 'text-[#D96B27] dark:text-[#FA7F35]',
          textColor: 'text-[#14191F] dark:text-[#F3F0EA]',
          subtext: 'text-[#524C42] dark:text-[#A0998C]',
        };
      default:
        return {
          word: 'No — Hold off',
          bg: 'bg-[#D9383A]/10',
          border: 'border-[#D9383A]/35',
          badge: 'bg-[#D9383A] text-white',
          icon: ShieldAlert,
          iconColor: 'text-[#D9383A] dark:text-[#FB7185]',
          textColor: 'text-[#14191F] dark:text-[#F3F0EA]',
          subtext: 'text-[#524C42] dark:text-[#A0998C]',
        };
    }
  };

  const theme = result ? getVerdictTheme(result.verdict) : null;
  const VerdictIcon = theme?.icon || ShieldCheck;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0E1116]/65 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="affordability-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl border border-[#DDD6C7] dark:border-[#242B36] flex flex-col max-h-[92vh] overflow-hidden my-auto animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDD6C7] dark:border-[#242B36] bg-[#14191F] dark:bg-[#0E1116] text-[#F3F0EA] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D96B27] flex items-center justify-center text-white">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="affordability-modal-title" className="text-lg sm:text-xl font-semibold text-[#FFFDF9] font-editorial">
                  Can I Afford This?
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#242B36] text-[#FDAA6E] border border-[#353C49]">
                  Impact Check
                </span>
              </div>
              <p className="text-xs text-[#A0998C]">
                Instant Yes / Careful / No verdict against your live budget &amp; cash buffer
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-[#A0998C] hover:text-white rounded-xl hover:bg-white/10 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          {!result ? (
            <form onSubmit={handleSimulate} className="space-y-5">
              {/* Big Hero Single-Moment Price Input */}
              <div className="p-5 rounded-2xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C]">
                    Purchase Price (₹) <span className="text-[#D9383A]">*</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1000, 5000, 10000, 25000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleQuickAmount(val)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold money-num bg-[#FFFDF9] dark:bg-[#151A22] text-[#524C42] dark:text-[#A0998C] hover:border-[#D96B27] hover:text-[#D96B27] transition-colors border border-[#DDD6C7] dark:border-[#242B36] cursor-pointer"
                      >
                        +{val >= 1000 ? `${val / 1000}k` : val}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative flex items-baseline border-b-2 border-[#DDD6C7] dark:border-[#242B36] focus-within:border-[#D96B27] pb-2">
                  <span className="text-2xl sm:text-3xl font-bold text-[#8C8476] mr-2">₹</span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-transparent text-3xl sm:text-4xl font-bold money-num text-[#14191F] dark:text-[#F3F0EA] placeholder-[#C8BFAE] dark:placeholder-[#353C49] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#524C42] dark:text-[#A0998C] mb-1.5">
                    What do you want to buy? <span className="text-[#D9383A]">*</span>
                  </label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="e.g. Sony Wireless Headphones, Goa Trip, Air Fryer"
                    className="w-full px-4 py-3 rounded-xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] placeholder-[#8C8476] focus:outline-none focus:ring-2 focus:ring-[#D96B27]/25 focus:border-[#D96B27] text-sm font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#524C42] dark:text-[#A0998C]">
                    Category (Optional)
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] text-sm font-medium focus:outline-none focus:border-[#D96B27]"
                  >
                    <option value="">General / Discretionary</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#524C42] dark:text-[#A0998C]">
                    Payment Plan
                  </label>
                  <div className="grid grid-cols-2 gap-2 bg-[#F6F3EC] dark:bg-[#0E1116] p-1 rounded-xl border border-[#DDD6C7] dark:border-[#242B36]">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('one_time')}
                      className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        paymentMethod === 'one_time'
                          ? 'bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116]'
                          : 'text-[#6B6458] dark:text-[#A0998C]'
                      }`}
                    >
                      One-Time
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('emi')}
                      className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        paymentMethod === 'emi'
                          ? 'bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116]'
                          : 'text-[#6B6458] dark:text-[#A0998C]'
                      }`}
                    >
                      EMI
                    </button>
                  </div>
                </div>
              </div>

              {paymentMethod === 'emi' && (
                <div className="p-4 rounded-2xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#14191F] dark:text-[#F3F0EA]">
                      EMI Duration
                    </span>
                    <span className="text-xs font-bold text-[#D96B27] money-num">
                      ₹{amount ? Math.round(parseFloat(amount) / emiMonths).toLocaleString('en-IN') : 0} / month
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {[3, 6, 9, 12, 18, 24].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setEmiMonths(m)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer money-num ${
                          emiMonths === m
                            ? 'bg-[#D96B27] text-white border-[#D96B27]'
                            : 'bg-[#FFFDF9] dark:bg-[#151A22] text-[#524C42] dark:text-[#A0998C] border-[#DDD6C7] dark:border-[#242B36]'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-[#D9383A]/10 border border-[#D9383A]/30 text-xs text-[#D9383A] dark:text-[#FB7185] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#D96B27] hover:bg-[#C25818] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 min-h-[48px] cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Simulating Balance Impact...</span>
                  </>
                ) : (
                  <>
                    <Target className="w-4 h-4" />
                    <span>Simulate Affordability</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Instant Yes / Careful / No Verdict Card */}
              <div className={`p-5 sm:p-6 rounded-3xl ${theme.bg} border ${theme.border} space-y-3`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] flex items-center justify-center shrink-0">
                      <VerdictIcon className={`w-6 h-6 ${theme.iconColor}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${theme.badge}`}>
                          {result.verdict.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs font-bold text-[#14191F] dark:text-[#F3F0EA]">
                          ({theme.word})
                        </span>
                        <span className="text-xs font-bold text-[#6B6458] dark:text-[#A0998C] money-num">
                          {result.affordability_score}/100 Score
                        </span>
                      </div>
                      <h3 className={`text-base sm:text-lg font-bold font-editorial mt-1.5 ${theme.textColor}`}>
                        {result.verdict_title}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed ${theme.subtext}`}>
                  {result.verdict_description}
                </p>
              </div>

              {/* Balance & Safe Daily Allowance Impact */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C]">
                    Safe Daily Allowance Impact
                  </span>
                  <span className="text-[11px] text-[#6B6458] dark:text-[#A0998C] money-num">
                    {result.impact.days_remaining_in_month} days remaining
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36]">
                    <span className="text-[10px] uppercase font-bold text-[#8C8476] block">
                      Before Purchase
                    </span>
                    <p className="text-base sm:text-lg font-bold text-[#14191F] dark:text-[#F3F0EA] money-num mt-0.5">
                      ₹{Math.round(result.impact.daily_budget_before).toLocaleString('en-IN')}{' '}
                      <span className="text-[10px] font-normal text-[#8C8476]">/day</span>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36]">
                    <span className="text-[10px] uppercase font-bold text-[#8C8476] block">
                      After Purchase
                    </span>
                    <p
                      className={`text-base sm:text-lg font-bold money-num mt-0.5 ${
                        result.impact.daily_budget_after < result.impact.daily_budget_before * 0.5
                          ? 'text-[#D9383A] dark:text-[#FB7185]'
                          : 'text-[#15803D] dark:text-[#34D399]'
                      }`}
                    >
                      ₹{Math.round(result.impact.daily_budget_after).toLocaleString('en-IN')}{' '}
                      <span className="text-[10px] font-normal text-[#8C8476]">/day</span>
                    </p>
                  </div>

                  {result.impact.overall_remaining_after != null && (
                    <div className="p-3 rounded-xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] col-span-2 sm:col-span-1">
                      <span className="text-[10px] uppercase font-bold text-[#8C8476] block">
                        Remaining Headroom
                      </span>
                      <p className="text-base sm:text-lg font-bold text-[#14191F] dark:text-[#F3F0EA] money-num mt-0.5">
                        ₹{Math.round(result.impact.overall_remaining_after).toLocaleString('en-IN')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {result.recommendations && result.recommendations.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#14191F] dark:text-[#F3F0EA]">
                    <Zap className="w-4 h-4 text-[#D96B27]" />
                    <span>Tactical Recommendations</span>
                  </div>
                  <div className="space-y-2">
                    {result.recommendations.map((rec, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-xs text-[#524C42] dark:text-[#DDD5C4]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.alternative_strategies && result.alternative_strategies.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#14191F] dark:text-[#F3F0EA]">
                    <Lightbulb className="w-4 h-4 text-[#D96B27]" />
                    <span>Smart Alternatives</span>
                  </div>
                  <div className="space-y-2">
                    {result.alternative_strategies.map((alt, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-[#15803D]/10 border border-[#15803D]/25 text-xs text-[#14191F] dark:text-[#F3F0EA]"
                      >
                        <ArrowRight className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                        <span>{alt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleReset}
                  className="flex-1 py-3 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] border border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] text-xs font-bold transition-colors min-h-[44px] cursor-pointer"
                >
                  Simulate Another Item
                </button>
                <button
                  onClick={() => {
                    onClose();
                    openGlobalAddExpense();
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116] text-xs font-bold transition-colors min-h-[44px] cursor-pointer"
                >
                  Log as Expense
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AffordabilitySimulatorModal;
