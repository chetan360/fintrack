import React from 'react';
import { Sparkles } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

export const AIFloatingTrigger = () => {
  const { openGlobalAIChat, isGlobalAIChatOpen } = useUIStore();

  if (isGlobalAIChatOpen) return null;

  return (
    <div className="fixed bottom-20 right-3.5 sm:bottom-20 sm:right-5 lg:bottom-6 lg:right-6 z-30 group">


      {/* Main Trigger Button */}
      <button
        onClick={openGlobalAIChat}
        type="button"
        aria-label="Open AI Financial Advisor"
        className="relative flex items-center gap-2 sm:gap-2.5 px-3.5 py-2.5 sm:px-4.5 sm:py-3.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold shadow-md transition-colors duration-200 border border-emerald-800 cursor-pointer overflow-hidden"
      >


        <div className="relative flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-emerald-800 flex items-center justify-center shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
        </div>

        <span className="text-xs sm:text-sm tracking-wide font-bold font-['Outfit'] text-white">
          <span className="inline sm:hidden">Ask AI</span>
          <span className="hidden sm:inline">Ask AI Advisor</span>
        </span>

      </button>
    </div>
  );
};

export default AIFloatingTrigger;
