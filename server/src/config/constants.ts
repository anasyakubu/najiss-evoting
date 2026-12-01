export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ELECTION_ADMIN: 'election_admin',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ELECTION_STATUS = {
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  ACTIVE: 'active',
  PAUSED: 'paused',
  CLOSED: 'closed',
  ARCHIVED: 'archived',
} as const;

export type ElectionStatus = (typeof ELECTION_STATUS)[keyof typeof ELECTION_STATUS];

export const CANDIDATE_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
} as const;

export type CandidateStatus = (typeof CANDIDATE_STATUS)[keyof typeof CANDIDATE_STATUS];

export const FACULTY_NAME = 'NAJISS';

// Canonical NAJISS departments and the reg-number codes that map to them.
// Codes are matched case-insensitively against the middle segment of a reg number,
// e.g. CST/22/IFT/00785 -> "IFT".
export const FACULTY_DEPARTMENTS = [
  { name: 'Information Technology', codes: ['IFT'] },
  { name: 'Computer Science', codes: ['COM', 'CS', 'CSC'] },
  { name: 'Cyber Security', codes: ['CBS', 'CYB', 'CSS', 'CYS'] },
  { name: 'Software Engineering', codes: ['SWE', 'SE'] },
] as const;

export const FACULTY_DEPARTMENT_NAMES = FACULTY_DEPARTMENTS.map((d) => d.name);

export const ALL_FACULTY_CODES = FACULTY_DEPARTMENTS.flatMap((d) => d.codes);

// Reg number shape: LETTERS / DIGITS / LETTERS / DIGITS  (e.g. CST/22/IFT/00785)
export const REG_NUMBER_REGEX = /^[A-Z0-9]+(?:\/[A-Z0-9]+)+$/;

export const DEFAULT_POSITIONS = [
  "President",
  "Vice President (General Duties)",
  "Vice President (Special Duties)",
  "Secretary General",
  "Financial Secretary",
  "Treasurer",
  "Public Relations Officer I",
  "Assistant Secretary General",
  "Sports Director",
  "Social Director",
  "Welfare Director",
  "Sales Director",
  "Public Relations Officer II"
];

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB
export const MAX_CSV_BYTES = 5 * 1024 * 1024; // 5 MB
