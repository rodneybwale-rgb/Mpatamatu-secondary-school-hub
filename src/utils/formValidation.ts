export interface FieldValidationResult {
  valid: boolean;
  error?: string;
}

export interface PhoneValidationResult extends FieldValidationResult {
  normalized: string;
}

export interface PasswordRuleStatus {
  id: 'length' | 'uppercase' | 'lowercase' | 'number' | 'special';
  label: string;
  met: boolean;
}

export interface PasswordEvaluation {
  valid: boolean;
  rules: PasswordRuleStatus[];
  error?: string;
}

export const PHONE_FORMAT_INSTRUCTION =
  'Required format: +260 followed by 9 digits, no spaces (e.g. +260973485009).';

export const PASSWORD_FORMAT_INSTRUCTION =
  'Required format: at least 8 characters with uppercase (A–Z), lowercase (a–z), a number (0–9), and a symbol (!@#$%).';

export const EMAIL_OR_ID_FORMAT_INSTRUCTION =
  'Format: school/personal email (name@mpatamatu.edu.zm) or ECZ Candidate No. (YYYY/GG/XXXX).';

export const FULL_NAME_FORMAT_INSTRUCTION =
  'Format: first and last name as shown on official school records (letters only).';

export const PFP_FORMAT_INSTRUCTION =
  'Accepted formats: PNG, JPG, WebP, or GIF (max 5 MB). Square headshot recommended.';

export const EMAIL_FORMAT_INSTRUCTION =
  'Required format: valid email address (e.g. yourname@gmail.com).';

export const ZAMBIAN_PHONE_REGEX = /^\+260\d{9}$/;

/**
 * Strips whitespace, hyphens, and parentheses from a phone string.
 */
export function normalizePhoneNumber(input: string): string {
  return input.replace(/[\s\-()]/g, '');
}

/**
 * Validates a Zambian international phone number in +260XXXXXXXXX format.
 */
export function validateZambianPhone(
  input: string,
  required = false
): PhoneValidationResult {
  const normalized = normalizePhoneNumber(input.trim());

  if (!normalized) {
    if (required) {
      return {
        valid: false,
        normalized,
        error: `Phone number is required. ${PHONE_FORMAT_INSTRUCTION}`,
      };
    }
    return { valid: true, normalized: '' };
  }

  if (!normalized.startsWith('+260')) {
    return {
      valid: false,
      normalized,
      error: 'Phone number must start with the Zambia country code +260 (e.g. +260973485009).',
    };
  }

  const digitsAfterCode = normalized.slice(4);
  if (!/^\d+$/.test(digitsAfterCode)) {
    return {
      valid: false,
      normalized,
      error: 'Use digits only after +260 (no letters or extra symbols).',
    };
  }

  if (digitsAfterCode.length !== 9) {
    return {
      valid: false,
      normalized,
      error: `Enter exactly 9 digits after +260 (currently ${digitsAfterCode.length}). Example: +260973485009.`,
    };
  }

  return { valid: true, normalized };
}

/**
 * Evaluates a password against every portal complexity requirement.
 */
export function evaluatePassword(password: string): PasswordEvaluation {
  const rules: PasswordRuleStatus[] = [
    {
      id: 'length',
      label: 'At least 8 characters',
      met: password.length >= 8,
    },
    {
      id: 'uppercase',
      label: 'One uppercase letter (A–Z)',
      met: /[A-Z]/.test(password),
    },
    {
      id: 'lowercase',
      label: 'One lowercase letter (a–z)',
      met: /[a-z]/.test(password),
    },
    {
      id: 'number',
      label: 'One number (0–9)',
      met: /\d/.test(password),
    },
    {
      id: 'special',
      label: 'One special symbol (!@#$%^&*...)',
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const unmet = rules.filter((r) => !r.met);
  if (unmet.length === 0) {
    return { valid: true, rules };
  }

  if (!password) {
    return {
      valid: false,
      rules,
      error: `Password is required. ${PASSWORD_FORMAT_INSTRUCTION}`,
    };
  }

  const errorLabels: Record<PasswordRuleStatus['id'], string> = {
    length: 'at least 8 characters',
    uppercase: 'one uppercase letter (A–Z)',
    lowercase: 'one lowercase letter (a–z)',
    number: 'one number (0–9)',
    special: 'one special symbol (!@#$%^&*...)',
  };

  return {
    valid: false,
    rules,
    error: `Password must also include: ${unmet.map((r) => errorLabels[r.id]).join(', ')}.`,
  };
}

/**
 * Validates an email address format.
 */
export function validateEmailAddress(
  input: string,
  required = true
): FieldValidationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return required
      ? { valid: false, error: `Email is required. ${EMAIL_FORMAT_INSTRUCTION}` }
      : { valid: true };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return {
      valid: false,
      error: 'Enter a valid email address with "@" and a domain (e.g. yourname@gmail.com).',
    };
  }

  return { valid: true };
}
