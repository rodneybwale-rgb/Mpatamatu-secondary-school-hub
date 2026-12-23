import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  Search,
  Filter,
  PlusCircle,
  CheckCircle2,
  BookmarkCheck,
  FileText,
  Star,
  Sparkles,
  Eye,
  X,
  WifiOff,
  UserCheck,
  CloudDownload
} from 'lucide-react';
import { LibraryResource, User, StudentLevel } from '../../types';
import { LIBRARY_RESOURCES } from '../../data/seedData';
import { getResourceDownloadStatus, summarizeLibraryCache } from '../../utils/libraryStatus';

interface DigitalLibraryViewProps {
  currentUser: User | null;
  onDownloadResource: (resourceId: string) => void;
  isOfflineMode: boolean;
}

export const DigitalLibraryView: React.FC<DigitalLibraryViewProps> = ({
  currentUser,
  onDownloadResource,
  isOfflineMode,
}) => {
  const [resources, setResources] = useState<LibraryResource[]>(LIBRARY_RESOURCES);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'junior' | 'senior'>('all');
  const [activePreview, setActivePreview] = useState<LibraryResource | null>(null);

  // Upload Modal State (for Teachers & Admin)
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState<LibraryResource['category']>('ECZ Past Paper');
  const [newLevel, setNewLevel] = useState<StudentLevel>('senior');
  const [newGrade, setNewGrade] = useState(12);
  const [newDesc, setNewDesc] = useState('');
  const [newClassRec, setNewClassRec] = useState('');

  const filteredResources = resources.filter((item) => {
    if (isOfflineMode && !item.isCachedOffline) return false;
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (levelFilter !== 'all' && item.level !== levelFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const cacheSummary = summarizeLibraryCache(resources);

  const handleToggleOfflineCache = (id: string) => {
    setResources((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, isCachedOffline: !r.isCachedOffline } : r
      )
    );
    onDownloadResource(id);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const createdItem: LibraryResource = {
      id: `lib_${Date.now()}`,
      title: newTitle.trim() || 'New Course Material',
      subject: newSubject.trim() || 'General Science',
      level: newLevel,
      grade: newGrade,
      category: newCategory,
      fileFormat: 'PDF',
      fileSize: '5.2 MB',
      uploaderName: currentUser?.name || 'Mpatamatu Faculty',
      uploaderRole: currentUser?.designation || 'Subject Teacher',
      uploadDate: new Date().toISOString().split('T')[0],
      downloadsCount: 1,
      isCachedOffline: true,
      description: newDesc.trim() || 'Curated study materials uploaded for secondary student revision.',
      recommendedByClass: newClassRec.trim() || undefined,
      recommendedTeacherName: currentUser?.name || 'Mpatamatu Faculty',
      previewSnippet: 'Official syllabus guidelines and study exercises compiled for Term 3 examinations.',
    };

    setResources([createdItem, ...resources]);
    setShowUploadModal(false);
    setNewTitle('');
    setNewSubject('');
    setNewDesc('');
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl glass-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-amber-300 mb-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Mpatamatu Digital Library &amp; Resource Hub</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
            Textbooks, Past Papers &amp; Teacher Recommendations
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-white mt-1 max-w-2xl">
            Save course materials offline to revise at home without requiring an internet data connection. Teachers can publish and recommend high-yield past papers to specific classes.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-white">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{cacheSummary.cachedCount} Cached Offline</span>
            </span>
            <span aria-hidden="true" className="text-sky-400">·</span>
            <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
              <CloudDownload className="w-3.5 h-3.5" />
              <span>{cacheSummary.pendingCount} Requires Download</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowUploadModal(true)}
          className="px-4 py-2.5 rounded-xl font-bold text-xs bg-sky-700 hover:bg-sky-800 text-white shadow-md flex items-center gap-2 self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4 text-amber-300" />
          <span>Upload Course Material</span>
        </button>
      </div>

      {/* Offline Mode Alert banner if active */}
      {isOfflineMode && (
        <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 flex items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span className="font-bold">
              Offline Mode Active: Showing {filteredResources.length} documents stored in your device cache.
            </span>
          </div>
          <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-amber-200 dark:bg-amber-800 text-amber-950 dark:text-amber-100">
            No Data Required
          </span>
        </div>
      )}

      {/* Search & Filters Bar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-sky-700 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search textbooks, ECZ papers, physics, chemistry, mathematics..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/85 dark:bg-slate-800/75 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-300"
          />
        </div>

        {/* Level filter tabs */}
        <div className="flex items-center p-1 bg-slate-200/80 dark:bg-slate-800/65 rounded-xl border border-slate-300/80 dark:border-white/15 text-xs font-bold w-full md:w-auto justify-center">
          <button
            type="button"
            onClick={() => setLevelFilter('all')}
            className={`px-3 py-1.5 rounded-lg ${
              levelFilter === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-700 dark:text-white'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('junior')}
            className={`px-3 py-1.5 rounded-lg ${
              levelFilter === 'junior'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-700 dark:text-white'
            }`}
          >
            Junior (8-9)
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('senior')}
            className={`px-3 py-1.5 rounded-lg ${
              levelFilter === 'senior'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-700 dark:text-white'
            }`}
          >
            Senior (10-12)
          </button>
        </div>

        {/* Category filter dropdown */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white font-semibold w-full md:w-auto"
        >
          <option value="all">All Categories</option>
          <option value="ECZ Past Paper">ECZ Past Papers</option>
          <option value="Textbook">Textbooks</option>
          <option value="Revision Guide">Revision Guides</option>
          <option value="Lab Manual">Lab Manuals</option>
          <option value="Supplementary Reading">Supplementary Reading</option>
        </select>
      </div>

      {/* Resources Cards Grid */}
      {filteredResources.length === 0 ? (
        <div className="p-8 sm:p-10 rounded-3xl glass-panel text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-200/80 dark:bg-slate-800/65 text-slate-700 dark:text-amber-300 flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            {resources.length === 0
              ? 'No learning resources uploaded yet.'
              : 'No resources match your filters.'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-white">
            {resources.length === 0
              ? 'Upload ECZ past papers, textbooks, or revision notes to build the digital library.'
              : 'Try adjusting your search query, grade level, or category filter.'}
          </p>
          {resources.length === 0 && (
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="mt-1 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>Upload Course Material</span>
            </button>
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredResources.map((item) => {
          const downloadStatus = getResourceDownloadStatus(item.isCachedOffline);

          return (
            <div
              key={item.id}
              data-testid={`library-card-${item.id}`}
              className="p-5 rounded-3xl glass-panel glass-card-hover flex flex-col justify-between space-y-4"
            >
              <div>
                {/* Category & Level Badges */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-sky-100/80 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200">
                    {item.category}
                  </span>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.level === 'senior'
                      ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200'
                      : 'bg-slate-200/80 dark:bg-slate-800/65 text-slate-900 dark:text-white'
                  }`}>
                    Grade {item.grade} ({item.level})
                  </span>
                </div>

                {/* Title & Subject */}
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-2.5 leading-snug">
                  {item.title}
                </h4>

                {/* Explicit Download Status Indicator */}
                <div
                  data-testid={`download-status-${item.id}`}
                  className={`mt-2.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center justify-between gap-2 ${
                    downloadStatus.status === 'cached'
                      ? 'bg-white/50 dark:bg-white/10 backdrop-blur-md border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/80 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-wide opacity-80">
                    Download Status
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    {downloadStatus.status === 'cached' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-700 dark:text-sky-300 flex-shrink-0" />
                    ) : (
                      <CloudDownload className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                    )}
                    <span>{downloadStatus.label}</span>
                  </span>
                </div>

                {/* Class Recommendation Highlight */}
                {item.recommendedByClass && (
                  <div className="mt-2 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-950 dark:text-amber-200 font-semibold flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 flex-shrink-0" />
                    <span>Recommended for: {item.recommendedByClass}</span>
                  </div>
                )}

                <p className="text-xs text-slate-700 dark:text-white mt-2 line-clamp-3">
                  {item.description}
                </p>
              </div>

              {/* Bottom Meta & Offline Download Toggle */}
              <div className="pt-3 border-t border-slate-300/80 dark:border-white/15">
                <div className="flex items-center justify-between text-[11px] text-slate-700 dark:text-sky-300 mb-3">
                  <span className="flex items-center gap-1.5">
                    {item.uploaderName.includes('Rodney Bwale') && (
                      <img
                        src="/assets/aistudio/Facebook_creation_AE93975F-52CB-4968-9BE3-83580C365A42_c565d725.jpeg"
                        alt="Mr. Rodney Bwale"
                        className="w-4 h-4 rounded-full object-cover ring-1 ring-amber-400"
                      />
                    )}
                    <span>By: {item.uploaderName}</span>
                  </span>
                  <span className="tabular-nums">{item.fileSize} &bull; {item.fileFormat}</span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActivePreview(item)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-300/80 dark:border-white/15 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 flex items-center gap-1 whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Quick Read</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleOfflineCache(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                      item.isCachedOffline
                        ? 'bg-slate-200/80 text-slate-900 dark:bg-slate-700 dark:text-white border border-sky-400'
                        : 'bg-sky-700 hover:bg-sky-800 text-white'
                    }`}
                  >
                    {item.isCachedOffline ? (
                      <BookmarkCheck className="w-3.5 h-3.5" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{downloadStatus.actionLabel}</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>
      )}

      {/* In-App Document Quick Reader Modal */}
      {activePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
          <div className="glass-modal rounded-3xl max-w-2xl w-full p-5 sm:p-6 overflow-hidden max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-300/80 dark:border-white/15">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-sky-600" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                    {activePreview.title}
                  </h3>
                  <p className="text-[11px] text-slate-700 dark:text-sky-300">
                    {activePreview.subject} &bull; {activePreview.category} &bull; {activePreview.fileSize}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePreview(null)}
                className="p-1 rounded-lg text-slate-700 hover:bg-slate-100 dark:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs sm:text-sm text-slate-900 dark:text-white">
              <div className="p-4 rounded-xl bg-white/50 dark:bg-white/10 backdrop-blur-md border border-slate-300/80 dark:border-white/15">
                <span className="font-bold block text-xs uppercase text-slate-700 dark:text-white mb-1">
                  Document Excerpt &amp; Key Study Formulas:
                </span>
                <p className="leading-relaxed font-mono text-xs">
                  {activePreview.previewSnippet}
                </p>
              </div>

              <div>
                <h5 className="font-bold mb-1">Curriculum Alignment:</h5>
                <p className="text-xs text-slate-700 dark:text-white leading-relaxed">
                  Strictly aligned with the official Examinations Council of Zambia (ECZ) senior secondary syllabus. Recommended for term continuous assessment, mock trials, and national certificate preparation.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 text-xs text-amber-900 dark:text-amber-200">
                💡 <span className="font-bold">Offline Study Tip:</span> You can access this text without mobile data once marked as "Saved Offline".
              </div>
            </div>

            <div className="pt-3 border-t border-slate-300/80 dark:border-white/15 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-700 dark:text-sky-300 flex items-center gap-2">
                <span>Uploaded by {activePreview.uploaderName}</span>
                <span>·</span>
                <span className="font-bold">
                  {getResourceDownloadStatus(
                    resources.find((r) => r.id === activePreview.id)?.isCachedOffline ??
                      activePreview.isCachedOffline
                  ).label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleToggleOfflineCache(activePreview.id)}
                className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>
                  {
                    getResourceDownloadStatus(
                      resources.find((r) => r.id === activePreview.id)?.isCachedOffline ??
                        activePreview.isCachedOffline
                    ).modalActionLabel
                  }
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Course Material Modal (Teachers & Admins) */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
          <div className="glass-modal rounded-3xl max-w-md w-full p-5 sm:p-6 overflow-hidden max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-sky-600" />
              <span>Upload New Learning Material</span>
            </h3>

            <form onSubmit={handleUploadSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Resource Title <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. ECZ Mathematics Paper 2 Solved 2024"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Include subject, paper number, and year if applicable.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Subject <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="e.g. Physics (5054)"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                    Include ECZ syllabus code if known.
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Category <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white font-medium"
                  >
                    <option value="ECZ Past Paper">ECZ Past Paper</option>
                    <option value="Textbook">Textbook</option>
                    <option value="Revision Guide">Revision Guide</option>
                    <option value="Lab Manual">Lab Manual</option>
                    <option value="Supplementary Reading">Supplementary Reading</option>
                  </select>
                  <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                    Resource type for library filters.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Level <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white font-medium"
                  >
                    <option value="junior">Junior (8 - 9)</option>
                    <option value="senior">Senior (10 - 12)</option>
                  </select>
                  <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                    JSLE (8–9) or ECZ Senior (10–12).
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Grade <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    min={8}
                    max={12}
                    value={newGrade}
                    onChange={(e) => setNewGrade(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                    Whole number from 8 to 12.
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Recommend to Class (Optional)
                </label>
                <input
                  type="text"
                  value={newClassRec}
                  onChange={(e) => setNewClassRec(e.target.value)}
                  placeholder="e.g. Grade 12 Science A or Grade 9B"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Format: Grade + Stream (e.g. Grade 12 Science A).
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Document Description &amp; Study Notes <span className="font-semibold text-slate-700 dark:text-sky-300">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Summary of topics covered, exam tips, and instructions..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Briefly list key chapters, topics, or revision instructions.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-white hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Upload &amp; Recommend</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
