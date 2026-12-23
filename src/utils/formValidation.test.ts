import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePhoneNumber,
  validateZambianPhone,
  evaluatePassword,
  validateEmailAddress,
} from './formValidation';

describe('formValidation', () => {
  describe('normalizePhoneNumber', () => {
    it('strips spaces, dashes, and parentheses', () => {
      assert.equal(normalizePhoneNumber('+260 97-348 (5009)'), '+260973485009');
    });
  });

  describe('validateZambianPhone', () => {
    it('accepts valid +260 followed by 9 digits', () => {
      const res = validateZambianPhone('+260973485009', true);
      assert.equal(res.valid, true);
      assert.equal(res.normalized, '+260973485009');
    });

    it('accepts formatted input with spaces and normalizes it', () => {
      const res = validateZambianPhone('+260 97 348 5009', true);
      assert.equal(res.valid, true);
      assert.equal(res.normalized, '+260973485009');
    });

    it('allows empty value when optional', () => {
      assert.equal(validateZambianPhone('', false).valid, true);
    });

    it('rejects empty value when required', () => {
      const res = validateZambianPhone('', true);
      assert.equal(res.valid, false);
      assert.match(res.error || '', /\+260/);
    });

    it('rejects missing +260 country code', () => {
      const res = validateZambianPhone('0973485009', true);
      assert.equal(res.valid, false);
      assert.match(res.error || '', /\+260/);
    });

    it('rejects wrong digit count after +260', () => {
      const shortRes = validateZambianPhone('+26097348', true);
      assert.equal(shortRes.valid, false);
      assert.match(shortRes.error || '', /9 digits/);

      const longRes = validateZambianPhone('+2609734850091', true);
      assert.equal(longRes.valid, false);
      assert.match(longRes.error || '', /9 digits/);
    });

    it('rejects letters after +260', () => {
      const res = validateZambianPhone('+26097ABC5009', true);
      assert.equal(res.valid, false);
      assert.match(res.error || '', /digits only/i);
    });
  });

  describe('evaluatePassword', () => {
    it('passes when all 5 complexity rules are satisfied', () => {
      const res = evaluatePassword('Mpatamatu2026!');
      assert.equal(res.valid, true);
      assert.equal(res.rules.every((r) => r.met), true);
      assert.equal(res.error, undefined);
    });

    it('flags empty password as invalid', () => {
      const res = evaluatePassword('');
      assert.equal(res.valid, false);
      assert.match(res.error || '', /8 characters/);
    });

    it('reports specific missing requirements', () => {
      const res = evaluatePassword('weakpass');
      assert.equal(res.valid, false);
      assert.equal(res.rules.find((r) => r.id === 'length')?.met, true);
      assert.equal(res.rules.find((r) => r.id === 'lowercase')?.met, true);
      assert.equal(res.rules.find((r) => r.id === 'uppercase')?.met, false);
      assert.equal(res.rules.find((r) => r.id === 'number')?.met, false);
      assert.equal(res.rules.find((r) => r.id === 'special')?.met, false);
      assert.match(res.error || '', /uppercase letter \(A–Z\)/);
      assert.match(res.error || '', /number/i);
      assert.match(res.error || '', /special symbol/i);
    });
  });

  describe('validateEmailAddress', () => {
    it('accepts valid email', () => {
      assert.equal(validateEmailAddress('rodneybwale@gmail.com').valid, true);
    });

    it('rejects malformed email', () => {
      assert.equal(validateEmailAddress('not-an-email').valid, false);
    });
  });
});
