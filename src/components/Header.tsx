import React, { useState } from 'react';
import {
  Bell,
  Moon,
  Sun,
  ShieldCheck,
  Smartphone,
  Monitor,
  UserCheck,
  ChevronDown,
  Wifi,
  WifiOff,
  Radio,
  School,
  Lock
} from 'lucide-react';
import { User } from '../types';
import { DEMO_USERS } from '../data/seedData';

interface HeaderProps {
  currentUser: User | null;
  customUsers?: User[];
  onSelectUser: (user: User) => void;
  onOpenAuthModal: () => void;
  onOpenCreateAccount?: () => void;
  onOpenProfileSettings?: () => void;
  onLogout: () => void;
  unreadNotifCount: number;
  onOpenNotifications: () => void;
  onSimulateNotification: (type?: 'grade' | 'attendance' | 'event') => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  deviceView: 'responsive' | 'ios' | 'android';
  onChangeDeviceView: (mode: 'responsive' | 'ios' | 'android') => void;
  isOfflineMode: boolean;
  onToggleOfflineMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  customUsers = [],
  onSelectUser,
  onOpenAuthModal,
  onOpenCreateAccount,
  onOpenProfileSettings,
  onLogout,
  unreadNotifCount,
  onOpenNotifications,
  onSimulateNotification,
  isDarkMode,
  onToggleDarkMode,
  deviceView,
  onChangeDeviceView,
  isOfflineMode,
  onToggleOfflineMode,
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showSimulateMenu, setShowSimulateMenu] = useState(false);

  const availableAccounts: User[] = [
    ...customUsers,
    ...DEMO_USERS.filter((demo) => !customUsers.some((custom) => custom.id === demo.id)),
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors bg-white/95 border-slate-200/90 dark:bg-[#07130E]/95 dark:border-emerald-900/70">
      {/* Subtle Copperbelt heritage accent rule */}
      <div className="h-0.5 w-full bg-gradient-to-r from-emerald-900 via-amber-600 to-emerald-800" />

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Institutional Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-900 text-amber-300 shadow-xs ring-1 ring-amber-400/30 flex-shrink-0">
            <School className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-[13px] sm:text-lg tracking-tight text-slate-950 dark:text-white leading-tight sm:whitespace-nowrap truncate">
              Mpatamatu Secondary School
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-emerald-300/80 hidden sm:block font-medium whitespace-nowrap truncate">
              Luanshya, Copperbelt · Centre 0118 · Portal Workspace
            </p>
          </div>
        </div>

        {/* Utility Controls & Account Menu */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Device Frame Preview Segmented Switch */}
          <div className="hidden xl:flex items-center bg-slate-100 dark:bg-emerald-900/50 p-1 rounded-xl border border-slate-200 dark:border-emerald-800">
            <button
              type="button"
              onClick={() => onChangeDeviceView('responsive')}
              title="Desktop Web Layout"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                deviceView === 'responsive'
                  ? 'bg-white dark:bg-emerald-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-emerald-200 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Web</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDeviceView('ios')}
              title="iOS Mobile Preview"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                deviceView === 'ios'
                  ? 'bg-white dark:bg-emerald-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-emerald-200 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>iOS</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDeviceView('android')}
              title="Android Mobile Preview"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                deviceView === 'android'
                  ? 'bg-white dark:bg-emerald-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-emerald-200 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android</span>
            </button>
          </div>

          {/* Offline Mode Toggle Button */}
          <button
            type="button"
            onClick={onToggleOfflineMode}
            title={isOfflineMode ? 'Switch to Online Sync' : 'Simulate Offline Mode (Cached Library Only)'}
            className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 ${
              isOfflineMode
                ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-200'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200 dark:hover:bg-emerald-900/50'
            }`}
          >
            {isOfflineMode ? (
              <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            ) : (
              <Wifi className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            )}
            <span className="hidden lg:inline text-xs font-semibold whitespace-nowrap">
              {isOfflineMode ? 'Offline Cache' : 'Online Sync'}
            </span>
          </button>

          {/* Real-time Push Alert Simulator */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowSimulateMenu(!showSimulateMenu)}
              title="Test real-time school alerts"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-emerald-950 hover:bg-slate-50 dark:hover:bg-emerald-900/50 text-slate-700 dark:text-emerald-200 transition-colors whitespace-nowrap"
            >
              <Radio className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Test Alert</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {showSimulateMenu && (
              <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#0B1A14] rounded-2xl shadow-xl border border-slate-200 dark:border-emerald-800 p-2 z-50">
                <div className="text-[11px] font-bold text-slate-400 dark:text-emerald-400 px-2.5 py-1">
                  Simulate School Alert
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSimulateNotification('grade');
                    setShowSimulateMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-emerald-900/50 flex items-center justify-between text-slate-800 dark:text-emerald-100"
                >
                  <span>New Grade Posted</span>
                  <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">89%</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSimulateNotification('attendance');
                    setShowSimulateMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-emerald-900/50 flex items-center justify-between text-slate-800 dark:text-emerald-100"
                >
                  <span>Attendance Check-in</span>
                  <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">07:15</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSimulateNotification('event');
                    setShowSimulateMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-emerald-900/50 flex items-center justify-between text-slate-800 dark:text-emerald-100"
                >
                  <span>ECZ Mock Timetable</span>
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">Alert</span>
                </button>
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-emerald-950 text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-emerald-900/50 transition-colors"
            title="Push Notification Center"
            aria-label="Push notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-600 rounded-full ring-2 ring-white dark:ring-[#07130E] tabular-nums">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-emerald-950 text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-emerald-900/50 transition-colors"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* User Account Switcher */}
          <div className="relative">
            {currentUser ? (
              <button
                type="button"
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-emerald-950 hover:bg-slate-50 dark:hover:bg-emerald-900/40 transition-colors text-left"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-1 ring-slate-300 dark:ring-emerald-700"
                />
                <div className="hidden sm:block">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                      {currentUser.name}
                    </span>
                    {currentUser.mfaVerified && (
                      <span title="MFA Verified" className="inline-flex items-center">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-amber-300 block">
                    {currentUser.role === 'admin'
                      ? 'Administrator'
                      : currentUser.role === 'teacher'
                      ? 'Faculty Teacher'
                      : currentUser.role === 'student'
                      ? `${currentUser.studentLevel === 'junior' ? 'Junior' : 'Senior'} · Gr ${currentUser.grade}`
                      : 'Parent / Guardian'}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs bg-emerald-900 hover:bg-emerald-950 text-white shadow-xs transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            )}

            {/* Account Switcher Dropdown */}
            {showUserDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#0B1A14] rounded-2xl shadow-xl border border-slate-200 dark:border-emerald-800 p-2.5 z-50">
                <div className="px-2 py-1.5 border-b border-slate-100 dark:border-emerald-900/80 mb-2">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-emerald-300">
                    Switch Active Profile
                  </div>
                  <div className="text-[11px] text-slate-400 dark:text-emerald-400/80">
                    Students, Teachers, Leadership &amp; Parents
                  </div>
                </div>

                <div className="space-y-1 max-h-72 overflow-y-auto">
                  {availableAccounts.map((usr) => {
                    const isCustom = customUsers.some((c) => c.id === usr.id);
                    return (
                      <button
                        key={usr.id}
                        type="button"
                        onClick={() => {
                          onSelectUser(usr);
                          setShowUserDropdown(false);
                        }}
                        className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors ${
                          currentUser?.id === usr.id
                            ? 'bg-emerald-50 dark:bg-emerald-900/70 font-semibold'
                            : 'hover:bg-slate-50 dark:hover:bg-emerald-900/40'
                        }`}
                      >
                        <img
                          src={usr.avatar}
                          alt={usr.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 dark:ring-emerald-700"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {usr.name}
                            </span>
                            <span className="text-[10px] font-semibold text-emerald-700 dark:text-amber-300 capitalize flex-shrink-0">
                              {isCustom ? `My ${usr.role}` : usr.role}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-emerald-300/80 truncate">
                            {usr.designation || (usr.studentLevel ? `${usr.studentLevel} · ${usr.section}` : 'Parent / Guardian')}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2.5 mt-2 border-t border-slate-100 dark:border-emerald-900/80 flex items-center justify-between gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      if (onOpenCreateAccount) {
                        onOpenCreateAccount();
                      } else {
                        onOpenAuthModal();
                      }
                    }}
                    className="text-emerald-800 dark:text-emerald-300 hover:underline flex items-center gap-1"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>New Account</span>
                  </button>
                  {onOpenProfileSettings && currentUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserDropdown(false);
                        onOpenProfileSettings();
                      }}
                      className="text-amber-700 dark:text-amber-300 hover:underline"
                    >
                      Edit Account &amp; PFP
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      onLogout();
                    }}
                    className="text-red-600 dark:text-red-400 hover:underline"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
