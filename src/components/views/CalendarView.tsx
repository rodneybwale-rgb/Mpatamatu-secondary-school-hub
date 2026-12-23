import React, { useState } from 'react';
import {
  CalendarDays,
  Calendar,
  Clock,
  MapPin,
  Bell,
  CheckCircle2,
  Filter,
  PlusCircle,
  Sparkles,
  Users,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { CalendarEvent, User } from '../../types';
import { CALENDAR_EVENTS } from '../../data/seedData';

interface CalendarViewProps {
  currentUser: User | null;
  onSetReminder: (eventId: string, title: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  currentUser,
  onSetReminder,
}) => {
  const [events, setEvents] = useState<CalendarEvent[]>(CALENDAR_EVENTS);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [audienceFilter, setAudienceFilter] = useState<string>('all');
  const [showAddEventModal, setShowAddEventModal] = useState(false);

  // Add Event Form State
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [date, setDate] = useState('2026-11-15');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [location, setLocation] = useState('Assembly Hall');
  const [category, setCategory] = useState<CalendarEvent['category']>('academic');
  const [targetAudience, setTargetAudience] = useState<CalendarEvent['targetAudience']>('All');

  const canAddEvents =
    currentUser?.role === 'admin' ||
    currentUser?.email === 'rodneybwale@gmail.com' ||
    currentUser?.name === 'Rodney Bwale';

  const filteredEvents = events.filter((evt) => {
    if (categoryFilter !== 'all' && evt.category !== categoryFilter) return false;
    if (audienceFilter !== 'all' && evt.targetAudience !== audienceFilter && evt.targetAudience !== 'All') return false;
    return true;
  });

  const handleToggleReminder = (id: string, eventTitle: string) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, reminderSet: !e.reminderSet } : e))
    );
    onSetReminder(id, eventTitle);
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEvt: CalendarEvent = {
      id: `evt_${Date.now()}`,
      title: title.trim() || 'New School Event',
      description: desc.trim() || 'Official school calendar activity.',
      category,
      date,
      startTime,
      endTime,
      location: location.trim() || 'School Grounds',
      targetAudience,
      reminderSet: true,
    };

    setEvents([...events, newEvt]);
    setShowAddEventModal(false);
    setTitle('');
    setDesc('');
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Banner */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100/90 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 text-xs font-bold mb-2">
            <CalendarDays className="w-3.5 h-3.5 text-blue-600 dark:text-blue-300" />
            <span>Academic Term 3 &amp; ECZ Examination Timetable</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Interactive School Calendar &amp; Alerts
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-white mt-1 max-w-2xl">
            Never miss an ECZ examination practical, PTA meeting, JETS innovation expo, or sports showdown. Set automated push reminders with a single tap.
          </p>
        </div>

        {canAddEvents ? (
          <button
            type="button"
            onClick={() => setShowAddEventModal(true)}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-sky-700 hover:bg-sky-800 text-white shadow-md flex items-center gap-2 self-start md:self-auto transition-all"
          >
            <PlusCircle className="w-4 h-4 text-amber-300" />
            <span>Add School Event</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200/80 dark:bg-slate-800/65 border border-slate-300/80 dark:border-white/15 text-[11px] font-bold text-slate-700 dark:text-white">
            <span>Official Schedule (Admin Locked)</span>
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-900 dark:text-white">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/75 dark:bg-slate-900/65 text-slate-900 dark:text-white font-semibold"
          >
            <option value="all">All Categories</option>
            <option value="exam">ECZ Examinations</option>
            <option value="academic">Academic / Reports</option>
            <option value="pta">PTA Meetings</option>
            <option value="sports">Sports &amp; Athletics</option>
            <option value="club">Club Science Fairs</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-900 dark:text-white">Target Audience:</span>
          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/75 dark:bg-slate-900/65 text-slate-900 dark:text-white font-semibold"
          >
            <option value="all">All Audiences</option>
            <option value="Junior">Junior Students (8-9)</option>
            <option value="Senior">Senior Students (10-12)</option>
            <option value="Parents">Parents &amp; Guardians</option>
            <option value="Teachers">Faculty &amp; Staff</option>
          </select>
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-3.5">
        {filteredEvents.length === 0 ? (
          <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-200/80 dark:bg-slate-800/65 text-slate-700 dark:text-amber-300 flex items-center justify-center mx-auto">
              <CalendarDays className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              No scheduled events yet.
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-white">
              Academic dates, exams, and school activities will appear here once published.
            </p>
          </div>
        ) : (
        filteredEvents.map((event) => (
          <div
            key={event.id}
            className="glass-panel glass-card-hover p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              {/* Date Block */}
              <div className="w-16 h-16 rounded-2xl bg-slate-800/95 text-white flex flex-col items-center justify-center font-black flex-shrink-0 shadow-sm ring-1 ring-amber-400/80 tabular-nums">
                <span className="text-[10px] uppercase font-bold text-amber-300">
                  {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                </span>
                <span className="text-xl leading-none">
                  {new Date(event.date).getDate()}
                </span>
                <span className="text-[9px] text-slate-100">2026</span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                    event.category === 'exam'
                      ? 'bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-200'
                      : event.category === 'pta'
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-200'
                      : event.category === 'sports'
                      ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200'
                      : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800/65 dark:text-white'
                  }`}>
                    {event.category.toUpperCase()}
                  </span>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-700 dark:text-white">
                    Audience: {event.targetAudience}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                  {event.title}
                </h3>
                <p className="text-xs text-slate-700 dark:text-white mt-1">
                  {event.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-sky-300 mt-2 font-medium">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{event.startTime} - {event.endTime}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-purple-600" />
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Reminder Alert Toggle */}
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleToggleReminder(event.id, event.title)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  event.reminderSet
                    ? 'bg-amber-500 text-slate-900 shadow-md font-extrabold'
                    : 'border border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                <Bell className={`w-4 h-4 ${event.reminderSet ? 'fill-amber-400' : ''}`} />
                <span>{event.reminderSet ? 'Reminder Set' : 'Set Push Reminder'}</span>
              </button>
            </div>
          </div>
        ))
        )}
      </div>

      {/* Add Event Modal */}
      {showAddEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
          <div className="glass-modal rounded-3xl max-w-md w-full p-5 sm:p-6 overflow-y-auto max-h-[92vh]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-300/60 dark:border-white/10">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Publish New Calendar Event</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddEventModal(false)}
                aria-label="Close calendar event modal"
                className="glass-control p-1.5 rounded-xl text-slate-700 dark:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddEventSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Event Title <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Grade 12 ECZ Science Practical Mock"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Enter a clear event name for the school timetable.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Date <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                    Format: YYYY-MM-DD.
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Category <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white font-medium"
                  >
                    <option value="academic">Academic</option>
                    <option value="exam">ECZ Examination</option>
                    <option value="pta">PTA Meeting</option>
                    <option value="sports">Sports</option>
                    <option value="club">Club Event</option>
                  </select>
                  <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                    Choose the event calendar tag.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                    Format: HH:MM (24-hour CAT).
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                    Format: HH:MM (24-hour CAT).
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Location &amp; Venue <span className="font-semibold text-slate-700 dark:text-sky-300">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Science Laboratory 2 or Kafubu Stadium"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Specify room, hall, lab, or sports ground.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Description <span className="font-semibold text-slate-700 dark:text-sky-300">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Event instructions, target attendees, and requirements..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Include required items, dress code, or grade levels attending.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddEventModal(false)}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-white hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Publish to Calendar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
