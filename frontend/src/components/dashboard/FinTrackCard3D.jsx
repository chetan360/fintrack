import React, { useState, useRef, useMemo } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Wifi,
  RotateCw,
  ShieldCheck,
  Lock,
  Unlock,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import AnimatedCounter from '../common/AnimatedCounter';

/**
 * Tactile Titanium/Obsidian FinTrack Ledger Card
 * Subtle tilt physics and 180° flip revealing Financial Health Score & card lock state.
 */
export const FinTrackCard3D = ({
  currentMonthSpent = 0,
  budgetStatus = null,
  className = '',
}) => {
  const { user } = useAuthStore();
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCardLocked, setIsCardLocked] = useState(false);
  const cardRef = useRef(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 220, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 220, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['10deg', '-10deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-12deg', '12deg']);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) / rect.width);
    y.set((e.clientY - rect.top - rect.height / 2) / rect.height);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const userName = useMemo(() => {
    if (user?.full_name && user.full_name.trim()) {
      return user.full_name.toUpperCase();
    }
    if (user?.email) {
      return user.email.split('@')[0].toUpperCase();
    }
    return 'VALUED MEMBER';
  }, [user]);

  const healthScore = useMemo(() => {
    if (!budgetStatus) return 780;
    const percent = Number(budgetStatus.percentage_used || 0);
    if (percent <= 50) return 880;
    if (percent <= 75) return 840;
    if (percent <= 90) return 760;
    if (percent <= 100) return 690;
    return 540;
  }, [budgetStatus]);

  const scoreBadge = useMemo(() => {
    if (healthScore >= 800) {
      return {
        text: 'Tier 1 • Excellent',
        color: 'text-[#34D399] bg-[#15803D]/25 border-[#34D399]/30',
      };
    }
    if (healthScore >= 700) {
      return {
        text: 'Tier 2 • Healthy',
        color: 'text-[#34D399] bg-[#15803D]/25 border-[#34D399]/30',
      };
    }
    return {
      text: 'Tier 3 • Caution',
      color: 'text-[#FDAA6E] bg-[#D96B27]/25 border-[#FA7F35]/35',
    };
  }, [healthScore]);

  return (
    <div className={`perspective-1000 ${className}`}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative w-full max-w-[380px] h-[225px] sm:h-[235px] cursor-pointer transition-shadow duration-300 group select-none"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full h-full preserve-3d"
        >
          {/* FRONT FACE */}
          <div className="absolute inset-0 rounded-3xl p-5 sm:p-6 backface-hidden flex flex-col justify-between overflow-hidden border border-[#2A3342] bg-[#14191F] text-[#F3F0EA] cockpit-hero-grain">
            <div className="relative z-10 flex items-center justify-between translate-z-30">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#F3F0EA] text-[#14191F] flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                    <path d="M4 17.5L9.2 12.2L12.8 15.2L20 7.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M15.5 7.5H20V12" stroke="#D96B27" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <span className="text-xs font-bold tracking-widest uppercase text-[#FFFDF9]">
                    FinTrack
                  </span>
                  <span className="ml-1.5 text-[9px] font-bold uppercase tracking-wider text-[#FA7F35]">
                    Platinum
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-[#8C8476] rotate-90" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(true);
                  }}
                  title="Flip card for health score"
                  className="p-1.5 rounded-lg bg-[#242B36] hover:bg-[#353C49] text-[#DDD5C4] transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="relative z-10 flex items-end justify-between my-auto translate-z-40">
              <div className="w-11 h-8 rounded-md bg-[#DDD5C4] p-0.5 border border-[#C8BFAE] flex flex-col justify-between overflow-hidden relative">
                <div className="w-full h-[1px] bg-[#6B6458]/50 my-auto" />
                <div className="absolute inset-x-2 top-0 bottom-0 border-x border-[#6B6458]/40" />
                <div className="w-2.5 h-2.5 rounded-full border border-[#6B6458]/40 m-auto" />
              </div>

              <div className="text-right">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-[#A0998C]">
                  Month Spend
                </span>
                <p className="text-xl sm:text-2xl font-bold text-[#FFFDF9] money-num">
                  <AnimatedCounter value={currentMonthSpent} prefix="₹" />
                </p>
              </div>
            </div>

            <div className="relative z-10 flex items-end justify-between translate-z-30 pt-2 border-t border-[#242B36]">
              <div>
                <span className="text-[9px] font-semibold tracking-wider text-[#8C8476] uppercase block">
                  Cardholder
                </span>
                <span className="text-xs font-bold tracking-wider text-[#F3F0EA] uppercase font-mono truncate max-w-[170px] block">
                  {userName}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[9px] font-mono tracking-widest text-[#8C8476] block">
                  •••• 8752
                </span>
                <span className="text-[10px] font-mono font-semibold text-[#DDD5C4]">
                  EXP 12/29
                </span>
              </div>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="absolute inset-0 rounded-3xl p-5 sm:p-6 backface-hidden rotate-y-180 flex flex-col justify-between overflow-hidden border border-[#2A3342] bg-[#14191F] text-[#F3F0EA] cockpit-hero-grain">
            <div className="absolute top-4 left-0 right-0 h-9 bg-[#0E1116] border-y border-[#242B36] flex items-center px-4">
              <span className="text-[8px] font-mono tracking-widest text-[#8C8476] uppercase">
                FINTRACK SECURE LEDGER TOKEN
              </span>
            </div>

            <div className="mt-10 flex items-center justify-between translate-z-30">
              <div className="h-6 w-36 bg-[#242B36] rounded px-2 flex items-center justify-end text-[10px] font-mono font-bold text-[#F3F0EA]">
                CVV <span className="ml-1 tracking-widest">••• 842</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(false);
                }}
                className="p-1.5 rounded-lg bg-[#242B36] hover:bg-[#353C49] text-[#DDD5C4] transition-colors cursor-pointer"
                title="Flip back to front"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-[#0E1116] rounded-xl p-3 border border-[#242B36] flex items-center justify-between translate-z-30">
              <div>
                <span className="text-[10px] font-semibold text-[#A0998C] uppercase tracking-wider block">
                  Financial Health Score
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-xl font-bold money-num text-[#FFFDF9]">{healthScore}</span>
                  <span className="text-[11px] text-[#8C8476] money-num">/ 900</span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${scoreBadge.color}`}>
                {scoreBadge.text}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs translate-z-30 pt-1">
              <div className="flex items-center gap-1.5 text-[#34D399] text-[11px] font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Zero-Liability Active</span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCardLocked(!isCardLocked);
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  isCardLocked
                    ? 'bg-[#D9383A]/20 text-[#FB7185] border border-[#D9383A]/40'
                    : 'bg-[#15803D]/25 text-[#34D399] border border-[#34D399]/30'
                }`}
              >
                {isCardLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>{isCardLocked ? 'Card Frozen' : 'Card Active'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default FinTrackCard3D;
