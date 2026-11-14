import React, { useState, useRef } from 'react';
import {
  Settings,
  Bell,
  Moon,
  Sun,
  Smartphone,
  HardDrive,
  CheckCircle2,
  Trash2,
  Camera,
  Upload,
  RotateCcw,
  UserPlus,
  AlertCircle
} from 'lucide-react';
import { User } from '../../types';
import {
  validatePfpFile,
  readImageFileAsDataUrl,
  buildInitialsAvatarDataUrl,
} from '../../utils/profileAvatarUtils';

interface SettingsViewProps {
  currentUser: User | null;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  deviceView: 'responsive' | 'ios' | 'android';
  onChangeDeviceView: (mode: 'responsive' | 'ios' | 'android') => void;
  isOfflineMode: boolean;
  onToggleOfflineMode: () => void;
  onUpdateUserAvatar?: (newAvatarUrl: string) => void;
  onOpenCreateAccount?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  isDarkMode,
  onToggleDarkMode,
  deviceView,
  onChangeDeviceView,
  isOfflineMode,
  onToggleOfflineMode,
  onUpdateUserAvatar,
  onOpenCreateAccount,
}) => {
  // Push Notification Customization Toggles
  const [notifyGrades, setNotifyGrades] = useState(true);
  const [notifyAttendance, setNotifyAttendance] = useState(true);
  const [notifyEvents, setNotifyEvents] = useState(true);
  const [notifyChat, setNotifyChat] = useState(true);
  const [notifySound, setNotifySound] = useState(true);

  // Profile picture upload state
  const [pfpError, setPfpError] = useState('');
  const [pfpUpdatedNotice, setPfpUpdatedNotice] = useState(false);
  const [isReadingPfp, setIsReadingPfp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cache cleared indicator
  const [cacheCleared, setCacheCleared] = useState(false);

  const handleClearCache = () => {
    setCacheCleared(true);
    setTimeout(() => setCacheCleared(false), 3000);
  };

  const handleProfilePfpUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpdateUserAvatar) return;

    const validation = validatePfpFile({ type: file.type, size: file.size });
    if (!validation.valid) {
      setPfpError(validation.error || 'Invalid profile picture file.');
      e.target.value = '';
      return;
    }

    setPfpError('');
    setIsReadingPfp(true);
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      onUpdateUserAvatar(dataUrl);
      setPfpUpdatedNotice(true);
      setTimeout(() => setPfpUpdatedNotice(false), 3500);
    } catch {
      setPfpError('Could not load the selected image. Please try another file.');
    } finally {
      setIsReadingPfp(false);
      e.target.value = '';
    }
  };

  const handleResetToInitials = () => {
    if (!currentUser || !onUpdateUserAvatar) return;
    setPfpError('');
    const initialsAvatar = buildInitialsAvatarDataUrl(currentUser.name, currentUser.role);
    onUpdateUserAvatar(initialsAvatar);
    setPfpUpdatedNotice(true);
    setTimeout(() => setPfpUpdatedNotice(false), 3500);
  };

  const isUsingInitialsSvg = Boolean(
    currentUser?.avatar && currentUser.avatar.startsWith('data:image/svg+xml')
  );

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto">
      
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1A14] border border-slate-200/90 dark:border-emerald-900/70 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-emerald-900 text-amber-300">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
              System Settings &amp; Preferences
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Manage your profile picture, push notifications, dark mode, offline cache, and mobile preview
            </p>
          </div>
        </div>
      </div>

      {/* Account Profile & Profile Picture (PFP) Section */}
      <div className="bg-white dark:bg-emerald-950 rounded-2xl border border-emerald-200 dark:border-emerald-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-emerald-100 dark:border-emerald-800">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 dark:text-emerald-50">
              My Account Profile &amp; Profile Picture (PFP)
            </h3>
          </div>
          {pfpUpdatedNotice && (
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Profile picture updated</span>
            </span>
          )}
        </div>

        {currentUser ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={currentUser.avatar}
                alt={`${currentUser.name} profile picture`}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover ring-2 ring-emerald-500/60 bg-emerald-50 dark:bg-emerald-900 flex-shrink-0"
              />
              <div>
                <h4 className="text-sm sm:text-base font-extrabold text-emerald-950 dark:text-emerald-50">
                  {currentUser.name}
                </h4>
                <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  {currentUser.email}
                </p>
                <span className="mt-1 inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300">
                  {currentUser.designation ||
                    (currentUser.studentLevel
                      ? `${currentUser.studentLevel} • ${currentUser.section || `Grade ${currentUser.grade}`}`
                      : currentUser.role)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleProfilePfpUpload}
                aria-label="Upload account profile picture"
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isReadingPfp}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>
                  {isReadingPfp
                    ? 'Uploading...'
                    : isUsingInitialsSvg
                    ? 'Add Profile Picture'
                    : 'Change Profile Picture'}
                </span>
              </button>

              {!isUsingInitialsSvg && (
                <button
                  type="button"
                  onClick={handleResetToInitials}
                  className="px-3 py-2 rounded-xl border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Initials</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Not Signed In
              </h4>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                Create an account and add your profile picture so it displays across the portal.
              </p>
            </div>
            {onOpenCreateAccount && (
              <button
                type="button"
                onClick={onOpenCreateAccount}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Account &amp; Add PFP</span>
              </button>
            )}
          </div>
        )}

        {pfpError && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{pfpError}</span>
          </div>
        )}
      </div>

      {/* Push Notification Customization Section */}
      <div className="bg-white dark:bg-emerald-950 rounded-2xl border border-emerald-200 dark:border-emerald-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-emerald-100 dark:border-emerald-800">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-500" />
            <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 dark:text-emerald-50">
              Push Notification Preferences
            </h3>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Real-time Enabled
          </span>
        </div>

        <div className="divide-y divide-emerald-100 dark:divide-emerald-800/60">
          
          <div className="py-3 flex items-center justify-between">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Grade &amp; Continuous Assessment Alerts
              </h4>
              <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70">
                Instant alert whenever teachers publish a new CA mark or term examination score.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyGrades}
              onChange={(e) => setNotifyGrades(e.target.checked)}
              className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500"
            />
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Morning Attendance &amp; Check-In Alerts
              </h4>
              <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70">
                Notify parent and student immediately when morning roll call is registered (Present / Late).
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyAttendance}
              onChange={(e) => setNotifyAttendance(e.target.checked)}
              className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500"
            />
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                ECZ Examinations &amp; School Event Reminders
              </h4>
              <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70">
                Timetable releases, mock exam announcements, and sports gala notifications.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyEvents}
              onChange={(e) => setNotifyEvents(e.target.checked)}
              className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500"
            />
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Mpatamatu Campus Chat Messages
              </h4>
              <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70">
                Push alerts when new assignments or announcements are shared in Club or PTA channels.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyChat}
              onChange={(e) => setNotifyChat(e.target.checked)}
              className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500"
            />
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Notification Sound Chime &amp; Vibration
              </h4>
              <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70">
                Play pleasant Web Audio chime sound when an alert arrives.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifySound}
              onChange={(e) => setNotifySound(e.target.checked)}
              className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500"
            />
          </div>

        </div>
      </div>

      {/* Display & Device Frame Preview */}
      <div className="bg-white dark:bg-emerald-950 rounded-2xl border border-emerald-200 dark:border-emerald-800 p-5 sm:p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 dark:text-emerald-50 flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-blue-600" />
          <span>Device Simulation &amp; Appearance</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Dark Mode Card */}
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-900/20 flex items-center justify-between">
            <div>
              <div className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Dark Mode Theme
              </div>
              <div className="text-xs text-emerald-700/80 dark:text-emerald-400">
                {isDarkMode ? 'Dark theme active' : 'Light theme active'}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
              <span>Toggle Theme</span>
            </button>
          </div>

          {/* Device Frame View */}
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-900/20 flex items-center justify-between">
            <div>
              <div className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                App Shell Simulation
              </div>
              <div className="text-xs text-emerald-700/80 dark:text-emerald-400 uppercase font-bold text-[10px]">
                Current: {deviceView}
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChangeDeviceView('responsive')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                  deviceView === 'responsive' ? 'bg-emerald-700 text-white' : 'bg-emerald-200 text-emerald-900'
                }`}
              >
                Web
              </button>
              <button
                type="button"
                onClick={() => onChangeDeviceView('ios')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                  deviceView === 'ios' ? 'bg-emerald-700 text-white' : 'bg-emerald-200 text-emerald-900'
                }`}
              >
                iOS
              </button>
              <button
                type="button"
                onClick={() => onChangeDeviceView('android')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                  deviceView === 'android' ? 'bg-emerald-700 text-white' : 'bg-emerald-200 text-emerald-900'
                }`}
              >
                Android
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Offline Storage & Security */}
      <div className="bg-white dark:bg-emerald-950 rounded-2xl border border-emerald-200 dark:border-emerald-800 p-5 sm:p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 dark:text-emerald-50 flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-teal-600" />
          <span>Offline Cache Storage &amp; Security</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-900/20">
            <span className="text-xs font-bold text-emerald-950 dark:text-emerald-100 block">
              Multi-Factor Authentication (MFA)
            </span>
            <p className="text-xs text-emerald-700/80 dark:text-emerald-400 mt-1">
              Status: <span className="text-emerald-600 font-bold">Enabled &bull; SMS 2FA Active</span>
            </p>
            <div className="mt-2 text-[11px] text-emerald-800/80 dark:text-emerald-300/80 font-mono">
              Phone: {currentUser?.phone || '+260973485009'}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-900/20 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-emerald-950 dark:text-emerald-100 block">
                Offline Course Materials Cache
              </span>
              <p className="text-xs text-emerald-700/80 dark:text-emerald-400 mt-1">
                Allocated: <span className="font-bold">24.5 MB</span> (ECZ Papers &amp; Notes cached)
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between">
              {cacheCleared ? (
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Cache Purged!
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleClearCache}
                  className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Offline Cache</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
