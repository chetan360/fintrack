import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, BarChart3, LineChart as LineChartIcon } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useNavigate } from 'react-router-dom';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const formatted =
      '₹' +
      Number(data.amount || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    return (
      <div className="bg-[#14191F] text-[#F3F0EA] px-3.5 py-2 rounded-xl border border-[#242B36] text-xs space-y-0.5">
        <p className="text-[#A0998C] font-medium">{data.label}</p>
        <p className="text-[#FA7F35] text-sm font-bold money-num">{formatted}</p>
      </div>
    );
  }
  return null;
};

export const SpendingTrendChart = ({
  data = [],
  granularity = 'daily',
  onGranularityChange,
  isLoading = false,
}) => {
  const [chartType, setChartType] = useState('bar');
  const navigate = useNavigate();

  const chartData = (data || []).map((item) => ({
    ...item,
    amount: Number(item.amount || 0),
  }));

  const totalPeriodSpend = chartData.reduce((acc, curr) => acc + curr.amount, 0);

  const formatYAxis = (val) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
    return `₹${val}`;
  };

  return (
    <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-3xl p-5 sm:p-6 border border-[#DDD6C7] dark:border-[#242B36] flex flex-col justify-between overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <TrendingUp className="w-4 h-4 text-[#D96B27] shrink-0" />
          <div>
            <h3 className="text-base font-bold text-[#14191F] dark:text-[#F3F0EA]">
              Spending Trends
            </h3>
            <p className="text-xs text-[#6B6458] dark:text-[#A0998C] font-medium">
              Outflow cadence over time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] p-1 rounded-xl">
            {['daily', 'weekly', 'monthly'].map((gran) => (
              <button
                key={gran}
                onClick={() => onGranularityChange && onGranularityChange(gran)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all min-h-[32px] ${
                  granularity === gran
                    ? 'bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116]'
                    : 'text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA]'
                }`}
              >
                {gran}
              </button>
            ))}
          </div>

          <div className="flex bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] p-1 rounded-xl">
            <button
              onClick={() => setChartType('bar')}
              title="Bar Chart"
              className={`p-1.5 rounded-lg transition-all min-h-[32px] min-w-[32px] flex items-center justify-center ${
                chartType === 'bar'
                  ? 'bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116]'
                  : 'text-[#8C8476] hover:text-[#14191F] dark:hover:text-[#F3F0EA]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setChartType('area')}
              title="Area Chart"
              className={`p-1.5 rounded-lg transition-all min-h-[32px] min-w-[32px] flex items-center justify-center ${
                chartType === 'area'
                  ? 'bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116]'
                  : 'text-[#8C8476] hover:text-[#14191F] dark:hover:text-[#F3F0EA]'
              }`}
            >
              <LineChartIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="h-56 sm:h-64 flex items-center justify-center animate-pulse">
          <div className="w-full h-44 bg-[#EDE8DD] dark:bg-[#1E2530] rounded-xl" />
        </div>
      ) : !chartData || chartData.length === 0 || totalPeriodSpend === 0 ? (
        <EmptyState
          title="No spending data in this period"
          description="Expenses logged during this window will populate your interactive chart."
          actionLabel="Add Expense"
          onAction={() => navigate('/expenses')}
        />
      ) : (
        <div className="h-60 sm:h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'bar' ? (
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#8C8476" strokeOpacity={0.2} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#8C8476' }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatYAxis}
                  tick={{ fontSize: 11, fill: '#8C8476' }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(217, 107, 39, 0.08)' }} />
                <Bar
                  dataKey="amount"
                  fill="#D96B27"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            ) : (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="cockpitTrendArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D96B27" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#D96B27" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#8C8476" strokeOpacity={0.2} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#8C8476' }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatYAxis}
                  tick={{ fontSize: 11, fill: '#8C8476' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#D96B27"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#cockpitTrendArea)"
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default SpendingTrendChart;
