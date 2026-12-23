import React, { useState } from 'react';
import {
  Trophy,
  Award,
  Zap,
  Flame,
  CheckCircle2,
  ListTodo,
  TrendingUp,
  Star,
  Users,
  Sparkles,
  BookOpen,
  GraduationCap,
  Lock,
  Palette
} from 'lucide-react';
import { StudentRecord, AssignmentTask, Badge } from '../../types';
import { calculateGamificationLevel, buildSubjectLeaderboard } from '../../utils/gradeCalculations';
import { INITIAL_ASSIGNMENTS } from '../../data/seedData';
import { AVATAR_TIERS, isTierUnlocked, getAvatarTierForLevel } from '../../utils/avatarSystem';
import { buildInitialsAvatarDataUrl } from '../../utils/profileAvatarUtils';

interface GamifiedLearningViewProps {
  students: StudentRecord[];
  activeStudent: StudentRecord | null;
  onCompleteAssignment: (studentId: string, assignmentId: string, xpReward: number) => void;
  onOpenAvatarCustomizer?: () => void;
}

export const GamifiedLearningView: React.FC<GamifiedLearningViewProps> = ({
  students,
  activeStudent,
  onCompleteAssignment,
  onOpenAvatarCustomizer,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [assignments, setAssignments] = useState<AssignmentTask[]>(INITIAL_ASSIGNMENTS);

  const profile = activeStudent?.gamification || {
    totalXp: 0,
    level: 1,
    title: 'Scholar Apprentice',
    streakDays: 0,
    assignmentsCompleted: 0,
    badges: [],
  };

  const levelInfo = calculateGamificationLevel(profile.totalXp);
  const leaderboard = buildSubjectLeaderboard(students, selectedSubject, 10);
  const currentTier = getAvatarTierForLevel(levelInfo.level);

  const handleTaskCheck = (taskId: string, xpReward: number) => {
    if (!activeStudent) return;
    setAssignments((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t))
    );
    onCompleteAssignment(activeStudent.id, taskId, xpReward);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Gamification Level Banner with AI Student Avatar Evolution */}
      <div className="p-6 sm:p-8 rounded-3xl glass-emerald-hero text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-10 -mt-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            
            {/* Student Avatar with Aura Glow */}
            <div
              className={`relative flex-shrink-0 ${activeStudent && onOpenAvatarCustomizer ? 'cursor-pointer group' : ''}`}
              onClick={activeStudent ? onOpenAvatarCustomizer : undefined}
              title={activeStudent ? 'Click to customize AI Avatar & view level evolution' : undefined}
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden ring-4 ring-amber-300 shadow-md group-hover:scale-105 transition-transform bg-slate-950">
                <img
                  src={activeStudent?.avatar || currentTier.imagePath}
                  alt={activeStudent?.fullName || currentTier.tierName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="absolute -bottom-2 -right-2 bg-slate-950 text-amber-300 text-xs font-black px-2 py-0.5 rounded-full ring-2 ring-amber-400">
                Lv. {levelInfo.level}
              </div>

              {activeStudent && onOpenAvatarCustomizer && (
                <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-md text-amber-100">
                  {currentTier.tierName}
                </span>
                <span className="text-xs font-bold text-amber-200 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-red-300 animate-pulse" />
                  {profile.streakDays} Day Study Streak
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black mt-1">
                {activeStudent?.fullName || 'No Student Profile Selected'}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <p className="text-xs sm:text-sm text-amber-100/90 font-medium">
                  Earn XP from homework, ECZ distinctions, and academic achievements.
                </p>
                {onOpenAvatarCustomizer && (
                  <button
                    type="button"
                    onClick={onOpenAvatarCustomizer}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-all shadow-sm ring-1 ring-white/30"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>AI Avatar Studio &amp; Evolution</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="w-full md:w-72 bg-slate-950/40 backdrop-blur-md p-4 rounded-2xl border border-white/20">
            <div className="flex items-center justify-between text-xs font-black mb-1.5">
              <span>{profile.totalXp} XP</span>
              <span className="text-amber-200">{levelInfo.nextLevelXp} XP (Next Level)</span>
            </div>
            <div className="w-full h-3 rounded-full bg-black/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-300 to-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <div className="text-[10px] text-amber-100 text-right mt-1 font-semibold">
              {100 - levelInfo.progressPercent}% XP to Level {levelInfo.level + 1} &bull; Next Evolution at Lv {Math.floor(levelInfo.level / 2) * 2 + 3}
            </div>
          </div>
        </div>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Assignments Task & Badges */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Assignments & Homework Tasks */}
          <div className="glass-panel rounded-3xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-300/80 dark:border-white/15">
              <div className="flex items-center gap-2">
                <ListTodo className="w-5 h-5 text-sky-700 dark:text-sky-300" />
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  Weekly Homework &amp; Revision Tasks
                </h3>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
                +{assignments.filter((a) => !a.completed).reduce((s, a) => s + a.xpReward, 0)} XP Available
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-white/10 mt-2">
              {assignments.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-700 dark:text-sky-300">
                  No assignments posted yet.
                </div>
              ) : (
                assignments.map((task) => (
                  <div
                    key={task.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        disabled={task.completed || !activeStudent}
                        onClick={() => handleTaskCheck(task.id, task.xpReward)}
                        className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                          task.completed
                            ? 'bg-sky-600 border-sky-600 text-white'
                            : 'border-slate-300/80 dark:border-white/15 hover:border-sky-600 dark:hover:border-sky-600 disabled:opacity-40'
                        }`}
                      >
                        {task.completed && <CheckCircle2 className="w-4 h-4" />}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {task.title}
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-white">
                            {task.subject}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-white mt-0.5">
                          {task.description}
                        </p>
                        <div className="flex items-center gap-3 text-[11px] text-sky-700 dark:text-sky-300 mt-1 font-medium">
                          <span>Due: {task.dueDate}</span>
                          <span>&bull;</span>
                          <span className="font-bold text-amber-600 dark:text-amber-400">+{task.xpReward} XP</span>
                        </div>
                      </div>
                    </div>

                    {!task.completed ? (
                      <button
                        type="button"
                        disabled={!activeStudent}
                        onClick={() => handleTaskCheck(task.id, task.xpReward)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-slate-900 flex-shrink-0 shadow-sm transition-all flex items-center gap-1 self-start sm:self-auto"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Submit &amp; Claim XP</span>
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1 self-start sm:self-auto">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Completed</span>
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Academic Milestone Badges Showcase */}
          <div className="glass-panel rounded-3xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-300/80 dark:border-white/15">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  Academic Milestones &amp; Unlocked Badges
                </h3>
              </div>
              <span className="text-xs font-bold text-slate-700 dark:text-white">
                {profile.badges.length} Unlocked
              </span>
            </div>

            {profile.badges.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-700 dark:text-sky-300">
                No badges unlocked yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                {profile.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="p-3.5 rounded-xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/40 dark:bg-amber-950/20 flex items-start gap-3 shadow-sm hover:scale-[1.02] transition-transform"
                  >
                    <div className="text-2xl p-2 rounded-xl bg-white/65 dark:bg-slate-900/55 backdrop-blur-md shadow-sm flex-shrink-0">
                      {badge.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {badge.title}
                      </h4>
                      <p className="text-[11px] text-slate-700 dark:text-white mt-0.5 leading-snug">
                        {badge.description}
                      </p>
                      <span className="inline-block mt-1.5 text-[10px] font-black text-amber-700 dark:text-amber-400">
                        +{badge.xpValue} XP Awarded
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Avatar Level Evolution Showcase Card */}
          <div className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-300/80 dark:border-white/15">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-900 shadow-xs">
                  <Sparkles className="w-4 h-4 text-slate-900" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                    AI Student Avatar Evolution Path
                  </h3>
                  <p className="text-xs text-slate-700 dark:text-white">
                    Your avatar automatically transforms into unique AI-generated tiers as your academic level rises
                  </p>
                </div>
              </div>

              {onOpenAvatarCustomizer && (
                <button
                  type="button"
                  onClick={onOpenAvatarCustomizer}
                  className="px-3.5 py-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Palette className="w-3.5 h-3.5 text-amber-300" />
                  <span>Customize Aura &amp; Insignia</span>
                </button>
              )}
            </div>

            {/* 5 Avatar Tiers Progression Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {AVATAR_TIERS.map((tier) => {
                const unlocked = isTierUnlocked(levelInfo.level, tier.minLevel);
                const isCurrent = currentTier.minLevel === tier.minLevel;

                return (
                  <div
                    key={tier.minLevel}
                    className={`relative p-2.5 rounded-2xl border text-center transition-all flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-400 shadow-md'
                        : unlocked
                        ? 'bg-white/50 dark:bg-white/10 backdrop-blur-md border-slate-300/80 dark:border-white/15'
                        : 'bg-gray-50 dark:bg-slate-900/65 border-gray-200 dark:border-white/15 opacity-60'
                    }`}
                  >
                    <div>
                      <div className="relative aspect-square rounded-xl overflow-hidden mb-2 shadow-xs">
                        <img
                          src={tier.imagePath}
                          alt={tier.tierName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {!unlocked && (
                          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center text-white">
                            <Lock className="w-5 h-5 text-amber-400" />
                          </div>
                        )}
                        {isCurrent && (
                          <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-900 font-black text-[9px] shadow-sm">
                            EQUIPPED
                          </div>
                        )}
                      </div>

                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white leading-tight">
                        {tier.tierName}
                      </div>
                      <div className="text-[10px] text-slate-700 dark:text-sky-300 font-medium mt-0.5">
                        {tier.titleBadge}
                      </div>
                    </div>

                    <div className="mt-2 text-[10px] font-bold">
                      {isCurrent ? (
                        <span className="text-amber-600 dark:text-amber-400 font-black">Active Tier</span>
                      ) : unlocked ? (
                        <span className="text-sky-700 dark:text-sky-300">Unlocked</span>
                      ) : (
                        <span className="text-slate-600 dark:text-white">Unlocks Lv {tier.minLevel}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Col: Leaderboard */}
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-300/80 dark:border-white/15">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                Top Student Leaderboard
              </h3>
            </div>
          </div>

          {/* Subject Filter for Leaderboard */}
          <div>
            <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
              Filter by Subject / Overall XP
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white font-semibold"
            >
              <option value="all">🌟 Overall Academic XP</option>
              <option value="Physics">⚛️ Physics (5054)</option>
              <option value="Chemistry">🧪 Chemistry (5070)</option>
              <option value="Mathematics">📐 Mathematics (4024)</option>
              <option value="Computer Studies">💻 Computer Studies</option>
              <option value="English">📖 English Language</option>
            </select>
          </div>

          {/* Leaderboard Roster */}
          <div className="space-y-2">
            {leaderboard.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-700 dark:text-sky-300">
                No student records yet.
              </div>
            ) : (
              leaderboard.map((entry) => {
                const isCurrentUser = Boolean(activeStudent && entry.studentId === activeStudent.id);
                return (
                  <div
                    key={entry.studentId}
                    className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                      isCurrentUser
                        ? 'bg-amber-100/90 dark:bg-amber-900/50 border-amber-400 dark:border-amber-600 ring-2 ring-amber-400/50'
                        : 'bg-white/65 dark:bg-slate-900/50 backdrop-blur-md border-slate-300/80 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-6 h-6 rounded-lg font-black text-xs flex items-center justify-center flex-shrink-0 ${
                        entry.rank === 1
                          ? 'bg-amber-400 text-slate-900 shadow-sm'
                          : entry.rank === 2
                          ? 'bg-gray-300 text-gray-900'
                          : entry.rank === 3
                          ? 'bg-amber-700 text-white'
                          : 'bg-white/70 dark:bg-white/15 backdrop-blur-md text-slate-700 dark:text-white'
                      }`}>
                        {entry.rank}
                      </div>

                      <img
                        src={entry.avatar || buildInitialsAvatarDataUrl(entry.studentName, 'student')}
                        alt={entry.studentName}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover ring-1 ring-sky-300 dark:ring-sky-400/40 flex-shrink-0"
                      />

                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {entry.studentName} {isCurrentUser && '(You)'}
                        </div>
                        <div className="text-[10px] text-slate-700 dark:text-sky-300 font-medium">
                          Grade {entry.stream}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="text-xs font-black text-amber-600 dark:text-amber-400 font-mono">
                        {selectedSubject === 'all' ? `${entry.scoreOrXp} XP` : `${entry.scoreOrXp}%`}
                      </span>
                      <div className="text-[9px] text-sky-700 dark:text-sky-300">
                        {entry.badgesCount} badges
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
