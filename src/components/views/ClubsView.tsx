import React, { useState } from 'react';
import {
  Users,
  Award,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  PlusCircle,
  MessageSquare,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  X
} from 'lucide-react';
import { Club, User, StudentRecord } from '../../types';
import { CLUBS } from '../../data/seedData';
import { ActiveTab } from '../Navigation';

interface ClubsViewProps {
  currentUser: User | null;
  activeStudent: StudentRecord | null;
  onNavigate: (tab: ActiveTab) => void;
  onJoinClub: (clubId: string, studentName: string) => void;
}

export const ClubsView: React.FC<ClubsViewProps> = ({
  currentUser,
  activeStudent,
  onNavigate,
  onJoinClub,
}) => {
  const [clubs, setClubs] = useState<Club[]>(CLUBS);
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);

  // Sign up modal state
  const [signingUpClub, setSigningUpClub] = useState<Club | null>(null);
  const [parentConsent, setParentConsent] = useState(true);
  const [statement, setStatement] = useState('');

  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signingUpClub) return;

    setClubs((prev) =>
      prev.map((c) =>
        c.id === signingUpClub.id
          ? { ...c, isEnrolled: true, membersCount: c.membersCount + 1 }
          : c
      )
    );

    onJoinClub(signingUpClub.id, activeStudent?.fullName || currentUser?.name || 'Student');
    setStatement('');
    setSigningUpClub(null);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Banner */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100/90 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Extracurricular Societies &amp; Co-Curricular Directory</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
            Clubs Directory &amp; Sign-Up Portal
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-white mt-1 max-w-2xl">
            Enrich your school life with science innovations, national debate championships, coding, and sports leagues. Joining a club automatically connects you to its Mpatamatu Chat channel!
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-900 hover:bg-slate-950 text-white shadow-xs flex items-center gap-1.5 self-start md:self-auto"
        >
          <MessageSquare className="w-4 h-4 text-amber-300" />
          <span>Go to Clubs Group Chats</span>
        </button>
      </div>

      {/* Clubs Cards Grid */}
      {clubs.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-slate-200/80 dark:bg-slate-800/65 text-slate-700 dark:text-amber-300 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            No clubs registered yet
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-white">
            School clubs and societies will appear here once published by administration.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clubs.map((club) => {
          const isEnrolled = club.isEnrolled || Boolean(activeStudent?.clubs.includes(club.id));
          return (
            <div
              key={club.id}
              className="glass-panel glass-card-hover rounded-3xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                {/* Image Cover */}
                <div className="relative h-44 overflow-hidden bg-slate-900">
                  <img
                    src={club.coverImage}
                    alt={club.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  
                  <span className="absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-400 text-slate-900">
                    {club.category}
                  </span>

                  {isEnrolled && (
                    <span className="absolute top-3 right-3 text-[10px] font-black px-2 py-0.5 rounded-md bg-sky-600 text-white flex items-center gap-1 shadow-sm">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Enrolled</span>
                    </span>
                  )}

                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="font-extrabold text-base text-white">
                      {club.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <p className="text-xs text-slate-700 dark:text-white leading-relaxed">
                    {club.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-700 dark:text-white font-medium">
                    <div className="flex items-center gap-1.5">
                      {club.patronName.includes('Rodney Bwale') ? (
                        <img
                          src="/assets/aistudio/Facebook_creation_AE93975F-52CB-4968-9BE3-83580C365A42_c565d725.jpeg"
                          alt="Mr. Rodney Bwale"
                          referrerPolicy="no-referrer"
                          className="w-4 h-4 rounded-full object-cover ring-1 ring-amber-400"
                        />
                      ) : (
                        <Users className="w-3.5 h-3.5 text-sky-700 dark:text-sky-300" />
                      )}
                      <span>Patron: {club.patronName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-sky-700 dark:text-sky-300" />
                      <span>{club.meetingDay} &bull; {club.meetingTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>{club.venue}</span>
                    </div>
                  </div>

                  {/* Achievements Snippet */}
                  <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200">
                    <span className="font-bold flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      Key Achievement:
                    </span>
                    <p className="mt-0.5">{club.achievements[0]}</p>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="p-5 pt-0 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-700 dark:text-sky-300 font-semibold tabular-nums">
                  {club.membersCount} / {club.maxCapacity} Members
                </span>

                {isEnrolled ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('chat')}
                    className="px-3 py-1.5 rounded-xl font-bold text-xs bg-white/70 dark:bg-white/15 backdrop-blur-md text-slate-700 dark:text-white hover:bg-slate-200 flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Open Club GC</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSigningUpClub(club)}
                    className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-sm flex items-center gap-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Sign Up Now</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Sign-Up Modal */}
      {signingUpClub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
          <div className="glass-modal rounded-3xl max-w-md w-full p-5 sm:p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-300/60 dark:border-white/10">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-amber-500" />
                <span>Join {signingUpClub.name}</span>
              </h3>
              <button
                type="button"
                onClick={() => setSigningUpClub(null)}
                aria-label="Close sign-up modal"
                className="glass-control p-1.5 rounded-xl text-slate-700 dark:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEnrollSubmit} className="mt-4 space-y-3">
              <div className="glass-panel-subtle p-3 rounded-xl text-xs text-slate-900 dark:text-white">
                <div><span className="font-bold">Student:</span> {activeStudent?.fullName || currentUser?.name || 'Student'}</div>
                {activeStudent && (
                  <div><span className="font-bold">Grade &amp; Stream:</span> Grade {activeStudent.stream} ({activeStudent.level})</div>
                )}
                <div><span className="font-bold">Patron:</span> {signingUpClub.patronName}</div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Why do you wish to join this club? <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={statement}
                  onChange={(e) => setStatement(e.target.value)}
                  placeholder="Briefly explain your interest, skills, or goals..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/65 text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Write 1–3 sentences describing how you plan to contribute.
                </span>
              </div>

              <div className="space-y-1 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="consent"
                    checked={parentConsent}
                    onChange={(e) => setParentConsent(e.target.checked)}
                    className="w-4 h-4 rounded text-sky-700 focus:ring-sky-500"
                  />
                  <label htmlFor="consent" className="text-xs text-slate-700 dark:text-white font-medium">
                    Parent / Guardian{activeStudent?.parentName ? ` (${activeStudent.parentName})` : ''} has approved extracurricular participation. <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                </div>
                <p className="text-[10px] text-slate-600 dark:text-white pl-6">
                  Required before enrollment can be confirmed.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSigningUpClub(null)}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-white hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!parentConsent}
                  className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Enrollment &amp; Join GC</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
