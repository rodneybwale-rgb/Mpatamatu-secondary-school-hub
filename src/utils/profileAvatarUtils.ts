import { User, UserRole, StudentRecord } from '../types';

export const MAX_PFP_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validates an uploaded profile picture file before reading/attaching it.
 */
export function validatePfpFile(file: { type: string; size: number }): {
  valid: boolean;
  error?: string;
} {
  if (!file.type || !file.type.startsWith('image/')) {
    return {
      valid: false,
      error: 'Please choose a valid image file (PNG, JPG, JPEG, WEBP, or GIF).',
    };
  }

  if (file.size > MAX_PFP_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 5 MB or smaller.',
    };
  }

  return { valid: true };
}

/**
 * Extracts 1-2 uppercase initials from a full name.
 */
export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Builds a deterministic SVG data-URL avatar from the user's initials and role
 * whenever they haven't uploaded a custom profile picture yet.
 */
export function buildInitialsAvatarDataUrl(name: string, role: UserRole = 'student'): string {
  const initials = getInitials(name);
  const palette: Record<UserRole, { bg: string; fg: string; accent: string }> = {
    student: { bg: '#1d4ed8', fg: '#ffffff', accent: '#fbbf24' },
    parent: { bg: '#4f46e5', fg: '#ffffff', accent: '#f59e0b' },
    teacher: { bg: '#1e3a8a', fg: '#ffffff', accent: '#38bdf8' },
    admin: { bg: '#0f172a', fg: '#fef3c7', accent: '#f59e0b' },
  };
  const colors = palette[role] || palette.student;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" rx="80" fill="${colors.bg}"/><circle cx="80" cy="80" r="74" fill="none" stroke="${colors.accent}" stroke-width="4" opacity="0.65"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${colors.fg}" font-family="system-ui,-apple-system,sans-serif" font-size="56" font-weight="800">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Resolves the active profile picture URL: uses the user's uploaded/added PFP
 * if present, otherwise builds a personalized initials avatar (never a random person's photo).
 */
export function resolveUserAvatar(
  customPfp: string | null | undefined,
  name: string,
  role: UserRole = 'student'
): string {
  const trimmed = (customPfp || '').trim();
  if (trimmed.length > 0) {
    return trimmed;
  }
  return buildInitialsAvatarDataUrl(name, role);
}

/**
 * Reads an image File into a compressed square-friendly Data URL via Canvas
 * (falls back to FileReader Data URL in environments without canvas).
 */
export function readImageFileAsDataUrl(file: File, maxDimension = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Empty image data.'));
        return;
      }

      if (typeof Image === 'undefined' || typeof document === 'undefined') {
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDimension / Math.max(img.width, img.height, 1));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Upserts a created or updated user account in a custom accounts list.
 */
export function upsertCustomAccount(accounts: User[], user: User): User[] {
  const exists = accounts.some((a) => a.id === user.id);
  if (exists) {
    return accounts.map((a) => (a.id === user.id ? user : a));
  }
  return [user, ...accounts];
}

/**
 * Checks whether an account User corresponds to a specific StudentRecord.
 */
export function doesUserMatchStudent(user: User, student: StudentRecord): boolean {
  if (user.id === student.id || student.id === `std_user_${user.id}`) {
    return true;
  }
  if (user.eczNumber && student.eczExamNumber && user.eczNumber.trim() === student.eczExamNumber.trim()) {
    return true;
  }
  if (user.role === 'student') {
    return user.name.trim().toLowerCase() === student.fullName.trim().toLowerCase();
  }
  return false;
}

/**
 * Propagates a User's avatar onto any matching StudentRecord in the roster.
 */
export function syncAvatarToStudents(
  students: StudentRecord[],
  user: User | null
): StudentRecord[] {
  if (!user || !user.avatar) return students;
  let changed = false;
  const updated = students.map((student) => {
    if (doesUserMatchStudent(user, student) && student.avatar !== user.avatar) {
      changed = true;
      return { ...student, avatar: user.avatar };
    }
    return student;
  });
  return changed ? updated : students;
}

/**
 * Applies saved customUsers and currentUser PFPs across the student roster on startup/reload.
 */
export function applySavedUserAvatarsToStudents(
  students: StudentRecord[],
  currentUser: User | null,
  customUsers: User[]
): StudentRecord[] {
  let nextStudents = students;
  for (const savedUser of customUsers) {
    if (savedUser.role === 'student') {
      nextStudents = ensureStudentRecordForUser(nextStudents, savedUser).students;
    } else {
      nextStudents = syncAvatarToStudents(nextStudents, savedUser);
    }
  }
  if (currentUser) {
    if (currentUser.role === 'student') {
      nextStudents = ensureStudentRecordForUser(nextStudents, currentUser).students;
    } else {
      nextStudents = syncAvatarToStudents(nextStudents, currentUser);
    }
  }
  return nextStudents;
}

/**
 * Propagates a student avatar change back to matching saved user accounts.
 */
export function syncUsersFromStudentAvatar(
  accounts: User[],
  student: StudentRecord,
  newAvatar: string
): User[] {
  let changed = false;
  const updated = accounts.map((acc) => {
    if (doesUserMatchStudent(acc, student) && acc.avatar !== newAvatar) {
      changed = true;
      return { ...acc, avatar: newAvatar };
    }
    return acc;
  });
  return changed ? updated : accounts;
}

/**
 * Ensures a signed-in or newly created student User has a matching StudentRecord
 * with their live PFP synced, returning the updated roster and matching student ID.
 */
export function ensureStudentRecordForUser(
  students: StudentRecord[],
  user: User
): { students: StudentRecord[]; studentId: string | null } {
  if (user.role !== 'student') {
    return { students: syncAvatarToStudents(students, user), studentId: null };
  }

  const existing = students.find((s) => doesUserMatchStudent(user, s));
  if (existing) {
    return {
      students: syncAvatarToStudents(students, user),
      studentId: existing.id,
    };
  }

  const targetLevel = user.studentLevel || 'senior';
  const newId = `std_user_${user.id}`;
  const year = new Date().getFullYear();
  const suffix = user.id.replace(/\D/g, '').slice(-4).padStart(4, '7');
  const gradeNum = user.grade || (targetLevel === 'junior' ? 9 : 12);

  const createdStudent: StudentRecord = {
    id: newId,
    fullName: user.name,
    gender: 'F',
    dob: '',
    level: targetLevel,
    grade: gradeNum,
    stream: user.section || (targetLevel === 'junior' ? `${gradeNum}B` : `${gradeNum} Science A`),
    eczExamNumber: user.eczNumber || `${year}/${String(gradeNum).padStart(2, '0')}/${suffix}`,
    parentName: '',
    parentPhone: user.phone || '',
    parentEmail: user.email || '',
    avatar: user.avatar,
    grades: [],
    attendanceRate: 0,
    attendanceHistory: [],
    clubs: [],
    conduct: 'Good',
    termFeesPaid: false,
    balanceZMW: 0,
    gamification: {
      totalXp: 0,
      level: 1,
      title: 'Scholar Apprentice',
      streakDays: 0,
      assignmentsCompleted: 0,
      badges: [],
    },
  };

  return {
    students: [createdStudent, ...students],
    studentId: newId,
  };
}

