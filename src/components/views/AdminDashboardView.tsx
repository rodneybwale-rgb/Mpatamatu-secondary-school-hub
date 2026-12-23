import React, { useState } from 'react';
import {
  BarChart3,
  Users,
  GraduationCap,
  TrendingUp,
  ShieldCheck,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  Send,
  Download,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  School,
  Clock,
  Printer,
  QrCode
} from 'lucide-react';
import { StudentRecord, User } from '../../types';
import { formatZMW } from '../../utils/gradeCalculations';
import { StudentQrCardModal } from '../StudentQrCardModal';

interface AdminDashboardViewProps {
  currentUser: User | null;
  students: StudentRecord[];
  onSelectStudent: (student: StudentRecord) => void;
  onBroadcastAnnouncement: (title: string, message: string) => void;
  onNavigateTab?: (tab: any) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  currentUser,
  students,
  onSelectStudent,
  onBroadcastAnnouncement,
  onNavigateTab,
}) => {
  const [modalStudent, setModalStudent] = useState<StudentRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | 'junior' | 'senior'>('all');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  // Broadcast Announcement State
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // Scalable filtered list of students
  const filteredStudents = students.filter((s) => {
    if (levelFilter !== 'all' && s.level !== levelFilter) return false;
    if (gradeFilter !== 'all' && s.grade.toString() !== gradeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.eczExamNumber.toLowerCase().includes(q) ||
        s.stream.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.ceil(filteredStudents.length / pageSize) || 1;
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalStudents = students.length;
  const juniorStudents = students.filter((s) => s.level === 'junior').length;
  const seniorStudents = students.filter((s) => s.level === 'senior').length;
  const averageAttendanceToday =
    totalStudents > 0
      ? Math.round(students.reduce((sum, s) => sum + (s.attendanceRate || 0), 0) / totalStudents)
      : 0;

  const computePassRate = (list: StudentRecord[]) => {
    const graded = list.filter((s) => s.grades.length > 0);
    if (graded.length === 0) return 0;
    const passed = graded.filter((s) => {
      const avg = s.grades.reduce((sum, g) => sum + g.total, 0) / s.grades.length;
      return avg >= 40;
    }).length;
    return Math.round((passed / graded.length) * 100);
  };

  const juniorPassRate = computePassRate(students.filter((s) => s.level === 'junior'));
  const seniorPassRate = computePassRate(students.filter((s) => s.level === 'senior'));

  const divisionBuckets = new Map<string, number>();
  const subjectAgg = new Map<string, { total: number; count: number; distinctions: number }>();
  for (const s of students) {
    for (const g of s.grades) {
      const divLabel =
        g.division === 'Distinction'
          ? 'Distinction (1-2)'
          : g.division === 'Merit'
          ? 'Merit (3-4)'
          : g.division === 'Credit'
          ? 'Credit (5-6)'
          : 'Satisfactory / Unsatisfactory (7-9)';
      divisionBuckets.set(divLabel, (divisionBuckets.get(divLabel) || 0) + 1);
      const existing = subjectAgg.get(g.subjectName) || { total: 0, count: 0, distinctions: 0 };
      existing.total += g.total;
      existing.count += 1;
      if (g.division === 'Distinction') existing.distinctions += 1;
      subjectAgg.set(g.subjectName, existing);
    }
  }

  const totalGradesRecorded = Array.from(divisionBuckets.values()).reduce((a, b) => a + b, 0);
  const gradeDistribution = Array.from(divisionBuckets.entries()).map(([grade, count]) => ({
    grade,
    count,
  }));
  const maxDistCount = Math.max(1, ...gradeDistribution.map((d) => d.count));

  const topPerformingSubjects = Array.from(subjectAgg.entries())
    .map(([subject, stat]) => ({
      subject,
      average: Math.round(stat.total / stat.count),
      distinctions: stat.distinctions,
    }))
    .sort((a, b) => b.average - a.average)
    .slice(0, 5);

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle.trim()) return;
    onBroadcastAnnouncement(announcementTitle.trim(), announcementBody.trim());
    setShowBroadcastModal(false);
    setAnnouncementTitle('');
    setAnnouncementBody('');
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Executive Oversight Header */}
      <div className="p-5 sm:p-6 rounded-3xl glass-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 mb-1.5">
            <School className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Headteacher &amp; Administration Executive Dashboard</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Institutional Oversight &amp; Student Registry ({students.length} Students)
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-white mt-1 max-w-2xl">
            Real-time analytics for Headteacher Mrs. Kajimoto R. C., Deputy Head Mrs. Libuku R. C., and department chairs to monitor ECZ pass metrics and school operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('attendance')}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-900 text-white shadow-sm flex items-center gap-1.5 transition-all whitespace-nowrap"
            >
              <QrCode className="w-4 h-4 text-amber-300" />
              <span>Contactless QR Roll Call Gate</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowBroadcastModal(true)}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-amber-400 hover:bg-amber-300 text-slate-900 shadow-sm flex items-center gap-1.5 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>Broadcast School Push Alert</span>
          </button>
        </div>
      </div>

      {/* High-Level Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-3xl glass-panel glass-card-hover">
          <div className="flex items-center justify-between text-slate-700 dark:text-white text-xs font-bold uppercase gap-2">
            <span className="truncate">Total Enrollment</span>
            <Users className="w-4 h-4 shrink-0" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            {totalStudents}
          </div>
          <div className="text-[11px] text-slate-700 dark:text-sky-300 mt-1 tabular-nums">
            Junior: {juniorStudents} &bull; Senior: {seniorStudents}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl glass-panel glass-card-hover">
          <div className="flex items-center justify-between text-slate-700 dark:text-white text-xs font-bold uppercase gap-2">
            <span className="truncate">Senior Pass Rate</span>
            <TrendingUp className="w-4 h-4 text-sky-700 shrink-0" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            {seniorPassRate}%
          </div>
          <div className="text-[11px] text-slate-700 dark:text-sky-300 mt-1">
            Based on recorded senior assessments
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl glass-panel glass-card-hover">
          <div className="flex items-center justify-between text-slate-700 dark:text-white text-xs font-bold uppercase gap-2">
            <span className="truncate">Junior Pass Rate</span>
            <GraduationCap className="w-4 h-4 text-amber-500 shrink-0" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            {juniorPassRate}%
          </div>
          <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">
            Based on recorded junior assessments
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl glass-panel glass-card-hover">
          <div className="flex items-center justify-between text-slate-700 dark:text-white text-xs font-bold uppercase gap-2">
            <span className="truncate">Attendance Rate</span>
            <Clock className="w-4 h-4 text-blue-500 shrink-0" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            {averageAttendanceToday}%
          </div>
          <div className="text-[11px] text-blue-700 dark:text-blue-400 mt-1">
            Live Registry Data
          </div>
        </div>
      </div>

      {/* Grade Distribution & Top Subjects Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* ECZ Grade Distribution */}
        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white flex items-center justify-between">
            <span>ECZ Grade Distribution Across All Streams</span>
            <span className="text-xs text-sky-700 font-normal">Live Records</span>
          </h3>

          {gradeDistribution.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-700 dark:text-sky-300">
              No assessment grades recorded yet.
            </div>
          ) : (
            <div className="space-y-2.5 pt-2">
              {gradeDistribution.map((item) => (
                <div key={item.grade}>
                  <div className="flex items-center justify-between text-xs font-bold mb-1 text-slate-900 dark:text-white">
                    <span>{item.grade}</span>
                    <span>
                      {item.count} entries ({totalGradesRecorded > 0 ? Math.round((item.count / totalGradesRecorded) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-800/65 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.grade.includes('Distinction')
                          ? 'bg-amber-400'
                          : item.grade.includes('Merit')
                          ? 'bg-sky-600'
                          : item.grade.includes('Credit')
                          ? 'bg-blue-600'
                          : 'bg-gray-400'
                      }`}
                      style={{ width: `${(item.count / maxDistCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Performing Subjects */}
        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white flex items-center justify-between">
            <span>Top Performing Academic Departments</span>
            <span className="text-xs text-amber-600 font-bold">ECZ Distinctions</span>
          </h3>

          {topPerformingSubjects.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-700 dark:text-sky-300">
              No subject averages recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 pt-1">
              {topPerformingSubjects.map((sub, idx) => (
                <div key={sub.subject} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-white text-xs font-black flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {sub.subject}
                      </h4>
                      <p className="text-[10px] text-slate-700 dark:text-sky-300">
                        Average: {sub.average}%
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black text-amber-600 dark:text-amber-400">
                      {sub.distinctions} Distinctions
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Scalable Student Record Directory */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        
        {/* Table Controls */}
        <div className="p-4 sm:p-5 border-b border-slate-200/70 dark:border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
              Student Records Database ({filteredStudents.length} results)
            </h3>
            <p className="text-xs text-slate-700 dark:text-white">
              Click any student row to inspect their report card, ECZ points, and attendance
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-sky-700 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search name, ECZ #, stream..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white"
              />
            </div>

            {/* Level Filter */}
            <select
              value={levelFilter}
              onChange={(e) => {
                setLevelFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white font-semibold"
            >
              <option value="all">All Levels</option>
              <option value="junior">Junior (8-9)</option>
              <option value="senior">Senior (10-12)</option>
            </select>

            {/* Grade Filter */}
            <select
              value={gradeFilter}
              onChange={(e) => {
                setGradeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white font-semibold"
            >
              <option value="all">All Grades</option>
              <option value="8">Grade 8</option>
              <option value="9">Grade 9</option>
              <option value="10">Grade 10</option>
              <option value="11">Grade 11</option>
              <option value="12">Grade 12</option>
            </select>
          </div>
        </div>

        {/* Scalable Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white font-extrabold border-b border-slate-300/80 dark:border-white/15">
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-3">Level &amp; Stream</th>
                <th className="py-3 px-3 font-mono">ECZ Candidate #</th>
                <th className="py-3 px-3 text-center">Attendance</th>
                <th className="py-3 px-3">Parent / Guardian</th>
                <th className="py-3 px-3 text-center">Fees Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/10 font-medium">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-slate-700 dark:text-sky-300">
                    {students.length === 0
                      ? 'No student records registered yet.'
                      : 'No student records match the selected filters.'}
                  </td>
                </tr>
              ) : (
              paginatedStudents.map((student) => (
                <tr
                  key={student.id}
                  onClick={() => onSelectStudent(student)}
                  className="hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                    <img
                      src={student.avatar}
                      alt={student.fullName}
                      className="w-7 h-7 rounded-full object-cover ring-1 ring-sky-400"
                    />
                    <span>{student.fullName}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      student.level === 'senior'
                        ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200'
                        : 'bg-slate-200/80 text-slate-900 dark:bg-slate-800/65 dark:text-white'
                    }`}>
                      {student.stream}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-700 dark:text-white">
                    {student.eczExamNumber}
                  </td>
                  <td className="py-3 px-3 text-center font-bold">
                    <span className={`${student.attendanceRate >= 95 ? 'text-sky-700' : 'text-amber-600'}`}>
                      {student.attendanceRate}%
                    </span>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700 dark:text-white">
                    {student.parentName || 'Not recorded'}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {student.termFeesPaid ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-white">
                        Paid
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalStudent(student);
                        }}
                        className="px-2 py-1 rounded-lg bg-slate-200/80 hover:bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white text-[11px] font-bold flex items-center gap-1 shadow-xs transition-colors"
                        title="View Student QR ID Card Pass"
                      >
                        <QrCode className="w-3 h-3 text-slate-700 dark:text-white" />
                        <span>QR Pass</span>
                      </button>
                      <span className="text-xs font-bold text-slate-700 dark:text-white hover:underline">
                        Inspect &rarr;
                      </span>
                    </div>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-3 sm:p-4 border-t border-slate-300/80 dark:border-white/15 flex items-center justify-between text-xs">
          <span className="text-slate-700 dark:text-sky-300">
            {filteredStudents.length === 0
              ? 'Showing 0 of 0'
              : `Page ${currentPage} of ${totalPages} \u2022 Showing ${(currentPage - 1) * pageSize + 1} to ${Math.min(currentPage * pageSize, filteredStudents.length)} of ${filteredStudents.length}`}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Modal: Broadcast Push Announcement */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
          <div className="glass-modal rounded-3xl max-w-md w-full p-5 sm:p-6 overflow-hidden">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Send className="w-5 h-5 text-amber-500" />
              <span>Broadcast School Push Announcement</span>
            </h3>
            <p className="text-xs text-slate-700 dark:text-white mt-1">
              Dispatches an immediate high-priority notification to registered portal accounts.
            </p>

            <form onSubmit={handleBroadcastSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Announcement Headline <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  placeholder="e.g. ECZ Final Examination Hall Allocations"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Keep it short and clear (under 80 characters recommended).
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Message Content <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={announcementBody}
                  onChange={(e) => setAnnouncementBody(e.target.value)}
                  placeholder="Detail instructions, dates, requirements..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Include exact dates (YYYY-MM-DD), times (CAT), and any action needed.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-white hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Broadcast Push</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student QR Card Modal */}
      {modalStudent && (
        <StudentQrCardModal
          isOpen={!!modalStudent}
          onClose={() => setModalStudent(null)}
          student={modalStudent}
          students={students}
          onSelectStudent={(st) => setModalStudent(st)}
        />
      )}

    </div>
  );
};
