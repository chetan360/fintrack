import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, ShieldCheck, CalendarDays } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

/**
 * Editorial Split-Screen Live Forecast Preview for Auth Screens.
 * Illustrative Indian cash-flow telemetry with animated SVG trajectory.
 */
export const AuthCockpitPreview = () => {
  return (
    <aside className="hidden lg:flex relative overflow-hidden flex-col justify-between rounded-[28px] bg-[#14191F] dark:bg-[#151A22] text-[#F3F0EA] border border-[#242B36] p-10 xl:p-14 min-w-0 cockpit-hero-grain">
      {/* Subtle architectural hairline rings */}
      <div
        aria-hidden="true"
        className="absolute -right-24 -top-24 w-96 h-96 rounded-full border border-[#F3F0EA]/10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -right-12 -top-12 w-64 h-64 rounded-full border border-[#D96B27]/25 pointer-events-none"
      />

      {/* Top Tag */}
      <div className="relative flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#F3F0EA] text-[#14191F] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
              <path
                d="M4 17.5L9.2 12.2L12.8 15.2L20 7.5"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15.5 7.5H20V12"
                stroke="#D96B27"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-wide uppercase text-[#A0998C]">
            Calm Financial Cockpit
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#D96B27]/15 text-[#FDAA6E] border border-[#D96B27]/30">
          INR · Live AI
        </span>
      </div>

      {/* Main Editorial Headline + Live Animated Forecast Card */}
      <div className="relative my-auto py-8 max-w-[540px] w-full mx-auto space-y-7">
        <div>
          <h1 className="text-[clamp(2.35rem,3.8vw,3.6rem)] leading-[1.04] font-semibold text-[#FFFDF9] font-editorial">
            See what&apos;s next for your money.
          </h1>
          <p className="mt-3.5 text-sm xl:text-base leading-relaxed text-[#A0998C] max-w-md">
            Spot upcoming rent and EMI cash crunches weeks in advance, know your safe daily spend, and test decisions before money leaves your account.
          </p>
        </div>

        {/* Forecast Surface Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-[#0E1116]/90 border border-[#242B36] p-5 xl:p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A0998C]">
                30-Day Cash-Flow Projection
              </p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-3xl font-bold text-[#FFFDF9] money-num">
                  ₹38,450
                </span>
                <span className="text-xs font-medium text-[#34D399] money-num">
                  +₹85,000 on 1st
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#1E2530] text-[#DDD5C4] border border-[#2A3342]">
              <CalendarDays className="w-3.5 h-3.5 text-[#FA7F35]" />
              Illustrative data
            </span>
          </div>

          {/* Animated SVG Forecast Curve (Past solid, Future dashed, Danger Zone shaded) */}
          <div className="relative pt-1">
            <svg
              viewBox="0 0 420 120"
              className="w-full h-32 overflow-visible"
              role="img"
              aria-label="Illustrative 30-day cash-flow curve showing salary inflow and bill markers"
            >
              <defs>
                <linearGradient id="authDangerZone" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FB7185" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#FB7185" stopOpacity="0.03" />
                </linearGradient>
              </defs>

              {/* Buffer danger zone below y=88 */}
              <rect x="0" y="88" width="420" height="30" rx="4" fill="url(#authDangerZone)" />
              <line
                x1="0"
                y1="88"
                x2="420"
                y2="88"
                stroke="#FA7F35"
                strokeWidth="1"
                strokeDasharray="3 3"
                strokeOpacity="0.7"
              />
              <text x="6" y="83" fill="#FA7F35" fontSize="9" fontFamily="JetBrains Mono, monospace">
                Buffer ₹8,000
              </text>

              {/* Past solid segment */}
              <motion.path
                d="M 8 52 L 58 60 L 112 66 L 152 72"
                fill="none"
                stroke="#34D399"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />

              {/* Future dashed forecast segment */}
              <motion.path
                d="M 152 72 L 198 96 L 236 102 L 268 24 L 320 44 L 368 52 L 412 60"
                fill="none"
                stroke="#FA7F35"
                strokeWidth="2.5"
                strokeDasharray="5 4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, delay: 0.35, ease: 'easeOut' }}
              />

              {/* Today marker */}
              <circle cx="152" cy="72" r="4.5" fill="#FFFDF9" stroke="#34D399" strokeWidth="2.5" />
              {/* Rent dip marker */}
              <circle cx="236" cy="102" r="4.5" fill="#FB7185" stroke="#0E1116" strokeWidth="2" />
              {/* Salary payday marker */}
              <circle cx="268" cy="24" r="5" fill="#34D399" stroke="#0E1116" strokeWidth="2" />
            </svg>

            <div className="flex items-center justify-between text-[11px] text-[#8C8476] money-num mt-1">
              <span>14d ago</span>
              <span className="text-[#F3F0EA] font-semibold">Today</span>
              <span className="text-[#FB7185]">Rent dip</span>
              <span className="text-[#34D399]">1st Payday</span>
              <span>+30d</span>
            </div>
          </div>

          {/* Bottom Insight Row */}
          <div className="pt-3.5 border-t border-[#242B36] grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#15803D]/20 text-[#34D399] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-[#A0998C]">Safe daily spend</p>
                <p className="text-sm font-bold text-[#FFFDF9] money-num">₹1,225/day</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#D96B27]/20 text-[#FA7F35] flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-[#A0998C]">Health Score</p>
                <p className="text-sm font-bold text-[#FFFDF9] money-num">81 / 100</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Footer */}
      <div className="relative flex items-center justify-between text-xs text-[#8C8476] border-t border-[#242B36] pt-4">
        <span className="flex items-center gap-1.5">
          <ArrowDownLeft className="w-3.5 h-3.5 text-[#34D399]" />
          PostgreSQL-backed private ledger
        </span>
        <span>Built for Indian cash flow (₹)</span>
      </div>
    </aside>
  );
};

export default AuthCockpitPreview;
