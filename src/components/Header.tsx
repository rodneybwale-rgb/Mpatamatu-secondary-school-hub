import React from 'react';
import {
  Bell,
  Moon,
  Sun,
  Smartphone,
  Monitor,
  Wifi,
  WifiOff,
  School,
} from 'lucide-react';

interface HeaderProps {
  unreadNotifCount: number;
  onOpenNotifications: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  deviceView: 'responsive' | 'ios' | 'android';
  onChangeDeviceView: (mode: 'responsive' | 'ios' | 'android') => void;
  isOfflineMode: boolean;
  onToggleOfflineMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  unreadNotifCount,
  onOpenNotifications,
  isDarkMode,
  onToggleDarkMode,
  deviceView,
  onChangeDeviceView,
  isOfflineMode,
  onToggleOfflineMode,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b glass-bar transition-colors">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Institutional Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 dark:bg-white/15 text-amber-300 shadow-md ring-1 ring-white/20 flex-shrink-0">
            <School className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-sm sm:text-lg tracking-tight text-slate-950 dark:text-white leading-tight whitespace-nowrap truncate">
              <span className="sm:hidden">Mpatamatu Sec.</span>
              <span className="hidden sm:inline">Mpatamatu Secondary School</span>
            </h1>
            <p className="text-[11px] text-slate-600 dark:text-white hidden sm:block font-medium whitespace-nowrap truncate">
              Luanshya, Copperbelt · Centre 050525019 · Portal Workspace
            </p>
          </div>
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Device Frame Preview Segmented Switch */}
          <div className="hidden xl:flex items-center glass-panel-subtle p-1 rounded-xl">
            <button
              type="button"
              onClick={() => onChangeDeviceView('responsive')}
              title="Desktop Web Layout"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all whitespace-nowrap shrink-0 ${
                deviceView === 'responsive'
                  ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-white hover:text-slate-950 dark:hover:text-white'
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
                  ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-white hover:text-slate-950 dark:hover:text-white'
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
                  ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-white hover:text-slate-950 dark:hover:text-white'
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
            title={isOfflineMode ? 'Switch to Online Sync' : 'Switch to Offline Mode (Cached Library Only)'}
            className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
              isOfflineMode
                ? 'bg-amber-100/85 backdrop-blur-md border border-amber-300/80 text-amber-900 dark:bg-amber-950/65 dark:border-amber-500/45 dark:text-amber-200'
                : 'glass-control text-slate-700 dark:text-white'
            }`}
          >
            {isOfflineMode ? (
              <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            ) : (
              <Wifi className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            )}
            <span className="hidden lg:inline text-xs font-semibold whitespace-nowrap">
              {isOfflineMode ? 'Offline Cache' : 'Online Sync'}
            </span>
          </button>

          {/* Notification Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl glass-control text-slate-700 dark:text-white"
            title="Push Notification Center"
            aria-label="Push notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-600 rounded-full ring-2 ring-white dark:ring-slate-900 tabular-nums shadow-sm">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl glass-control text-slate-700 dark:text-white"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </div>
    </header>
  );
};
