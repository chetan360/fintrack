import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Download,
  LogOut,
  KeyRound,
  Globe,
  ChevronDown,
  Sun,
  Moon,
  Search,
  FlaskConical,
} from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useAuthStore } from '../../store/useAuthStore';
import { ThemeToggle } from '../common/ThemeToggle';
import BrandLogo from '../common/BrandLogo';
import ChangePasswordModal from '../auth/ChangePasswordModal';
import ActiveSessionsModal from '../auth/ActiveSessionsModal';

export const Navbar = () => {
  const {
    toggleSidebar,
    isInstallable,
    triggerPWAInstall,
    openCommandPalette,
    theme,
    toggleTheme,
    isDemoMode,
    toggleDemoMode,
  } = useUIStore();
  const { user, logout } = useAuthStore();
  const isDark = theme === 'dark';

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isSessionsModalOpen, setIsSessionsModalOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = () => {
    if (user?.full_name) {
      const parts = user.full_name.trim().split(' ');
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      }
      return parts[0].substring(0, 2).toUpperCase();
    }
    if (user?.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return 'FT';
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-8 bg-[#FFFDF9]/90 dark:bg-[#151A22]/90 backdrop-blur-md border-b border-[#DDD6C7] dark:border-[#242B36] pt-safe transition-colors">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="p-2 -ml-1 text-[#524C42] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-white hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] rounded-xl lg:hidden focus:outline-none min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="lg:hidden">
            <BrandLogo size="sm" />
          </div>

          <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6458] dark:text-[#A0998C] hidden lg:inline-block">
            AI Financial Health &amp; Cash-Flow Copilot
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Demo Data Badge */}
          {isDemoMode && (
            <button
              type="button"
              onClick={toggleDemoMode}
              title="Click to disable Demo data"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#D96B27]/15 border border-[#D96B27]/35 text-[#D96B27] dark:text-[#FA7F35] text-xs font-semibold cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Demo data</span>
            </button>
          )}

          {/* Primary Spotlight Search (Ctrl+K) */}
          <button
            type="button"
            onClick={openCommandPalette}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] border border-[#DDD6C7] dark:border-[#242B36] text-[#524C42] dark:text-[#A0998C] text-xs font-medium transition-colors cursor-pointer min-h-[40px]"
            title="Open Command Palette (Ctrl+K / Cmd+K)"
          >
            <Search className="w-3.5 h-3.5 text-[#D96B27]" />
            <span className="hidden md:inline">Quick jump</span>
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] font-mono text-[10px] text-[#6B6458] dark:text-[#A0998C] font-semibold">
              Ctrl K
            </span>
          </button>

          <ThemeToggle />

          {isInstallable && (
            <button
              onClick={triggerPWAInstall}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D96B27] hover:bg-[#C25818] text-white text-xs font-semibold min-h-[40px]"
              title="Install FinTrack to Home Screen"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Install</span>
            </button>
          )}

          {/* Currency Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] text-xs font-semibold money-num">
            <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] dark:bg-[#34D399]" />
            <span>₹ INR</span>
          </div>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] border border-[#DDD6C7] dark:border-[#242B36] transition-colors focus:outline-none min-h-[40px] cursor-pointer"
              aria-label="User profile menu"
            >
              <div className="w-7 h-7 rounded-lg bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116] font-bold text-xs flex items-center justify-center">
                {getInitials()}
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-bold text-[#14191F] dark:text-[#F3F0EA] leading-tight truncate max-w-[120px]">
                  {user?.full_name || 'Account'}
                </p>
                <p className="text-[10px] text-[#6B6458] dark:text-[#A0998C] truncate max-w-[120px]">
                  {user?.email}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#8C8476] hidden sm:block" />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-[#FFFDF9] dark:bg-[#151A22] rounded-2xl border border-[#DDD6C7] dark:border-[#242B36] py-2 z-50 shadow-lg animate-fade-in">
                <div className="px-4 py-2.5 border-b border-[#EDE8DD] dark:border-[#242B36]">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <p className="text-xs font-bold text-[#14191F] dark:text-[#F3F0EA] truncate">
                      {user?.full_name || 'FinTrack User'}
                    </p>
                    {user?.is_verified ? (
                      <span className="text-[10px] font-semibold text-[#15803D] dark:text-[#34D399] bg-[#15803D]/10 px-1.5 py-0.5 rounded border border-[#15803D]/25">
                        Verified
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-[#D96B27] bg-[#D96B27]/10 px-1.5 py-0.5 rounded border border-[#D96B27]/25">
                        Unverified
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B6458] dark:text-[#A0998C] truncate">{user?.email}</p>
                </div>

                <div className="py-1">
                  {/* Client-side Demo Data Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      toggleDemoMode();
                      setIsDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-[#14191F] dark:text-[#F3F0EA] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <FlaskConical className="w-4 h-4 text-[#D96B27]" />
                      <span>Demo data</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isDemoMode
                          ? 'bg-[#D96B27] text-white'
                          : 'bg-[#F6F3EC] dark:bg-[#0E1116] text-[#8C8476] border border-[#DDD6C7] dark:border-[#242B36]'
                      }`}
                    >
                      {isDemoMode ? 'On' : 'Off'}
                    </span>
                  </button>

                  <button
                    onClick={() => toggleTheme()}
                    className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-[#524C42] dark:text-[#DDD5C4] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      {isDark ? <Sun className="w-4 h-4 text-[#FA7F35]" /> : <Moon className="w-4 h-4 text-[#6B6458]" />}
                      <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-[#8C8476]">
                      {isDark ? 'Dark' : 'Light'}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      setIsPasswordModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#524C42] dark:text-[#DDD5C4] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] transition-colors text-left cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 text-[#8C8476]" />
                    <span>Change Password</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      setIsSessionsModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#524C42] dark:text-[#DDD5C4] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] transition-colors text-left cursor-pointer"
                  >
                    <Globe className="w-4 h-4 text-[#8C8476]" />
                    <span>Active Sessions</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-[#EDE8DD] dark:border-[#242B36]">
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#D9383A] hover:bg-[#D9383A]/10 transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
      <ActiveSessionsModal
        isOpen={isSessionsModalOpen}
        onClose={() => setIsSessionsModalOpen(false)}
      />
    </>
  );
};

export default Navbar;
