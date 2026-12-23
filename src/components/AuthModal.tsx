import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Lock,
  ShieldCheck,
  UserCheck,
  GraduationCap,
  Users,
  Briefcase,
  KeyRound,
  AlertCircle,
  Camera,
  Trash2,
  Upload,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  Info
} from 'lucide-react';
import { User, UserRole, StudentLevel } from '../types';
import {
  validatePfpFile,
  readImageFileAsDataUrl,
  resolveUserAvatar,
} from '../utils/profileAvatarUtils';
import {
  PHONE_FORMAT_INSTRUCTION,
  PASSWORD_FORMAT_INSTRUCTION,
  EMAIL_OR_ID_FORMAT_INSTRUCTION,
  FULL_NAME_FORMAT_INSTRUCTION,
  PFP_FORMAT_INSTRUCTION,
  validateZambianPhone,
  evaluatePassword,
} from '../utils/formValidation';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  initialMode = 'login',
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<UserRole>('student');
  const [studentLevel, setStudentLevel] = useState<StudentLevel>('senior');
  const [grade, setGrade] = useState<number>(12);
  const [section, setSection] = useState<string>('12 Science A');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [phoneError, setPhoneError] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [fullNameError, setFullNameError] = useState<string>('');
  const [pfpDataUrl, setPfpDataUrl] = useState<string | null>(null);
  const [pfpError, setPfpError] = useState<string>('');
  const [isReadingPfp, setIsReadingPfp] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setAuthMode(initialMode);
      setPfpError('');
      setPhoneError('');
      setPasswordError('');
      setFullNameError('');
      setShowPassword(false);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const fallbackNameForRole =
    role === 'student'
      ? 'Student'
      : role === 'teacher'
      ? 'Teacher'
      : role === 'parent'
      ? 'Parent / Guardian'
      : 'Administrator';

  const previewAvatarUrl = resolveUserAvatar(
    pfpDataUrl,
    fullName.trim() || fallbackNameForRole,
    role
  );

  const handlePfpFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validatePfpFile({ type: file.type, size: file.size });
    if (!validation.valid) {
      setPfpError(validation.error || 'Invalid profile picture file.');
      e.target.value = '';
      return;
    }

    setPfpError('');
    setIsReadingPfp(true);
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setPfpDataUrl(dataUrl);
    } catch {
      setPfpError('Could not load the selected image. Please try another file.');
    } finally {
      setIsReadingPfp(false);
      e.target.value = '';
    }
  };

  const passwordEval = evaluatePassword(password);
  const phoneCheckLive = phone.trim() ? validateZambianPhone(phone, false) : null;

  const handleSubmitAuth = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;

    const trimmedName = fullName.trim();
    if (authMode === 'register' && trimmedName.length < 2) {
      setFullNameError('Please enter your full name (at least 2 characters).');
      hasError = true;
    } else {
      setFullNameError('');
    }

    const phoneValidation = validateZambianPhone(phone, authMode === 'register');
    if (!phoneValidation.valid) {
      setPhoneError(phoneValidation.error || PHONE_FORMAT_INSTRUCTION);
      hasError = true;
    } else {
      setPhoneError('');
    }

    if (authMode === 'register') {
      if (!passwordEval.valid) {
        setPasswordError(passwordEval.error || PASSWORD_FORMAT_INSTRUCTION);
        hasError = true;
      } else {
        setPasswordError('');
      }
    } else if (!password.trim()) {
      setPasswordError('Please enter your portal password.');
      hasError = true;
    } else {
      setPasswordError('');
    }

    if (hasError) return;

    const resolvedName = trimmedName || fallbackNameForRole;
    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: resolvedName,
      email: email.trim() || '',
      phone: phoneValidation.normalized,
      role,
      studentLevel: role === 'student' ? studentLevel : undefined,
      grade: role === 'student' ? grade : undefined,
      section: role === 'student' ? section : undefined,
      avatar: resolveUserAvatar(pfpDataUrl, resolvedName, role),
      mfaEnabled: false,
      mfaVerified: false,
      designation: role === 'admin' ? 'School Administrator' : role === 'teacher' ? 'Subject Teacher' : undefined,
    };

    onLoginSuccess(newUser);
    setFullName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setPhoneError('');
    setPasswordError('');
    setFullNameError('');
    setShowPassword(false);
    setPfpDataUrl(null);
    setPfpError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto glass-modal rounded-3xl overflow-hidden max-h-[92vh] flex flex-col">
        
        {/* Clean Institutional Accent Rule */}
        <div className="h-1 w-full bg-gradient-to-r from-slate-900 via-amber-500 to-sky-700 flex-shrink-0" />
        
        <div className="p-4 sm:p-6 overflow-y-auto">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/70 dark:border-white/15">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-slate-900 text-amber-300 shadow-sm">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  {authMode === 'login' ? 'Secure Portal Access' : 'Create School Account'}
                </h2>
                <p className="text-xs text-slate-600 dark:text-white">
                  Mpatamatu Secondary School · Centre 050525019
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl glass-control text-slate-600 dark:text-white"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmitAuth} className="mt-4 space-y-4">

              {/* Mode Switcher: Sign In vs Create Account */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl glass-panel-subtle">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    authMode === 'login'
                      ? 'bg-white/95 dark:bg-slate-700/75 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-700 dark:text-white hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    authMode === 'register'
                      ? 'bg-white/95 dark:bg-slate-700/75 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-700 dark:text-white hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </button>
              </div>

              {/* Profile Picture (PFP) Upload Card */}
              <div className="p-3.5 rounded-2xl glass-panel-subtle">
                <div className="flex items-center gap-3.5">
                  <div className="relative flex-shrink-0">
                    <img
                      src={previewAvatarUrl}
                      alt="Profile picture preview"
                      className="w-16 h-16 rounded-full object-cover ring-2 ring-sky-500/40 bg-white/65 dark:bg-slate-900/55 backdrop-blur-md shadow-sm"
                    />
                    <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center ring-2 ring-white dark:ring-slate-950">
                      <Camera className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                      Profile Picture (PFP) <span className="font-semibold text-slate-700 dark:text-sky-300">(Optional)</span>
                    </div>
                    <p className="text-[11px] text-slate-700 dark:text-white mt-0.5">
                      {pfpDataUrl
                        ? 'Your selected photo will display across your profile and header.'
                        : PFP_FORMAT_INSTRUCTION}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePfpFileChange}
                        aria-label="Upload profile picture"
                        className="sr-only"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isReadingPfp}
                        className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {isReadingPfp
                            ? 'Loading Photo...'
                            : pfpDataUrl
                            ? 'Change Profile Picture'
                            : 'Add Profile Picture'}
                        </span>
                      </button>

                      {pfpDataUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setPfpDataUrl(null);
                            setPfpError('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove PFP</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {pfpError && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-red-700 dark:text-red-300">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{pfpError}</span>
                  </div>
                )}
              </div>
              
              {/* Account Type Selector upon registration or login */}
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Select Account Type
                </label>
                <p className="text-[11px] text-slate-600 dark:text-white mb-1.5">
                  Choose the role that matches your school affiliation to unlock the right dashboard.
                </p>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      role === 'student'
                        ? 'border-sky-600 bg-white/70 dark:bg-white/15 backdrop-blur-md font-bold text-slate-900 dark:text-white shadow-sm'
                        : 'border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 mx-auto mb-1 text-sky-700 dark:text-white" />
                    <span className="text-[11px] block">Student</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('parent')}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      role === 'parent'
                        ? 'border-sky-600 bg-white/70 dark:bg-white/15 backdrop-blur-md font-bold text-slate-900 dark:text-white shadow-sm'
                        : 'border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <Users className="w-4 h-4 mx-auto mb-1 text-purple-600 dark:text-purple-300" />
                    <span className="text-[11px] block">Parent</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      role === 'teacher'
                        ? 'border-sky-600 bg-white/70 dark:bg-white/15 backdrop-blur-md font-bold text-slate-900 dark:text-white shadow-sm'
                        : 'border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 mx-auto mb-1 text-blue-600 dark:text-blue-300" />
                    <span className="text-[11px] block">Teacher</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      role === 'admin'
                        ? 'border-sky-600 bg-white/70 dark:bg-white/15 backdrop-blur-md font-bold text-slate-900 dark:text-white shadow-sm'
                        : 'border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 mx-auto mb-1 text-amber-600 dark:text-amber-300" />
                    <span className="text-[11px] block">Admin</span>
                  </button>
                </div>
              </div>

              {/* Junior vs Senior Level category selection for Student & Parent */}
              {(role === 'student' || role === 'parent') && (
                <div className="p-3 rounded-xl bg-white/50 dark:bg-white/10 backdrop-blur-md border border-slate-300/80 dark:border-white/15">
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Category: Junior vs Senior Level
                  </label>
                  <p className="text-[11px] text-slate-700 dark:text-white mb-1.5">
                    Select Grades 8–9 for Junior Secondary (JSLE) or Grades 10–12 for Senior School Certificate.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStudentLevel('junior');
                        setGrade(9);
                        setSection('9B');
                      }}
                      className={`p-2 rounded-lg text-xs font-bold border transition-all text-left ${
                        studentLevel === 'junior'
                          ? 'border-sky-600 bg-sky-700 text-white'
                          : 'border-slate-300/80 dark:border-white/15 text-slate-900 dark:text-white'
                      }`}
                    >
                      <div className="font-extrabold">Junior Level</div>
                      <div className="text-[10px] opacity-80">Grades 8 - 9 (JSLE)</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setStudentLevel('senior');
                        setGrade(12);
                        setSection('12 Science A');
                      }}
                      className={`p-2 rounded-lg text-xs font-bold border transition-all text-left ${
                        studentLevel === 'senior'
                          ? 'border-sky-600 bg-sky-700 text-white'
                          : 'border-slate-300/80 dark:border-white/15 text-slate-900 dark:text-white'
                      }`}
                    >
                      <div className="font-extrabold">Senior Level</div>
                      <div className="text-[10px] opacity-80">Grades 10 - 12 (ECZ School Cert)</div>
                    </button>
                  </div>
                </div>
              )}

              {/* Mode Instruction Notice */}
              <div className="p-2.5 rounded-xl bg-white/55 dark:bg-white/10 backdrop-blur-md/25 border border-slate-200 dark:border-white/15 flex items-start gap-2 text-[11px] text-slate-700 dark:text-white">
                <Info className="w-3.5 h-3.5 text-slate-700 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <span>
                  Fields marked <strong className="text-red-600 dark:text-red-400">*</strong> are required. Follow the format instructions below each field before submitting.
                </span>
              </div>

              {/* Full Name */}
              <div>
                <label
                  htmlFor="auth-full-name"
                  className="block text-xs font-bold text-slate-900 dark:text-white mb-1"
                >
                  Full Name / Student Name{' '}
                  {authMode === 'register' && <span className="text-red-600 dark:text-red-400">*</span>}
                </label>
                <input
                  id="auth-full-name"
                  type="text"
                  required={authMode === 'register'}
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fullNameError) setFullNameError('');
                  }}
                  placeholder="Enter your full name"
                  aria-describedby="auth-full-name-hint"
                  className={`w-full px-3 py-2 text-xs sm:text-sm rounded-xl border bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                    fullNameError
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-slate-300/80 dark:border-white/15'
                  }`}
                />
                <p
                  id="auth-full-name-hint"
                  className="text-[11px] text-slate-600 dark:text-white mt-1"
                >
                  {FULL_NAME_FORMAT_INSTRUCTION}
                </p>
                {fullNameError && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-red-700 dark:text-red-300">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{fullNameError}</span>
                  </p>
                )}
              </div>

              {/* Email / ID */}
              <div>
                <label
                  htmlFor="auth-email-id"
                  className="block text-xs font-bold text-slate-900 dark:text-white mb-1"
                >
                  School Email or Student ID Number
                </label>
                <input
                  id="auth-email-id"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@mpatamatu.edu.zm"
                  aria-describedby="auth-email-id-hint"
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <p
                  id="auth-email-id-hint"
                  className="text-[11px] text-slate-600 dark:text-white mt-1"
                >
                  {EMAIL_OR_ID_FORMAT_INSTRUCTION}
                </p>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="auth-phone"
                  className="block text-xs font-bold text-slate-900 dark:text-white mb-1"
                >
                  Zambian Phone Number{' '}
                  {authMode === 'register' && <span className="text-red-600 dark:text-red-400">*</span>}
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="tel"
                  required={authMode === 'register'}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (phoneError) setPhoneError('');
                  }}
                  onBlur={() => {
                    if (phone.trim()) {
                      const check = validateZambianPhone(phone, false);
                      setPhoneError(check.valid ? '' : check.error || PHONE_FORMAT_INSTRUCTION);
                    }
                  }}
                  placeholder="+260973485009"
                  aria-describedby="auth-phone-hint"
                  aria-invalid={Boolean(phoneError)}
                  className={`w-full px-3 py-2 text-xs sm:text-sm rounded-xl border bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono ${
                    phoneError
                      ? 'border-red-500 dark:border-red-500'
                      : phoneCheckLive?.valid
                      ? 'border-sky-600 dark:border-sky-400'
                      : 'border-slate-300/80 dark:border-white/15'
                  }`}
                />
                <p
                  id="auth-phone-hint"
                  className="text-[11px] text-slate-600 dark:text-white mt-1"
                >
                  {PHONE_FORMAT_INSTRUCTION}
                </p>
                {phoneCheckLive?.valid && !phoneError && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-white">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Valid format ({phoneCheckLive.normalized})</span>
                  </p>
                )}
                {phoneError && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-red-700 dark:text-red-300">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{phoneError}</span>
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-bold text-slate-900 dark:text-white mb-1"
                >
                  Portal Password <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError('');
                    }}
                    placeholder="e.g. Mpatamatu@2026"
                    aria-describedby="auth-password-hint"
                    aria-invalid={Boolean(passwordError)}
                    className={`w-full pl-3 pr-10 py-2 text-xs sm:text-sm rounded-xl border bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                      passwordError
                        ? 'border-red-500 dark:border-red-500'
                        : authMode === 'register' && password && passwordEval.valid
                        ? 'border-sky-600 dark:border-sky-400'
                        : 'border-slate-300/80 dark:border-white/15'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-700 dark:text-white dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p
                  id="auth-password-hint"
                  className="text-[11px] text-slate-600 dark:text-white mt-1"
                >
                  {PASSWORD_FORMAT_INSTRUCTION}
                </p>

                {authMode === 'register' && (
                  <ul
                    aria-label="Password requirements"
                    className="mt-2 p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/25 border border-slate-300/80 dark:border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]"
                  >
                    {passwordEval.rules.map((rule) => (
                      <li
                        key={rule.id}
                        className={`flex items-center gap-1.5 font-medium ${
                          rule.met
                            ? 'text-slate-700 dark:text-white'
                            : 'text-slate-600 dark:text-white'
                        }`}
                      >
                        {rule.met ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-700 dark:text-sky-300 flex-shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-slate-600 dark:text-sky-700 flex-shrink-0" />
                        )}
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {passwordError && (
                  <p className="mt-1.5 flex items-start gap-1 text-[11px] font-semibold text-red-700 dark:text-red-300">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <span>{passwordError}</span>
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm bg-sky-700 hover:bg-sky-800 text-white shadow-md shadow-indigo-950/25 transition-all flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4 text-amber-300" />
                  <span>{authMode === 'register' ? 'Create Account & Enter Portal' : 'Sign In & Enter Portal'}</span>
                </button>
              </div>

              <div className="text-center pt-2 border-t border-slate-300/80 dark:border-white/15">
                <p className="text-[11px] text-slate-700 dark:text-sky-300">
                  Protected by Mpatamatu ICT Security &bull; Contact Rodney Bwale (+260973485009) for support.
                </p>
              </div>
            </form>

        </div>
      </div>
    </div>
  );
};
