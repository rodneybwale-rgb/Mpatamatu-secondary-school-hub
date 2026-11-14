import React, { useState, useRef } from 'react';
import { X, Camera, Upload, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';
import {
  validatePfpFile,
  readImageFileAsDataUrl,
  buildInitialsAvatarDataUrl,
} from '../utils/profileAvatarUtils';

interface ProfilePfpModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onUpdateAvatar: (newAvatarUrl: string) => void;
  onOpenSettings?: () => void;
}

export const ProfilePfpModal: React.FC<ProfilePfpModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateAvatar,
  onOpenSettings,
}) => {
  const [error, setError] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!currentUser) return null;

  const isUsingInitialsSvg = Boolean(
    currentUser.avatar && currentUser.avatar.startsWith('data:image/svg+xml')
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validatePfpFile({ type: file.type, size: file.size });
    if (!validation.valid) {
      setError(validation.error || 'Invalid profile picture file.');
      e.target.value = '';
      return;
    }

    setError('');
    setIsReading(true);
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      onUpdateAvatar(dataUrl);
      setJustUpdated(true);
      setTimeout(() => setJustUpdated(false), 3000);
    } catch {
      setError('Could not load the selected image. Please try another file.');
    } finally {
      setIsReading(false);
      e.target.value = '';
    }
  };

  const handleResetToInitials = () => {
    setError('');
    const initialsAvatar = buildInitialsAvatarDataUrl(currentUser.name, currentUser.role);
    onUpdateAvatar(initialsAvatar);
    setJustUpdated(true);
    setTimeout(() => setJustUpdated(false), 3000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-pfp-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md bg-white dark:bg-emerald-950 rounded-2xl shadow-2xl border border-emerald-200 dark:border-emerald-800 overflow-hidden"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-amber-500 to-red-600" />

            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-100 dark:border-emerald-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <h2
                      id="quick-pfp-modal-title"
                      className="text-base font-extrabold text-emerald-950 dark:text-emerald-50"
                    >
                      Profile Picture (PFP)
                    </h2>
                    <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80">
                      Updates everywhere across your portal
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close profile picture editor"
                  className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col items-center text-center gap-3 py-2">
                <div className="relative">
                  <img
                    src={currentUser.avatar}
                    alt={`${currentUser.name} profile picture`}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 rounded-full object-cover ring-4 ring-emerald-500/40 bg-emerald-50 dark:bg-emerald-900 shadow-md"
                  />
                  <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center ring-2 ring-white dark:ring-emerald-950">
                    <Camera className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-emerald-950 dark:text-emerald-50">
                    {currentUser.name}
                  </h3>
                  <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80">
                    {currentUser.designation ||
                      (currentUser.studentLevel
                        ? `${currentUser.studentLevel} · ${currentUser.section || `Grade ${currentUser.grade}`}`
                        : currentUser.role)}
                  </p>
                </div>

                {justUpdated && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Profile picture updated across all views</span>
                  </div>
                )}
              </div>

              {error && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  aria-label="Choose new profile picture"
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isReading}
                  className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {isReading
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
                    className="px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset to Initials</span>
                  </button>
                )}
              </div>

              <div className="pt-3 border-t border-emerald-100 dark:border-emerald-800 flex items-center justify-between text-xs">
                {onOpenSettings ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSettings();
                    }}
                    className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                  >
                    Open Full Profile Settings
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-100 font-bold hover:bg-emerald-200 dark:hover:bg-emerald-800 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
