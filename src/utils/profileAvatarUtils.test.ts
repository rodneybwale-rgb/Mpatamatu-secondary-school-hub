import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validatePfpFile,
  getInitials,
  buildInitialsAvatarDataUrl,
  resolveUserAvatar,
  upsertCustomAccount,
  doesUserMatchStudent,
  syncAvatarToStudents,
  applySavedUserAvatarsToStudents,
  syncUsersFromStudentAvatar,
  ensureStudentRecordForUser,
} from './profileAvatarUtils';
import { User, StudentRecord } from '../types';

const makeMockStudent = (overrides: Partial<StudentRecord> = {}): StudentRecord => ({
  id: 'std_senior_1',
  fullName: 'Natasha Musonda',
  gender: 'F',
  dob: '2008-04-12',
  level: 'senior',
  grade: 12,
  stream: '12 Science A',
  eczExamNumber: '2026/12/0118',
  parentName: 'Mr. Joseph Musonda',
  parentPhone: '+260977229104',
  parentEmail: 'jmusonda@gmail.com',
  avatar: '/initial-avatar.jpg',
  grades: [],
  attendanceRate: 98,
  attendanceHistory: [],
  clubs: [],
  conduct: 'Exemplary',
  termFeesPaid: true,
  balanceZMW: 0,
  gamification: {
    totalXp: 1500,
    level: 4,
    title: 'Scholar',
    streakDays: 5,
    assignmentsCompleted: 10,
    badges: [],
  },
  ...overrides,
});

test('validatePfpFile accepts valid image files under size limit', () => {
  assert.deepEqual(validatePfpFile({ type: 'image/png', size: 1024 * 200 }), { valid: true });
  assert.deepEqual(validatePfpFile({ type: 'image/jpeg', size: 1024 * 1024 }), { valid: true });
});

test('validatePfpFile rejects non-images and oversized files', () => {
  const nonImg = validatePfpFile({ type: 'application/pdf', size: 1024 });
  assert.equal(nonImg.valid, false);
  assert.ok(nonImg.error);

  const tooBig = validatePfpFile({ type: 'image/png', size: 6 * 1024 * 1024 });
  assert.equal(tooBig.valid, false);
  assert.ok(tooBig.error);
});

test('getInitials extracts clean initials', () => {
  assert.equal(getInitials('Mwamba Chanda'), 'MC');
  assert.equal(getInitials('Mrs. Libuku R. C.'), 'MC');
  assert.equal(getInitials('Rodney'), 'RO');
  assert.equal(getInitials('   '), 'MS');
});

test('resolveUserAvatar uses uploaded PFP when provided and falls back to initials SVG when empty', () => {
  const custom = 'data:image/png;base64,iVBORw0KGgo=';
  assert.equal(resolveUserAvatar(custom, 'Mwamba Chanda', 'student'), custom);

  const fallback = resolveUserAvatar('', 'Mwamba Chanda', 'student');
  assert.ok(fallback.startsWith('data:image/svg+xml;utf8,'));
  assert.ok(decodeURIComponent(fallback).includes('MC'));

  const defaultSvg = buildInitialsAvatarDataUrl('Bwalya Phiri', 'teacher');
  assert.ok(decodeURIComponent(defaultSvg).includes('BP'));
});

test('upsertCustomAccount inserts new user and updates existing user PFP', () => {
  const user1: User = {
    id: 'usr_1',
    name: 'Mwamba Chanda',
    email: 'mwamba@mpatamatu.edu.zm',
    phone: '+260971112233',
    role: 'student',
    avatar: 'data:image/png;base64,AAA',
    mfaEnabled: true,
    mfaVerified: true,
  };

  let list = upsertCustomAccount([], user1);
  assert.equal(list.length, 1);
  assert.equal(list[0].avatar, 'data:image/png;base64,AAA');

  const updated: User = { ...user1, avatar: 'data:image/png;base64,BBB' };
  list = upsertCustomAccount(list, updated);
  assert.equal(list.length, 1);
  assert.equal(list[0].avatar, 'data:image/png;base64,BBB');
});

test('syncAvatarToStudents updates matching student PFP when user changes PFP', () => {
  const student = makeMockStudent();
  const user: User = {
    id: 'user_student_senior',
    name: 'Natasha Musonda',
    email: 'n.musonda@student.mpatamatu.edu.zm',
    phone: '+260975618290',
    role: 'student',
    eczNumber: '2026/12/0118',
    avatar: 'data:image/png;base64,NEW_PFP',
    mfaEnabled: true,
    mfaVerified: true,
  };

  assert.equal(doesUserMatchStudent(user, student), true);
  const synced = syncAvatarToStudents([student], user);
  assert.equal(synced[0].avatar, 'data:image/png;base64,NEW_PFP');
});

test('ensureStudentRecordForUser creates a synced student record for newly registered students', () => {
  const baseStudent = makeMockStudent();
  const newStudentUser: User = {
    id: 'usr_17990001234',
    name: 'Mwamba Chanda',
    email: 'mwamba@student.mpatamatu.edu.zm',
    phone: '+260971112233',
    role: 'student',
    studentLevel: 'senior',
    grade: 12,
    section: '12 Science B',
    avatar: 'data:image/png;base64,MWAMBA_PFP',
    mfaEnabled: true,
    mfaVerified: true,
  };

  const result = ensureStudentRecordForUser([baseStudent], newStudentUser);
  assert.equal(result.students.length, 2);
  assert.equal(result.studentId, 'std_user_usr_17990001234');
  assert.equal(result.students[0].fullName, 'Mwamba Chanda');
  assert.equal(result.students[0].avatar, 'data:image/png;base64,MWAMBA_PFP');
});

test('applySavedUserAvatarsToStudents restores persisted student PFPs across reloads and syncUsersFromStudentAvatar syncs back', () => {
  const baseStudent = makeMockStudent();
  const savedUser: User = {
    id: 'user_student_senior',
    name: 'Natasha Musonda',
    email: 'n.musonda@student.mpatamatu.edu.zm',
    phone: '+260975618290',
    role: 'student',
    eczNumber: '2026/12/0118',
    avatar: 'data:image/png;base64,SAVED_PFP',
    mfaEnabled: true,
    mfaVerified: true,
  };

  const restored = applySavedUserAvatarsToStudents([baseStudent], savedUser, [savedUser]);
  assert.equal(restored[0].avatar, 'data:image/png;base64,SAVED_PFP');

  const updatedAccounts = syncUsersFromStudentAvatar([savedUser], restored[0], 'data:image/png;base64,EVOLVED');
  assert.equal(updatedAccounts[0].avatar, 'data:image/png;base64,EVOLVED');
});

