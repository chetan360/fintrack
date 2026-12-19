import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Target,
  Tag,
  SlidersHorizontal,
  LogOut,
  X,
  Camera,
  Compass,
  TrendingUp,
  Award,
  PieChart,
  Sun,
  Moon,
  Users,
  Calendar,
  Hourglass,
  Command,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useAuthStore } from '../../store/useAuthStore';
import { ThemeToggle } from '../common/ThemeToggle';
import BrandLogo from '../common/BrandLogo';

export const Sidebar = () => {
  const navigate = useNavigate();
  const {
    isSidebarOpen,
    closeSidebar,
    isSidebarCollapsed,
    toggleSidebarCollapsed,
    openGlobalReceiptScanner,
    openGlobalAIChat,
    openGlobalMonthlyDigest,
    openGlobalAffordability,
    openGlobalAutoBudget,
    openGlobalBudget,
    openGlobalCategory,
    openGlobalSettings,
    openCommandPalette,
    openBillSplitter,
    openSubscriptions,
    openTimeMachine,
    theme,
  } = useUIStore();
  const isDark = theme === 'dark';
  const { user, logout } = useAuthStore();

  const overviewItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Expenses', path: '/expenses', icon: Receipt },
  ];

  const copilotItems = [
    { label: 'AI Advisor', icon: Compass, onClick: openGlobalAIChat, featured: true },
    { label: 'Scan Receipt', icon: Camera, onClick: openGlobalReceiptScanner },
    {
      label: 'AI Forecast',
      icon: TrendingUp,
      onClick: () => {
        navigate('/');
        setTimeout(() => {
          document.getElementById('ai-forecast')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      },
    },
    { label: 'Monthly Digest', icon: Award, onClick: openGlobalMonthlyDigest },
    { label: 'Can I Afford This?', icon: Target, onClick: openGlobalAffordability },
    { label: 'Smart Auto-Budget', icon: PieChart, badge: '50/30/20', onClick: openGlobalAutoBudget },
  ];

  const moneyToolItems = [
    { label: 'Bill & Group Split', icon: Users, onClick: openBillSplitter },
    { label: 'Subscriptions Radar', icon: Calendar, onClick: openSubscriptions },
    { label: 'Wealth Time Machine', icon: Hourglass, onClick: openTimeMachine },
  ];

  const manageItems = [
    { label: 'Budget Goals', icon: Target, onClick: openGlobalBudget },
    { label: 'Categories', icon: Tag, onClick: openGlobalCategory },
    { label: 'App Settings', icon: SlidersHorizontal, onClick: openGlobalSettings },
  ];

  const SectionLabel = ({ title }) => {
    if (isSidebarCollapsed) {
      return <div className="my-2 border-t border-[#EDE8DD] dark:border-[#242B36]" />;
    }
    return (
      <p className="px-3 pt-4 pb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8C8476]">
        {title}
      </p>
    );
  };

  return (
    <>
      {isSidebarOpen && (
        <div
          onClick={closeSidebar}
          aria-label="Close sidebar backdrop"
          className="fixed inset-0 bg-[#0E1116]/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 bg-[#FFFDF9] dark:bg-[#151A22] border-r border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] flex flex-col transition-all duration-200 lg:translate-x-0 ${
          isSidebarCollapsed ? 'lg:w-20 w-64' : 'w-64'
        } ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand Header & Desktop Collapse Toggle */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-[#DDD6C7] dark:border-[#242B36] pt-safe">
          <div className={isSidebarCollapsed ? 'mx-auto lg:mx-auto' : 'pl-1'}>
            <BrandLogo collapsed={isSidebarCollapsed} />
          </div>

          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex p-1.5 rounded-lg text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] transition-colors cursor-pointer"
          >
            {isSidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          <button
            onClick={closeSidebar}
            aria-label="Close sidebar"
            className="p-2 text-[#6B6458] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-white rounded-xl lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Ctrl+K Spotlight Trigger */}
        <div className="px-3 pt-3 pb-1">
          <button
            onClick={() => {
              closeSidebar();
              openCommandPalette();
            }}
            title="Spotlight Navigation (Ctrl+K)"
            className={`w-full flex items-center ${
              isSidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'
            } py-2.5 rounded-xl text-xs font-semibold bg-[#F6F3EC] dark:bg-[#0E1116] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] text-[#14191F] dark:text-[#F3F0EA] border border-[#DDD6C7] dark:border-[#242B36] transition-colors min-h-[42px] cursor-pointer`}
          >
            <div className="flex items-center gap-2.5">
              <Command className="w-4 h-4 text-[#D96B27] shrink-0" />
              {!isSidebarCollapsed && <span>Jump anywhere</span>}
            </div>
            {!isSidebarCollapsed && (
              <span className="px-1.5 py-0.5 rounded bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] font-mono text-[10px] text-[#6B6458] dark:text-[#A0998C]">
                Ctrl K
              </span>
            )}
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
          <SectionLabel title="Overview" />
          {overviewItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => closeSidebar()}
                title={item.name}
                className={({ isActive }) =>
                  `relative flex items-center ${
                    isSidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                  } py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[42px] ${
                    isActive
                      ? 'bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116]'
                      : 'text-[#524C42] dark:text-[#A0998C] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] hover:text-[#14191F] dark:hover:text-[#F3F0EA]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isSidebarCollapsed && <span>{item.name}</span>}
              </NavLink>
            );
          })}

          <SectionLabel title="Copilot" />
          {copilotItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                title={item.label}
                onClick={() => {
                  closeSidebar();
                  item.onClick();
                }}
                className={`w-full flex items-center ${
                  isSidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                } py-2 rounded-xl text-sm font-medium transition-colors min-h-[40px] text-left cursor-pointer ${
                  item.featured
                    ? 'bg-[#D96B27]/12 text-[#D96B27] dark:text-[#FA7F35] hover:bg-[#D96B27]/20 font-semibold'
                    : 'text-[#524C42] dark:text-[#A0998C] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] hover:text-[#14191F] dark:hover:text-[#F3F0EA]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${item.featured ? 'text-[#D96B27] dark:text-[#FA7F35]' : ''}`} />
                  {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!isSidebarCollapsed && item.badge && (
                  <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-[#F6F3EC] dark:bg-[#0E1116] text-[#6B6458] dark:text-[#A0998C] border border-[#DDD6C7] dark:border-[#242B36] money-num">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <SectionLabel title="Money tools" />
          {moneyToolItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                title={item.label}
                onClick={() => {
                  closeSidebar();
                  item.onClick();
                }}
                className={`w-full flex items-center ${
                  isSidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                } py-2 rounded-xl text-sm font-medium text-[#524C42] dark:text-[#A0998C] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] hover:text-[#14191F] dark:hover:text-[#F3F0EA] transition-colors min-h-[40px] text-left cursor-pointer`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}

          <SectionLabel title="Manage" />
          {manageItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                title={item.label}
                onClick={() => {
                  closeSidebar();
                  item.onClick();
                }}
                className={`w-full flex items-center ${
                  isSidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                } py-2 rounded-xl text-sm font-medium text-[#524C42] dark:text-[#A0998C] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] hover:text-[#14191F] dark:hover:text-[#F3F0EA] transition-colors min-h-[40px] text-left cursor-pointer`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-[#DDD6C7] dark:border-[#242B36] pb-safe space-y-2">
          {!isSidebarCollapsed ? (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36]">
              <div className="flex items-center gap-2 text-xs text-[#524C42] dark:text-[#A0998C] font-medium">
                {isDark ? <Moon className="w-4 h-4 text-[#FA7F35]" /> : <Sun className="w-4 h-4 text-[#D96B27]" />}
                <span>Appearance</span>
              </div>
              <ThemeToggle className="!min-h-[30px] !min-w-[30px] !p-1" />
            </div>
          ) : (
            <div className="flex justify-center">
              <ThemeToggle className="!min-h-[36px] !min-w-[36px]" />
            </div>
          )}

          {user && (
            <div
              className={`bg-[#F6F3EC] dark:bg-[#0E1116] rounded-xl p-2.5 flex items-center ${
                isSidebarCollapsed ? 'justify-center' : 'justify-between'
              } border border-[#DDD6C7] dark:border-[#242B36]`}
            >
              {!isSidebarCollapsed && (
                <div className="truncate mr-2">
                  <p className="text-xs font-semibold text-[#14191F] dark:text-[#F3F0EA] truncate">
                    {user.full_name || 'Account'}
                  </p>
                  <p className="text-[10px] text-[#6B6458] dark:text-[#A0998C] truncate">{user.email}</p>
                </div>
              )}
              <button
                onClick={() => {
                  closeSidebar();
                  logout();
                }}
                className="p-1.5 text-[#6B6458] dark:text-[#A0998C] hover:text-[#D9383A] rounded-lg transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center cursor-pointer"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
