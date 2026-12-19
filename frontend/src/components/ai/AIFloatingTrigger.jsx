import React from 'react';
import { Compass } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

export const AIFloatingTrigger = () => {
  const { openGlobalAIChat, isGlobalAIChatOpen } = useUIStore();

  if (isGlobalAIChatOpen) return null;

  return (
    <div className="fixed bottom-20 right-3.5 sm:bottom-20 sm:right-5 lg:bottom-6 lg:right-6 z-30">
      <button
        onClick={openGlobalAIChat}
        type="button"
        aria-label="Open AI Financial Copilot"
        className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#14191F] hover:bg-[#1E2530] dark:bg-[#F3F0EA] dark:hover:bg-[#FFFDF9] text-[#FFFDF9] dark:text-[#0E1116] font-semibold border border-[#242B36] dark:border-[#DDD6C7] transition-all cursor-pointer min-h-[44px]"
      >
        <span className="w-6 h-6 rounded-full bg-[#D96B27] text-white flex items-center justify-center shrink-0">
          <Compass className="w-3.5 h-3.5" />
        </span>
        <span className="text-xs sm:text-sm font-semibold tracking-tight">
          <span className="inline sm:hidden">Copilot</span>
          <span className="hidden sm:inline">Ask Copilot</span>
        </span>
      </button>
    </div>
  );
};

export default AIFloatingTrigger;
