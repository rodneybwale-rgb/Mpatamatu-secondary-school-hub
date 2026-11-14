import React, { useState } from 'react';
import {
  School,
  GraduationCap,
  Trophy,
  CalendarDays,
  BookOpen,
  MessageSquare,
  Users,
  CalendarCheck,
  BarChart3,
  Settings,
  Mail,
  QrCode,
  Award,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { motion, LayoutGroup } from 'motion/react';
import { UserRole } from '../types';
import { NavTabId, NAV_SECTION_GROUPS } from '../utils/navigationMotion';

export type ActiveTab = NavTabId;

interface NavigationProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  userRole?: UserRole;
  unreadChatCount?: number;
  layoutGroupId?: string;
  compactMode?: boolean;
}

interface NavItemConfig {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
  restrictedToAdmin?: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  userRole,
  unreadChatCount = 0,
  layoutGroupId = 'primary',
  compactMode = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: NavItemConfig[] = [
    { id: 'home', label: 'School Info', icon: School },
    { id: 'portal', label: 'Grades & Portal', icon: GraduationCap },
    { id: 'attendance', label: 'QR Roll Call', icon: QrCode },
    { id: 'ecz', label: 'ECZ Results Portal', icon: Award },
    { id: 'gamification', label: 'Gamified Hub', icon: Trophy },
    { id: 'library', label: 'Digital Library', icon: BookOpen },
    { id: 'chat', label: 'Mpatamatu Chat', icon: MessageSquare, badgeCount: unreadChatCount },
    { id: 'conferences', label: 'Parent-Teacher', icon: CalendarCheck },
    { id: 'clubs', label: 'Clubs & JETS', icon: Users },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'admin', label: 'Admin Metrics', icon: BarChart3, restrictedToAdmin: true },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'contact', label: 'Contact', icon: Mail },
  ];

  const isItemVisible = (item: NavItemConfig) =>
    !(item.restrictedToAdmin && userRole !== 'admin' && userRole !== 'teacher');

  const activeItem = navItems.find((item) => item.id === activeTab) || navItems[0];
  const ActiveIcon = activeItem.icon;

  const handleSelectTab = (tab: ActiveTab) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  const quickMobileIds: ActiveTab[] = ['home', 'portal', 'ecz', 'chat', 'library'];

  return (
    <nav
      aria-label="Primary portal navigation"
      className={compactMode ? 'w-full relative z-30' : 'w-full lg:w-64 lg:sticky lg:top-[84px] shrink-0 z-30'}
    >
      {/* Desktop Left Workspace Sidebar (hidden in mobile or device simulator frame) */}
      {!compactMode && (
        <div className="hidden lg:block rounded-2xl bg-white dark:bg-[#0B1A14] border border-slate-200/90 dark:border-emerald-900/70 p-3 shadow-xs">
          <LayoutGroup id={`nav-sidebar-${layoutGroupId}`}>
            <div className="space-y-5">
              {NAV_SECTION_GROUPS.map((group) => {
                const visibleItems = group.tabs
                  .map((id) => navItems.find((item) => item.id === id))
                  .filter((item): item is NavItemConfig => Boolean(item && isItemVisible(item)));

                if (visibleItems.length === 0) return null;

                return (
                  <div key={group.id}>
                    <div className="px-3 pb-1.5 text-[11px] font-bold tracking-wide text-slate-400 dark:text-emerald-400/70">
                      {group.label}
                    </div>
                    <div className="space-y-0.5">
                      {visibleItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;

                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectTab(item.id)}
                            whileTap={{ scale: 0.985 }}
                            aria-current={isActive ? 'page' : undefined}
                            className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors text-left ${
                              isActive
                                ? 'text-white'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-emerald-900/40 hover:text-slate-950 dark:hover:text-white'
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId={`activeSidebarIndicator-${layoutGroupId}`}
                                transition={{
                                  type: 'spring',
                                  stiffness: 460,
                                  damping: 34,
                                  mass: 0.8,
                                }}
                                className="absolute inset-0 rounded-xl bg-emerald-900 dark:bg-emerald-800 shadow-xs"
                                aria-hidden="true"
                              />
                            )}

                            <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  isActive
                                    ? 'text-amber-300'
                                    : 'text-slate-500 dark:text-emerald-400'
                                }`}
                              />
                              <span className="truncate">{item.label}</span>
                            </span>

                            {item.badgeCount && item.badgeCount > 0 ? (
                              <span
                                className={`relative z-10 flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-full tabular-nums ${
                                  isActive
                                    ? 'bg-amber-400 text-emerald-950'
                                    : 'bg-emerald-900 dark:bg-emerald-700 text-white'
                                }`}
                              >
                                {item.badgeCount}
                              </span>
                            ) : isActive ? (
                              <ChevronRight className="relative z-10 w-3.5 h-3.5 text-amber-300 shrink-0" />
                            ) : null}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </LayoutGroup>
        </div>
      )}

      {/* Compact Mobile & Device Simulator Navigation Bar */}
      <div className={compactMode ? 'block' : 'lg:hidden'}>
        <div className="rounded-2xl bg-white dark:bg-[#0B1A14] border border-slate-200 dark:border-emerald-900/70 shadow-xs overflow-hidden">
          <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-100 dark:border-emerald-900/60">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0">
                <ActiveIcon className="w-4 h-4" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                {activeItem.label}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle portal menu"
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-emerald-800 bg-slate-50 dark:bg-emerald-900/50 text-xs font-bold text-slate-800 dark:text-emerald-100 inline-flex items-center gap-1.5 shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>{mobileMenuOpen ? 'Close' : 'All Sections'}</span>
            </button>
          </div>

          {/* Quick-access single-line strip for core sections */}
          <div className="relative bg-slate-50/70 dark:bg-emerald-950/50">
            <div className="flex items-center gap-1 px-2 py-1.5 pr-6 overflow-x-auto no-scrollbar">
              {quickMobileIds.map((id) => {
                const item = navItems.find((n) => n.id === id);
                if (!item || !isItemVisible(item)) return null;
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                      isActive
                        ? 'bg-emerald-900 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-emerald-900/50'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-emerald-700 dark:text-emerald-400'}`} />
                    <span>{item.label}</span>
                    {item.badgeCount && item.badgeCount > 0 ? (
                      <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-emerald-950 text-[10px] font-bold tabular-nums">
                        {item.badgeCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-white dark:from-[#0B1A14] to-transparent"
              aria-hidden="true"
            />
          </div>

          {/* Expandable Full Directory Drawer on Mobile / Device Frame */}
          {mobileMenuOpen && (
            <div className="p-3 border-t border-slate-200 dark:border-emerald-900/70 space-y-3 bg-white dark:bg-[#0B1A14]">
              {NAV_SECTION_GROUPS.map((group) => {
                const visibleItems = group.tabs
                  .map((id) => navItems.find((item) => item.id === id))
                  .filter((item): item is NavItemConfig => Boolean(item && isItemVisible(item)));

                if (visibleItems.length === 0) return null;

                return (
                  <div key={group.id}>
                    <div className="px-2 pb-1 text-[11px] font-bold text-slate-400 dark:text-emerald-400/70">
                      {group.label}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {visibleItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectTab(item.id)}
                            className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors text-left ${
                              isActive
                                ? 'bg-emerald-900 text-white'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-emerald-900/40'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-emerald-700 dark:text-emerald-400'}`} />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.badgeCount && item.badgeCount > 0 ? (
                              <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-emerald-950 text-[10px] font-bold tabular-nums">
                                {item.badgeCount}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
