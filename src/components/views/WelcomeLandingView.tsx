import React, { useState } from 'react';
import {
  School,
  ArrowRight,
  BookOpen,
  GraduationCap,
  FlaskConical,
  Cpu,
  Mail,
  Phone,
  MapPin,
  UserPlus,
  Lock,
  ChevronDown,
  HelpCircle,
  ShieldCheck,
  Compass,
  Award,
} from 'lucide-react';
import { OFFICIAL_CONTACT } from '../../data/seedData';
import { buildInitialsAvatarDataUrl } from '../../utils/profileAvatarUtils';

interface WelcomeLandingViewProps {
  onCreateAccount: () => void;
  onSignIn?: () => void;
}

interface GalleryCard {
  id: string;
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SCHOOL_VALUES = [
  {
    num: '01.',
    title: 'Discipline & Moral Integrity',
    description:
      'Rooted in our founding Copperbelt heritage since 1968, every learner upholds personal accountability, punctuality, and mutual respect across classrooms and assemblies.',
    metric: 'Daily QR Roll Call & Conduct Charter',
  },
  {
    num: '02.',
    title: 'Scientific & JETS Inquiry',
    description:
      'Hands-on titration labs, computer science coursework, and national JETS engineering challenges prepare students to apply theory to real industrial problems.',
    metric: 'Practical Science & JETS Club Programme',
  },
  {
    num: '03.',
    title: 'Inclusive Excellence for All Streams',
    description:
      'From Junior Secondary JSLE foundations in Grades 8–9 to specialized Senior Natural Sciences, Commercial, and Arts pathways, every student receives structured mentorship.',
    metric: 'Junior JSLE & Senior ECZ Pathways',
  },
];

const CAMPUS_GALLERY: GalleryCard[] = [
  {
    id: 'science-labs',
    image: '/assets/images/school_science_lab_1794655026492.jpg',
    alt: 'Mpatamatu Secondary School students performing chemistry titration and microscopy practicals in the science laboratory',
    eyebrow: 'Natural Sciences · Grades 10–12',
    title: 'Equipped Physics, Chemistry & Biology Laboratories',
    summary:
      'Dedicated titration benches, optical microscopes, and practical coursework supporting Physics (5054), Chemistry (5070), and Biology (5090).',
    icon: FlaskConical,
  },
  {
    id: 'ict-jets',
    image: '/assets/images/school_ict_jets_lab_1794655027889.jpg',
    alt: 'Mpatamatu Secondary School students building robotics and coding projects in the ICT and JETS innovation lab',
    eyebrow: 'STEM & JETS Innovation · All Grades',
    title: 'ICT Laboratory & Provincial JETS Champions',
    summary:
      'Hands-on computing, robotics engineering, and Copperbelt Junior Engineers, Technicians & Scientists (JETS) competition coaching.',
    icon: Cpu,
  },
  {
    id: 'school-library',
    image: '/assets/images/school_library_study_1794655027044.jpg',
    alt: 'Students studying textbooks and ECZ past papers in the sunlit Mpatamatu Secondary School library',
    eyebrow: 'Resource Hub · JSLE & ECZ Prep',
    title: 'Quiet Reading Library & Offline Revision Collection',
    summary:
      'Curated ECZ past examination papers, Zambian syllabus textbooks, and guided revision circles for Grades 8 through 12.',
    icon: BookOpen,
  },
];

const PORTAL_CAPABILITIES = [
  {
    num: '01.',
    title: 'Continuous Grades & ECZ e-Statements',
    detail:
      'CA (/40) and Term Examination (/60) records, automatic Best-6 point calculation, and official Examination Centre 050525019 verification.',
  },
  {
    num: '02.',
    title: 'Contactless QR Roll Call & Alerts',
    detail:
      'Daily attendance check-in tracking, printable student QR passes, and immediate guardian notifications.',
  },
  {
    num: '03.',
    title: 'Digital Library with Offline Sync',
    detail:
      'Download ECZ past papers, textbooks, and teacher-recommended revision packs with instant cached-offline indicators.',
  },
  {
    num: '04.',
    title: 'Mpatamatu Campus Chat & Conferences',
    detail:
      'Structured club channels, PTA class forums, and scheduled teacher-guardian consultation appointments.',
  },
];

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const PORTAL_FAQS: FaqItem[] = [
  {
    id: 'faq-portal-access',
    category: 'School Portal',
    question: 'Why do I need to create an account before viewing the full school portal?',
    answer:
      'Student term grades, continuous assessment marks, ECZ result statements, QR attendance logs, and club discussions contain private academic records. Registering a verified student, parent, or faculty account protects every learner’s information under Mpatamatu Secondary School privacy rules.',
  },
  {
    id: 'faq-account-pfp',
    category: 'Account Creation',
    question: 'How do I create an account and upload my Profile Picture (PFP)?',
    answer:
      'Click "Create Account" anywhere on this welcome page. Choose your role (Student, Parent, Teacher, or Admin), enter your full name, an optional email or ECZ ID, a Zambian phone number (+260 followed by 9 digits, e.g. +260973485009), and a strong password (at least 8 characters with uppercase, lowercase, number, and symbol). Use the Profile Picture uploader to attach a clear PNG/JPG/WebP/GIF photo up to 5 MB.',
  },
  {
    id: 'faq-mfa-roles',
    category: 'Account Creation',
    question: 'Who can register on the Mpatamatu Secondary School portal?',
    answer:
      'Accounts are open to enrolled Mpatamatu Secondary School students (Grades 8–12), parents/guardians linked to student records, and authorized teaching or administrative staff. Complete the registration form with your real details and optional profile picture to enter the portal immediately.',
  },
  {
    id: 'faq-offline-library',
    category: 'Digital Library',
    question: 'Can students study Digital Library past papers without mobile internet data?',
    answer:
      'Yes. Inside the Digital Library, every textbook and ECZ past paper clearly displays its Download Status ("Cached Offline" or "Requires Download"). Caching resources on Wi-Fi or school lab terminals allows learners to read study guides and formulas offline at home.',
  },
  {
    id: 'faq-ecz-verification',
    category: 'ECZ Results',
    question: 'How does official ECZ result statement verification work?',
    answer:
      'In the ECZ Results Portal tab, enter your Examination Number and School Center Number (Center 050525019 for Mpatamatu Secondary School) to retrieve and verify your official JSLE or School Certificate statement with automatic Best-6 point calculation.',
  },
  {
    id: 'faq-tech-support',
    category: 'Technical Support',
    question: 'What devices and browsers are supported, and who handles technical support?',
    answer:
      'The portal works on any modern Android, iOS, tablet, or desktop browser (Chrome, Edge, Safari, or Firefox) with JavaScript and local storage enabled. For login resets, missing ECZ candidate numbers, or ICT support, contact Systems Admin Rodney Bwale at rodneybwale@gmail.com or +260973485009 (Mon–Fri, 07:30–16:30 CAT).',
  },
];

export const WelcomeLandingView: React.FC<WelcomeLandingViewProps> = ({
  onCreateAccount,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [openFaqId, setOpenFaqId] = useState<string>(PORTAL_FAQS[0].id);
  const headteacherFallbackAvatar = buildInitialsAvatarDataUrl('Mrs. Kajimoto R. C.', 'admin');
  const deputyFallbackAvatar = buildInitialsAvatarDataUrl('Mrs. Libuku R. C.', 'admin');
  const rodneyFallbackAvatar = buildInitialsAvatarDataUrl('Rodney Bwale', 'admin');

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="min-h-screen flex flex-col app-ambient-canvas text-slate-900 relative overflow-x-hidden">
      {/* Luminous Ambient Light Orbs for Clear Frosted Glass Refraction */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-28 -left-24 w-[28rem] h-[28rem] rounded-full bg-sky-400/35 blur-3xl" />
        <div className="absolute top-24 -right-24 w-[32rem] h-[32rem] rounded-full bg-indigo-400/30 blur-3xl" />
        <div className="absolute bottom-10 left-1/3 w-[32rem] h-[32rem] rounded-full bg-violet-400/28 blur-3xl" />
        <div className="absolute top-2/3 right-12 w-80 h-80 rounded-full bg-cyan-300/30 blur-3xl" />
      </div>

      {/* Clean 3-Zone Frosted Top Bar */}
      <header className="sticky top-0 z-40 glass-bar border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Zone 1: Single-Line Brand Wordmark */}
          <a
            href="#overview"
            className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center shrink-0 shadow-sm">
              <School className="w-4 h-4" />
            </span>
            <span className="font-display font-bold tracking-tight sm:hidden">Mpatamatu Sec.</span>
            <span className="font-display font-bold tracking-tight hidden sm:inline">Mpatamatu Secondary School</span>
          </a>

          {/* Zone 2: Concise Single-Line Section Links */}
          <nav
            aria-label="Welcome page navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700"
          >
            <a href="#overview" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Overview
            </a>
            <a href="#values" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Values
            </a>
            <a href="#campus" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Campus
            </a>
            <a href="#leadership" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Leadership
            </a>
            <a href="#faq" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          {/* Zone 3: Sole Primary Gateway Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onCreateAccount}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-950 text-white text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 shadow-sm"
            >
              Create Account
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero Proposition & Main Campus Photography */}
        <section id="overview" className="border-b border-white/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
            <div className="glass-panel rounded-3xl p-5 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-xs font-semibold tracking-wide text-slate-700">
                    Luanshya, Copperbelt Province · Examination Centre 050525019 · Est. 1968
                  </p>

                  <h1
                    className="mt-3 font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-bold tracking-tight text-slate-950 leading-[1.1]"
                    style={{ textWrap: 'balance' }}
                  >
                    Disciplined Scholarship &amp; Academic Distinction
                  </h1>

                  <p className="mt-5 text-sm sm:text-base text-slate-700 leading-relaxed max-w-xl">
                    Mpatamatu Secondary School serves Grades 8 through 12 in Section 24, Mpatamatu Township. Guided by our motto, <span className="font-semibold text-slate-950">Prosperity Through Hard Work</span>, we pair rigorous Junior JSLE foundations with specialized Senior Natural Sciences, Commercial, and Arts streams.
                  </p>

                  <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
                    <button
                      type="button"
                      onClick={onCreateAccount}
                      data-testid="welcome-hero-create-account"
                      className="px-6 sm:px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-950 text-white font-bold text-sm shadow-lg shadow-slate-950/20 transition-all inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
                    >
                      <UserPlus className="w-4 h-4 text-amber-300" />
                      <span>Create Account to Enter Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="mt-3.5 text-xs text-slate-600 flex items-start sm:items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-700 shrink-0 mt-0.5 sm:mt-0" />
                    <span>
                      Verified registration is required before viewing student records, ECZ statements, and campus forums.
                    </span>
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative h-72 sm:h-96 lg:h-full min-h-[300px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-white/70 bg-slate-900 shadow-lg">
                    {!failedImages['hero'] ? (
                      <img
                        src="/assets/aistudio/FB_IMG_1795070316630_3f5fbfd9.jpg"
                        alt="Mpatamatu Secondary School Administration Block, courtyard lawn, classroom wings, and Zambian flag in Luanshya"
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed('hero')}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-950 to-slate-900 flex flex-col items-center justify-center p-6 text-center text-white">
                        <School className="w-12 h-12 text-amber-300 mb-3" />
                        <div className="font-display font-bold text-lg">Mpatamatu Secondary School Campus</div>
                        <div className="text-xs text-slate-100 mt-1">Section 24 · Luanshya, Zambia</div>
                      </div>
                    )}
                    <div className="absolute inset-x-2.5 bottom-2.5 sm:inset-x-4 sm:bottom-4 p-2.5 sm:p-4 rounded-xl glass-hero-scrim text-white">
                      <div className="text-[10px] sm:text-xs font-semibold text-amber-300 leading-snug">Admin Block &amp; Quadrangle · Centre 050525019</div>
                      <div className="text-[11px] sm:text-sm font-bold mt-0.5 leading-snug">
                        Section 24, Mpatamatu · Luanshya, Zambia
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full-Width 4-Column Verified Institutional Facts Strip */}
              <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-slate-900/10 grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8">
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">1968</div>
                  <div className="text-xs sm:text-sm text-slate-600 mt-1">
                    Year Established
                  </div>
                </div>
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">8–12</div>
                  <div className="text-xs sm:text-sm text-slate-600 mt-1">
                    Grades Offered
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xl sm:text-3xl font-bold text-slate-900 tabular-nums break-all">050525019</div>
                  <div className="text-xs sm:text-sm text-slate-600 mt-1">
                    ECZ Examination Centre
                  </div>
                </div>
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">Luanshya</div>
                  <div className="text-xs sm:text-sm text-slate-600 mt-1">
                    Copperbelt Township
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core School Values & Academic Pillars */}
        <section id="values" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-amber-600" />
                <span>School Values &amp; Ethos</span>
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                Built on Character, Scientific Rigor &amp; Service
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Every student at Mpatamatu is mentored to pair academic distinction with civic integrity, laboratory discipline, and pride in the Copperbelt community.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-900/8 rounded-3xl glass-panel">
              {SCHOOL_VALUES.map((val) => (
                <div key={val.num} className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="font-mono text-sm font-bold text-amber-700 shrink-0 pt-0.5 tabular-nums">
                    {val.num}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-950">
                      {val.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                      {val.description}
                    </p>
                    <div className="mt-2.5 text-xs font-semibold text-slate-700">
                      {val.metric}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Campus & Learning Environment Gallery */}
        <section id="campus" className="border-y border-white/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-slate-700">Campus &amp; Facilities</p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                Inside Our Laboratories, ICT Hub &amp; Library
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-700">
                Dedicated learning environments engineered for practical science experiments, programming, and distraction-free ECZ preparation.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {CAMPUS_GALLERY.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.id}
                    className="rounded-3xl glass-panel glass-card-hover overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-slate-100/70 overflow-hidden">
                      {!failedImages[item.id] ? (
                        <img
                          src={item.image}
                          alt={item.alt}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(item.id)}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-900 flex flex-col items-center justify-center text-white p-4">
                          <Icon className="w-8 h-8 text-amber-300 mb-2" />
                          <span className="text-xs font-bold text-center">{item.title}</span>
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-xs font-semibold text-slate-700">{item.eyebrow}</div>
                      <h3 className="mt-1.5 text-base font-extrabold text-slate-950 leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-700 leading-relaxed">{item.summary}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Academic Streams & Portal Scope */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>Curriculum Pathways</span>
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                Two Pathways, One Unified School Portal
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                Students advance from broad Junior Secondary foundations into focused Senior Secondary tracks aligned with Examinations Council of Zambia (ECZ) standards.
              </p>

              <div className="mt-6 space-y-4">
                <div className="p-5 rounded-2xl glass-panel glass-card-hover">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <GraduationCap className="w-4 h-4" />
                    <span>Junior Secondary · Grades 8 &amp; 9 (JSLE)</span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Integrated Science, Mathematics, English, Social Studies, Business Studies, Computer Studies, and Icibemba.
                  </p>
                </div>

                <div className="p-5 rounded-2xl glass-panel glass-card-hover">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                    <GraduationCap className="w-4 h-4" />
                    <span>Senior Secondary · Grades 10–12 (ECZ School Certificate)</span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Pure Natural Sciences (5054, 5070, 5090), Mathematics (4024), Commercial, and Arts streams with Best-6 tracking.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs font-semibold text-slate-600">
                Included Inside Your Verified Portal Account
              </div>
              <div className="divide-y divide-slate-900/8 rounded-3xl glass-panel">
                {PORTAL_CAPABILITIES.map((item) => (
                  <div key={item.num} className="p-5">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-950">
                      <span className="text-slate-700 font-mono mr-2 tabular-nums">{item.num}</span>
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* School Leadership */}
        <section id="leadership" className="border-y border-white/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Administration &amp; Support</span>
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                School Leadership Team
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                Dedicated educators and technical administrators overseeing student welfare, curriculum delivery, and digital records.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-3xl glass-panel glass-card-hover flex items-center gap-4">
                <img
                  src={
                    failedImages['leader_head']
                      ? headteacherFallbackAvatar
                      : '/assets/aistudio/1793265206273_1566b81b.jpg'
                  }
                  alt="Mrs. Kajimoto R. C. - Headteacher"
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed('leader_head')}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-white shadow-sm flex-shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-950 truncate">Mrs. Kajimoto R. C.</h3>
                  <p className="text-xs font-semibold text-slate-700">Headteacher / Principal</p>
                  <p className="text-xs text-slate-600 mt-0.5">School Administration &amp; Oversight</p>
                </div>
              </div>

              <div className="p-5 rounded-3xl glass-panel glass-card-hover flex items-center gap-4">
                <img
                  src={deputyFallbackAvatar}
                  alt="Mrs. Libuku R. C. - Deputy Headteacher"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-white shadow-sm flex-shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-950 truncate">Mrs. Libuku R. C.</h3>
                  <p className="text-xs font-semibold text-slate-700">Deputy Headteacher</p>
                  <p className="text-xs text-slate-600 mt-0.5">Academics &amp; Discipline</p>
                </div>
              </div>

              <div className="p-5 rounded-3xl glass-panel glass-card-hover flex items-center gap-4">
                <img
                  src={
                    failedImages['leader_rodney']
                      ? rodneyFallbackAvatar
                      : '/assets/aistudio/Facebook_creation_AE93975F-52CB-4968-9BE3-83580C365A42_c565d725.jpeg'
                  }
                  alt="Rodney Bwale - Systems Admin & ICT"
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed('leader_rodney')}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-amber-400/60 shadow-sm flex-shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-950 truncate">{OFFICIAL_CONTACT.name}</h3>
                  <p className="text-xs font-semibold text-slate-700">Systems Admin &amp; ICT</p>
                  <p className="text-xs text-slate-600 mt-0.5 truncate">{OFFICIAL_CONTACT.email}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions Section */}
        <section
          id="faq"
          aria-labelledby="welcome-faq-heading"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>Portal Guide &amp; Helpdesk</span>
              </p>
              <h2
                id="welcome-faq-heading"
                className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950"
                style={{ textWrap: 'balance' }}
              >
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                Answers to common questions about Mpatamatu Secondary School portal access, account creation with profile photos, offline reading, ECZ statement checks, and technical support requirements.
              </p>

              <div className="mt-6 p-5 rounded-3xl glass-panel space-y-2 text-xs text-slate-700">
                <div className="font-bold text-slate-950">Direct ICT &amp; Technical Support</div>
                <p className="leading-relaxed text-slate-700">
                  Need help activating your student or guardian account or verifying an ECZ examination number?
                </p>
                <div className="pt-1 flex flex-col gap-1.5 font-semibold text-slate-900">
                  <a href={`mailto:${OFFICIAL_CONTACT.email}`} className="inline-flex items-center gap-1.5 hover:underline break-all">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>{OFFICIAL_CONTACT.email}</span>
                  </a>
                  <a href={`tel:${OFFICIAL_CONTACT.phone}`} className="inline-flex items-center gap-1.5 hover:underline">
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{OFFICIAL_CONTACT.phone}</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-900/8 rounded-3xl glass-panel">
              {PORTAL_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="px-5 py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${faq.id}-panel`}
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="w-full flex items-start justify-between gap-4 text-left py-1 rounded-xl"
                    >
                      <div>
                        <div className="text-xs font-semibold text-slate-700">
                          {faq.category}
                        </div>
                        <span className="mt-0.5 block text-sm sm:text-base font-bold text-slate-950 leading-snug">
                          {faq.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-600 flex-shrink-0 mt-1 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-slate-700' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div
                        id={`${faq.id}-panel`}
                        className="mt-2.5 pr-4 sm:pr-6 text-xs sm:text-sm text-slate-700 leading-relaxed"
                      >
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Sole Create Account Gateway CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-16">
          <div className="rounded-3xl glass-emerald-hero text-white p-7 sm:p-12 relative overflow-hidden">
            <div className="max-w-3xl mx-auto text-center relative z-10">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
                <Lock className="w-4 h-4" />
                <span>Verified Student, Parent &amp; Faculty Portal Gateway</span>
              </div>

              <h2
                className="mt-3 font-display text-2xl sm:text-4xl font-bold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Ready to Enter the Mpatamatu Secondary School Portal?
              </h2>

              <p className="mt-3 text-sm sm:text-base text-slate-100/90 leading-relaxed">
                Student grades, ECZ result statements, QR attendance, offline textbooks, and campus discussions remain protected until you create your verified school account.
              </p>

              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={onCreateAccount}
                  data-testid="welcome-create-account-cta"
                  className="px-8 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-sm sm:text-base shadow-lg transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Frosted Institutional Footer */}
      <footer className="relative z-10 border-t glass-bar py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-700 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-bold text-slate-950">Mpatamatu Secondary School</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-700 shrink-0" />
              {OFFICIAL_CONTACT.address}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={`mailto:${OFFICIAL_CONTACT.email}`}
              className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{OFFICIAL_CONTACT.email}</span>
            </a>
            <a
              href={`tel:${OFFICIAL_CONTACT.phone}`}
              className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{OFFICIAL_CONTACT.phone}</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
