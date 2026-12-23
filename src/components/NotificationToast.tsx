import React from 'react';
import {
  Bell,
  X,
  GraduationCap,
  Clock,
  Calendar,
  MessageSquare,
  Sparkles,
  Trophy,
  BookOpen
} from 'lucide-react';
import { PushNotification } from '../types';

interface NotificationToastProps {
  notification: PushNotification | null;
  onClose: () => void;
  onActionClick: (link?: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  notification,
  onClose,
  onActionClick,
}) => {
  if (!notification) return null;

  const getIcon = () => {
    switch (notification.type) {
      case 'grade':
        return <GraduationCap className="w-5 h-5 text-amber-500" />;
      case 'attendance':
        return <Clock className="w-5 h-5 text-sky-400" />;
      case 'event':
        return <Calendar className="w-5 h-5 text-blue-500" />;
      case 'gamification':
        return <Trophy className="w-5 h-5 text-amber-400" />;
      case 'library':
        return <BookOpen className="w-5 h-5 text-sky-400" />;
      default:
        return <MessageSquare className="w-5 h-5 text-purple-500" />;
    }
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm animate-in slide-in-from-bottom-4 duration-300">
      <div className="rounded-2xl p-4 glass-emerald-hero text-white border border-amber-300/40 flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-white/12 border border-white/15 flex-shrink-0 mt-0.5">
          {getIcon()}
        </div>

        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onActionClick(notification.linkAction)}>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Portal Alert
            </span>
            <span className="text-[10px] text-slate-200">&middot; {notification.timestamp}</span>
          </div>

          <h4 className="text-xs sm:text-sm font-extrabold text-white mt-1 leading-snug">
            {notification.title}
          </h4>
          <p className="text-xs text-white mt-0.5 leading-normal">
            {notification.body}
          </p>

          <div className="mt-2 text-[11px] font-bold text-amber-300 hover:text-amber-200 underline">
            Tap to view in portal &rarr;
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 flex-shrink-0"
          aria-label="Dismiss alert"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
