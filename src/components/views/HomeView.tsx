import React from 'react';
import {
  Award,
  Users,
  BookOpen,
  CalendarCheck,
  Trophy,
  ArrowRight,
  Mail,
  ChevronRight,
  Compass,
  QrCode,
} from 'lucide-react';
import { ActiveTab } from '../Navigation';
import { OFFICIAL_CONTACT } from '../../data/seedData';
import { User } from '../../types';
import { buildInitialsAvatarDataUrl } from '../../utils/profileAvatarUtils';

interface HomeViewProps {
  onNavigate: (tab: ActiveTab) => void;
  currentUser: User | null;
  customUsers?: User[];
  onOpenAuth: () => void;
}

const DIRECTORY_MODULES: Array<{
  tab: ActiveTab;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    tab: 'portal',
    title: 'Grades & Academic Records',
    description:
      'Continuous assessment (/40) and term examination (/60) results, ECZ Best-6 points, and printable term reports.',
    icon: Award,
  },
  {
    tab: 'ecz',
    title: 'ECZ Results Portal',
    description:
      'Verify official Junior Secondary and Senior School Certificate statements for Examination Centre 0118.',
    icon: QrCode,
  },
  {
    tab: 'library',
    title: 'Digital Library & Offline Hub',
    description:
      'Download ECZ past papers, textbooks, and classroom study guides marked clearly for offline study.',
    icon: BookOpen,
  },
  {
    tab: 'chat',
    title: 'Mpatamatu Campus Chat',
    description:
      'Official JETS, Debate, ICT club channels, Grade PTA forums, and faculty-moderated study threads.',
    icon: Users,
  },
  {
    tab: 'conferences',
    title: 'Parent-Teacher Conferences',
    description:
      'Schedule in-person or online consultations with subject teachers and manage upcoming reminders.',
    icon: CalendarCheck,
  },
  {
    tab: 'gamification',
    title: 'Gamified Hub & Leaderboards',
    description:
      'Earn academic XP for distinctions and coursework milestones to unlock scholar evolution avatars.',
    icon: Trophy,
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  currentUser,
  customUsers = [],
  onOpenAuth,
}) => {
  const resolveLeaderAvatar = (userId: string, fallback: string) => {
    if (currentUser?.id === userId && currentUser.avatar) return currentUser.avatar;
    const saved = customUsers.find((u) => u.id === userId);
    return saved?.avatar || fallback;
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Executive Portal Overview Banner */}
      <section className="rounded-3xl bg-[#062E23] text-white border border-emerald-800/80 overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 xl:grid-cols-12 items-stretch">
          <div className="xl:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                <span>Mpatamatu Secondary School · Luanshya, Copperbelt · Est. 1968</span>
              </p>

              <h1
                className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-[1.15]"
                style={{ textWrap: 'balance' }}
              >
                Academic Workspace &amp; Campus Directory
              </h1>

              <p className="mt-3 text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-2xl">
                Access real-time student assessment records, official ECZ result verification, offline revision packs, and moderated campus discussions.
              </p>

              {/* Signed-In User Identity Strip */}
              <div className="mt-6 p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-700/60 flex flex-wrap items-center justify-between gap-3">
                {currentUser ? (
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={currentUser.avatar}
                      alt={`${currentUser.name} profile picture`}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-amber-400/70 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-xs text-amber-200/90 truncate">
                        {currentUser.designation ||
                          (currentUser.studentLevel
                            ? `${currentUser.studentLevel === 'junior' ? 'Junior Secondary' : 'Senior Secondary'} · ${currentUser.section || `Grade ${currentUser.grade}`}`
                            : currentUser.role)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 w-full">
                    <span className="text-xs text-emerald-100">
                      Sign in or register an account to personalize your profile.
                    </span>
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold whitespace-nowrap"
                    >
                      Create Account
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs sm:text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Open Student Portal &amp; Grades</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('ecz')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Award className="w-4 h-4 text-amber-300" />
                <span>ECZ Results Portal</span>
              </button>
            </div>
          </div>

          <div className="xl:col-span-5 relative min-h-[220px] xl:min-h-full border-t xl:border-t-0 xl:border-l border-emerald-800/70">
            <img
              src="/assets/images/school_campus_hero_1794655026733.jpg"
              alt="Mpatamatu Secondary School main academic quadrangle"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-5">
              <div>
                <div className="text-[11px] font-semibold text-amber-300">Centre Code 0118</div>
                <div className="text-sm font-bold text-white">Knowledge is Power · Strive for Excellence</div>
              </div>
            </div>
          </div>
        </div>

        {/* Institutional KPI Strip */}
        <div className="px-6 sm:px-8 lg:px-10 py-5 bg-emerald-950/60 border-t border-emerald-800/70 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-amber-300 tabular-nums">500+</div>
            <div className="text-xs text-emerald-200/80">Enrolled Students</div>
          </div>
          <div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-amber-300 tabular-nums">93.4%</div>
            <div className="text-xs text-emerald-200/80">Senior ECZ Pass Rate</div>
          </div>
          <div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-amber-300 tabular-nums">1st Place</div>
            <div className="text-xs text-emerald-200/80">Copperbelt JETS Champions</div>
          </div>
          <div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-amber-300 tabular-nums">34</div>
            <div className="text-xs text-emerald-200/80">Specialist Faculty</div>
          </div>
        </div>
      </section>

      {/* Curriculum Pathways */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1A14] border border-slate-200 dark:border-emerald-900/70 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Junior Secondary · Grades 8 &amp; 9
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-950 dark:text-white">
              Foundation &amp; Junior Certificate (JSLE)
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Structured coursework in Integrated Science, Mathematics, English, Social Studies, Business Studies, Computer Studies, and Icibemba in preparation for Grade 9 qualifying examinations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('portal')}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-amber-300 hover:underline self-start"
          >
            <span>Explore Junior Records</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1A14] border border-slate-200 dark:border-emerald-900/70 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              Senior Secondary · Grades 10 – 12
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-950 dark:text-white">
              Specialized Streams &amp; ECZ School Certificate
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Pure Natural Sciences (Physics 5054, Chemistry 5070, Biology 5090), Commercial, and Arts streams featuring automatic Best-6 point tracking and practical laboratory assessment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('portal')}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-amber-300 hover:underline self-start"
          >
            <span>Explore Senior Records</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Portal Modules Directory */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
            Portal Modules &amp; Services
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Select any department below or navigate using the workspace rail
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DIRECTORY_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.tab}
                type="button"
                onClick={() => onNavigate(mod.tab)}
                className="p-5 rounded-2xl bg-white dark:bg-[#0B1A14] border border-slate-200 dark:border-emerald-900/70 hover:border-emerald-700/60 dark:hover:border-amber-400/50 text-left transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-amber-300 flex items-center justify-center mb-3.5 group-hover:bg-emerald-900 group-hover:text-amber-300 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-950 dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-800 dark:text-amber-300">
                  <span>Open module</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* School Leadership & Administration Spotlight */}
      <section className="p-6 rounded-2xl bg-white dark:bg-[#0B1A14] border border-slate-200 dark:border-emerald-900/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-white">
              School Leadership &amp; Technical Administration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Guiding Mpatamatu Secondary School academic standards and digital operations
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-emerald-800 hover:bg-slate-50 dark:hover:bg-emerald-900/50 text-xs font-bold text-emerald-900 dark:text-amber-300 inline-flex items-center gap-1.5 self-start whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Contact ICT Desk</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-emerald-950/60 border border-slate-200/80 dark:border-emerald-900/60 flex items-center gap-3">
            <img
              src={resolveLeaderAvatar('user_headteacher', '/assets/aistudio/1793265206273_1566b81b.jpg')}
              alt="Mrs. Kajimoto R. C. - Headteacher"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover ring-1 ring-slate-300 dark:ring-emerald-700 flex-shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-950 dark:text-white truncate">
                Mrs. Kajimoto R. C.
              </h3>
              <p className="text-xs text-emerald-800 dark:text-amber-300 font-semibold">
                Headteacher / Principal
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Administration &amp; Oversight
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-emerald-950/60 border border-slate-200/80 dark:border-emerald-900/60 flex items-center gap-3">
            <img
              src={resolveLeaderAvatar('user_deputy_head', buildInitialsAvatarDataUrl('Mrs. Libuku R. C.', 'admin'))}
              alt="Mrs. Libuku R. C."
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover ring-1 ring-slate-300 dark:ring-emerald-700 flex-shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-950 dark:text-white truncate">
                Mrs. Libuku R. C.
              </h3>
              <p className="text-xs text-emerald-800 dark:text-amber-300 font-semibold">
                Deputy Headteacher
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Academics &amp; Discipline
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-emerald-950/60 border border-slate-200/80 dark:border-emerald-900/60 flex items-center gap-3">
            <img
              src={resolveLeaderAvatar('user_admin_rodney', '/assets/aistudio/Facebook_creation_AE93975F-52CB-4968-9BE3-83580C365A42_c565d725.jpeg')}
              alt="Rodney Bwale - Systems Admin & ICT"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover ring-1 ring-amber-500/50 flex-shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-950 dark:text-white truncate">
                {OFFICIAL_CONTACT.name}
              </h3>
              <p className="text-xs text-emerald-800 dark:text-amber-300 font-semibold">
                Systems Admin &amp; ICT
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {OFFICIAL_CONTACT.email}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
