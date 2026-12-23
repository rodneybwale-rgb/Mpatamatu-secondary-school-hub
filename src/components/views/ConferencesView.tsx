import React, { useState } from 'react';
import {
  CalendarCheck,
  Calendar,
  Clock,
  UserCheck,
  Video,
  MapPin,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Send,
  Bell,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { ConferenceSlot, ConferenceBooking, User, StudentRecord } from '../../types';
import { CONFERENCE_SLOTS, INITIAL_BOOKINGS } from '../../data/seedData';

interface ConferencesViewProps {
  currentUser: User | null;
  activeStudent: StudentRecord | null;
  onBookConference: (booking: ConferenceBooking) => void;
  onTriggerReminder: (bookingId: string) => void;
}

export const ConferencesView: React.FC<ConferencesViewProps> = ({
  currentUser,
  activeStudent,
  onBookConference,
  onTriggerReminder,
}) => {
  const [slots, setSlots] = useState<ConferenceSlot[]>(CONFERENCE_SLOTS);
  const [bookings, setBookings] = useState<ConferenceBooking[]>(INITIAL_BOOKINGS);
  const [selectedSlot, setSelectedSlot] = useState<ConferenceSlot | null>(null);

  // Booking Modal Form State
  const [meetingMode, setMeetingMode] = useState<'In-Person (School)' | 'WhatsApp Video Call'>('In-Person (School)');
  const [discussionTopic, setDiscussionTopic] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('all');

  const isParent = currentUser?.role === 'parent';
  const isTeacher = currentUser?.role === 'teacher' || currentUser?.role === 'admin';

  const uniqueTeachers = Array.from(
    new Map(slots.map((s) => [s.teacherId, s.teacherName])).entries()
  );

  const filteredSlots = slots.filter((slot) => {
    if (teacherFilter !== 'all' && slot.teacherId !== teacherFilter) return false;
    return true;
  });

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    const newBooking: ConferenceBooking = {
      id: `book_${Date.now()}`,
      slotId: selectedSlot.id,
      teacherId: selectedSlot.teacherId,
      teacherName: selectedSlot.teacherName,
      parentId: currentUser?.id || 'parent_user',
      parentName: currentUser?.name || 'Parent / Guardian',
      studentId: activeStudent?.id || '',
      studentName: activeStudent?.fullName || currentUser?.name || 'Student',
      studentGrade: activeStudent ? `Grade ${activeStudent.stream}` : 'Not assigned',
      date: selectedSlot.date,
      timeSlot: selectedSlot.timeSlot,
      meetingMode,
      discussionTopic: discussionTopic.trim() || 'Academic performance and Term 3 ECZ examination preparation.',
      status: 'Confirmed',
      reminderSent: true,
    };

    // Mark slot as booked
    setSlots((prev) =>
      prev.map((s) => (s.id === selectedSlot.id ? { ...s, isBooked: true } : s))
    );
    setBookings((prev) => [newBooking, ...prev]);

    onBookConference(newBooking);
    setSelectedSlot(null);
    setDiscussionTopic('');
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Banner */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-100/90 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200 text-xs font-bold mb-2">
            <CalendarCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-300" />
            <span>Official Parent-Teacher Conferences (PTC)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {activeStudent
              ? `Book a Meeting with ${activeStudent.fullName}’s Faculty`
              : 'Parent-Teacher Conference Scheduling'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-white mt-1 max-w-2xl">
            Schedule dedicated 20-minute sessions to discuss continuous assessment marks, ECZ mock readiness, and student discipline. Both in-person and WhatsApp video options available.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser && (
            <div className="glass-panel-subtle flex items-center gap-2 px-2.5 py-1.5 rounded-xl">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover ring-1 ring-sky-500/40"
              />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {currentUser.name}
              </span>
            </div>
          )}
          {activeStudent && (
            <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-200/80 dark:bg-slate-800/65 border border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white">
              <img
                src={activeStudent.avatar}
                alt={activeStudent.fullName}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover ring-1 ring-sky-500/40"
              />
              <span>Student: {activeStudent.fullName} ({activeStudent.stream})</span>
            </div>
          )}
        </div>
      </div>

      {/* Booked Appointments Section */}
      {bookings.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-sky-700 dark:text-sky-300" />
            <span>Upcoming Confirmed Appointments (<span className="tabular-nums">{bookings.length}</span>)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="glass-panel-subtle p-4 rounded-xl space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {booking.teacherName}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white">
                      {booking.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTriggerReminder(booking.id)}
                    title="Send automated push notification reminder"
                    className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 text-xs font-bold hover:bg-amber-200 flex items-center gap-1"
                  >
                    <Bell className="w-3.5 h-3.5 text-amber-600" />
                    <span>Send Reminder</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 dark:text-white font-medium">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-sky-700" />
                    <span>{booking.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-sky-700" />
                    <span>{booking.timeSlot}</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    {booking.meetingMode === 'In-Person (School)' ? (
                      <MapPin className="w-3.5 h-3.5 text-purple-600" />
                    ) : (
                      <Video className="w-3.5 h-3.5 text-blue-600" />
                    )}
                    <span>{booking.meetingMode} &bull; For {booking.studentName} ({booking.studentGrade})</span>
                  </div>
                </div>

                <p className="text-xs text-slate-900 dark:text-white bg-white/70 dark:bg-slate-900/65 p-2.5 rounded-lg border border-slate-300/80 dark:border-white/15">
                  <span className="font-bold">Topic:</span> "{booking.discussionTopic}"
                </p>

                {booking.teacherNotes && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 italic">
                    Faculty note: {booking.teacherNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Time Slots Directory */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-300/60 dark:border-white/10">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
              Available Teacher Consultation Slots
            </h3>
            <p className="text-xs text-slate-700 dark:text-white">
              Click any open slot to reserve an appointment
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white">Filter Teacher:</span>
            <select
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/75 dark:bg-slate-900/65 text-slate-900 dark:text-white font-semibold"
            >
              <option value="all">All Faculty</option>
              {uniqueTeachers.map(([id, name]) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredSlots.length === 0 ? (
          <div className="py-10 text-center text-xs sm:text-sm text-slate-700 dark:text-white">
            No consultation slots published yet.
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSlots.map((slot) => (
            <div
              key={slot.id}
              className={`p-4 rounded-2xl transition-all flex flex-col justify-between ${
                slot.isBooked
                  ? 'glass-panel-subtle opacity-60'
                  : 'glass-panel-subtle glass-card-hover'
              }`}
            >
              <div>
                <div className="flex items-center gap-3">
                  <img
                    src={slot.avatar}
                    alt={slot.teacherName}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-sky-500/40"
                  />
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {slot.teacherName}
                    </h4>
                    <p className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">
                      {slot.subject}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-700 dark:text-white font-medium">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-sky-700" />
                    <span>Date: {slot.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-sky-700" />
                    <span>Time: {slot.timeSlot}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-purple-600" />
                    <span>{slot.location}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-300/80 dark:border-white/15 flex items-center justify-between">
                {slot.isBooked ? (
                  <span className="text-xs font-bold text-slate-600">Reserved</span>
                ) : (
                  <>
                    <span className="text-[11px] font-bold text-sky-700">Available</span>
                    <button
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className="px-3 py-1.5 rounded-xl font-bold text-xs bg-sky-700 hover:bg-sky-800 text-white shadow-sm flex items-center gap-1"
                    >
                      <span>Book Slot</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
          <div className="glass-modal rounded-3xl max-w-md w-full p-5 sm:p-6 overflow-hidden">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Confirm Conference with {selectedSlot.teacherName}</span>
            </h3>

            <div className="mt-3 p-3 rounded-xl bg-purple-50/85 dark:bg-purple-950/45 border border-purple-200/80 dark:border-purple-800/70 text-xs text-purple-900 dark:text-purple-200">
              <div className="font-bold tabular-nums">{selectedSlot.date} &bull; {selectedSlot.timeSlot}</div>
              <div className="text-[11px] opacity-80">{selectedSlot.teacherDesignation}</div>
            </div>

            <form onSubmit={handleConfirmBooking} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Preferred Meeting Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMeetingMode('In-Person (School)')}
                    className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      meetingMode === 'In-Person (School)'
                        ? 'border-sky-600 bg-white/70 dark:bg-white/15 backdrop-blur-md text-slate-900 dark:text-white'
                        : 'border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-purple-600" />
                    <span>In-Person</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMeetingMode('WhatsApp Video Call')}
                    className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      meetingMode === 'WhatsApp Video Call'
                        ? 'border-sky-600 bg-white/70 dark:bg-white/15 backdrop-blur-md text-slate-900 dark:text-white'
                        : 'border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5 text-blue-600" />
                    <span>WhatsApp Video</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-600 dark:text-white mt-1 block">
                  Choose campus in-person meeting or WhatsApp video call.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Main Topic of Discussion <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={discussionTopic}
                  onChange={(e) => setDiscussionTopic(e.target.value)}
                  placeholder="e.g. Inquiring about your child’s laboratory practical marks and ECZ exam syllabus coverage..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Include the subject name, assessment concern, or specific question for the teacher.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSlot(null)}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-white hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Booking &amp; Set Alert</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
