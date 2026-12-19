import React, { useEffect, useState, useCallback } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Zap,
  RefreshCw,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Activity,
} from 'lucide-react';
import { aiApi } from '../../api/endpoints/ai';
import { useUIStore } from '../../store/useUIStore';
import { DEMO_AI_FORECAST } from '../../data/demoData';

export const AIForecastCard = ({ onRefreshOverview }) => {
  const isDemoMode = useUIStore((s) => s.isDemoMode);
  const [liveForecast, setLiveForecast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [showAnomalies, setShowAnomalies] = useState(true);

  const fetchForecast = useCallback(
    async (isManual = false) => {
      if (isDemoMode) {
        setIsLoading(false);
        setIsRefreshing(false);
        setError(null);
        return;
      }
      if (isManual) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      try {
        const res = await aiApi.getForecast();
        setLiveForecast(res.data);
      } catch (err) {
        console.error('Failed to load AI Forecast:', err);
        setError(
          err.response?.data?.detail ||
            err.message ||
            'Unable to generate predictive forecast at this time.'
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [isDemoMode]
  );

  useEffect(() => {
    fetchForecast();
  }, [fetchForecast]);

  const forecast = isDemoMode ? DEMO_AI_FORECAST : liveForecast;

  const formatCurrency = (val) => {
    const num = Number(val || 0);
    return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  };

  if (isLoading && !isDemoMode) {
    return (
      <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-6 border border-[#DDD6C7] dark:border-[#242B36] animate-pulse space-y-5">
        <div className="flex items-center justify-between">
          <div className="h-5 w-52 bg-[#EDE8DD] dark:bg-[#242B36] rounded" />
          <div className="h-6 w-24 bg-[#EDE8DD] dark:bg-[#242B36] rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-24 bg-[#F6F3EC] dark:bg-[#0E1116] rounded-2xl" />
          <div className="h-24 bg-[#F6F3EC] dark:bg-[#0E1116] rounded-2xl" />
          <div className="h-24 bg-[#F6F3EC] dark:bg-[#0E1116] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error && !forecast) {
    return (
      <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-5 border border-[#DDD6C7] dark:border-[#242B36] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D96B27]/15 text-[#D96B27] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#14191F] dark:text-[#F3F0EA]">
              AI Spending Forecast &amp; Insights
            </h3>
            <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">
              {error}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => fetchForecast(true)}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#FFFDF9] bg-[#D96B27] hover:bg-[#C25818] transition-colors shrink-0 cursor-pointer disabled:opacity-60 min-h-[40px]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Analyzing...' : 'Generate Forecast'}</span>
        </button>
      </div>
    );
  }

  if (!forecast) return null;

  const currentSpend = Number(forecast.current_month_to_date || 0);
  const projectedSpend = Number(forecast.predicted_total_month_end || 0);
  const baselineSpend = Number(forecast.historical_average_monthly || 0);
  const dailyAllowance = Number(forecast.daily_recommended_spend || 0);
  const daysLeft = forecast.days_remaining || 0;
  const anomaliesCount = forecast.anomalies?.length || 0;
  const isOverBaseline = projectedSpend > baselineSpend && baselineSpend > 0;

  return (
    <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-5 sm:p-6 border border-[#DDD6C7] dark:border-[#242B36] space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EDE8DD] dark:border-[#242B36]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#14191F] dark:bg-[#F3F0EA] text-[#FA7F35] dark:text-[#D96B27] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-[#14191F] dark:text-[#F3F0EA] font-editorial">
                AI Spending Forecast &amp; Insights
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F6F3EC] dark:bg-[#0E1116] text-[#15803D] dark:text-[#34D399] border border-[#DDD6C7] dark:border-[#242B36]">
                <span className="money-num">{Math.round((forecast.confidence_score || 0.92) * 100)}%</span> Confidence
              </span>
            </div>
            <p className="text-xs text-[#6B6458] dark:text-[#A0998C]">
              Predictive trajectory from current-month pace &amp; scheduled recurring obligations
            </p>
          </div>
        </div>

        {!isDemoMode && (
          <button
            type="button"
            onClick={() => fetchForecast(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#14191F] dark:text-[#F3F0EA] bg-[#F6F3EC] hover:bg-[#ECE6DA] dark:bg-[#0E1116] dark:hover:bg-[#1E2530] border border-[#DDD6C7] dark:border-[#242B36] transition-colors self-start sm:self-auto disabled:opacity-60 cursor-pointer min-h-[38px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Recalculating...' : 'Refresh'}</span>
          </button>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[#F6F3EC] dark:bg-[#0E1116] rounded-2xl p-4 border border-[#DDD6C7] dark:border-[#242B36]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
              Projected Month-End
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                isOverBaseline
                  ? 'bg-[#D9383A]/15 text-[#D9383A] dark:text-[#FB7185]'
                  : 'bg-[#15803D]/15 text-[#15803D] dark:text-[#34D399]'
              }`}
            >
              {isOverBaseline ? 'Over Baseline' : 'On Track'}
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14191F] dark:text-[#F3F0EA] money-num">
            {formatCurrency(projectedSpend)}
          </p>
          <p className="mt-1 text-xs text-[#6B6458] dark:text-[#A0998C]">
            Logged: <span className="money-num">{formatCurrency(currentSpend)}</span> (<span className="money-num">{daysLeft}d</span> left)
          </p>
        </div>

        <div className="bg-[#F6F3EC] dark:bg-[#0E1116] rounded-2xl p-4 border border-[#DDD6C7] dark:border-[#242B36]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
              Safe Daily Allowance
            </span>
            <Zap className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#15803D] dark:text-[#34D399]">
            <span className="money-num">{formatCurrency(dailyAllowance)}</span>{' '}
            <span className="text-xs font-normal text-[#8C8476]">/ day</span>
          </p>
          <p className="mt-1 text-xs text-[#6B6458] dark:text-[#A0998C]">
            Recommended cap for next <span className="money-num">{daysLeft}</span> days
          </p>
        </div>

        <div className="bg-[#F6F3EC] dark:bg-[#0E1116] rounded-2xl p-4 border border-[#DDD6C7] dark:border-[#242B36]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C]">
              Spike &amp; Anomaly Alerts
            </span>
            {anomaliesCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-[#D96B27]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
            )}
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14191F] dark:text-[#F3F0EA]">
            <span className="money-num">{anomaliesCount}</span> {anomaliesCount === 1 ? 'Anomaly' : 'Anomalies'}
          </p>
          <p className="mt-1 text-xs text-[#6B6458] dark:text-[#A0998C]">
            {anomaliesCount > 0 ? 'Spikes flagged in past 30 days' : 'No abnormal transactions'}
          </p>
        </div>
      </div>

      {/* Verdict Summary */}
      {forecast.summary && (
        <div className="p-3.5 rounded-2xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-xs sm:text-sm text-[#14191F] dark:text-[#F3F0EA] flex items-start gap-2.5">
          <TrendingUp className="w-4 h-4 text-[#D96B27] shrink-0 mt-0.5" />
          <p className="leading-relaxed">{forecast.summary}</p>
        </div>
      )}

      {/* Anomalies */}
      {anomaliesCount > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowAnomalies(!showAnomalies)}
            className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA] py-1 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#D96B27]" />
              Detected Spending Spikes ({anomaliesCount})
            </span>
            {showAnomalies ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAnomalies && (
            <div className="space-y-2 mt-2">
              {forecast.anomalies.map((anom, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-[#F6F3EC]/70 dark:bg-[#0E1116] border border-[#D96B27]/30 text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider shrink-0 mt-0.5 ${
                        anom.severity === 'high'
                          ? 'bg-[#D9383A]/15 text-[#D9383A] dark:text-[#FB7185]'
                          : 'bg-[#D96B27]/15 text-[#D96B27] dark:text-[#FA7F35]'
                      }`}
                    >
                      {anom.severity}
                    </span>
                    <div>
                      <span className="font-semibold text-[#14191F] dark:text-[#F3F0EA]">
                        {anom.title}
                      </span>{' '}
                      <span className="text-[#6B6458] dark:text-[#A0998C]">
                        ({anom.category_name} · {anom.expense_date})
                      </span>
                      <p className="text-[#524C42] dark:text-[#A0998C] mt-0.5">{anom.explanation}</p>
                    </div>
                  </div>
                  <span className="font-bold text-[#D9383A] dark:text-[#FB7185] text-sm money-num whitespace-nowrap self-end sm:self-center">
                    {formatCurrency(anom.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Category Projections & Actionable Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4 border-t border-[#EDE8DD] dark:border-[#242B36]">
        {forecast.category_forecasts?.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C] mb-2.5 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#D96B27]" />
              Category Trajectories
            </h3>
            <div className="space-y-2">
              {forecast.category_forecasts.slice(0, 4).map((cat, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#F6F3EC]/70 dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-semibold text-[#14191F] dark:text-[#F3F0EA] truncate">
                      {cat.category_name}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        cat.risk_level === 'high'
                          ? 'bg-[#D9383A]/15 text-[#D9383A] dark:text-[#FB7185]'
                          : cat.risk_level === 'medium'
                          ? 'bg-[#D96B27]/15 text-[#D96B27] dark:text-[#FA7F35]'
                          : 'bg-[#15803D]/15 text-[#15803D] dark:text-[#34D399]'
                      }`}
                    >
                      {cat.projected_status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-right whitespace-nowrap money-num">
                    <span className="font-bold text-[#14191F] dark:text-[#F3F0EA]">
                      {formatCurrency(cat.predicted_month_end)}
                    </span>
                    {cat.budget_limit && (
                      <span className="text-[#8C8476] ml-1">/ {formatCurrency(cat.budget_limit)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {forecast.proactive_tips?.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C] mb-2.5 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-[#D96B27]" />
              Recommended Actions
            </h3>
            <div className="space-y-2">
              {forecast.proactive_tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F6F3EC]/70 dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-xs text-[#524C42] dark:text-[#DDD5C4]"
                >
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116] font-bold text-[10px] shrink-0 money-num">
                    {idx + 1}
                  </span>
                  <p className="leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIForecastCard;
