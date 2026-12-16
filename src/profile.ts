export type LearnerRole = 'farmer' | 'student' | 'trainer' | 'curious';
export type ExperienceLevel = 'new' | 'some' | 'advanced';

export interface UserProfile {
  name: string;
  role: LearnerRole;
  division: string;
  experience: ExperienceLevel;
  readAloud: boolean;
}

export const PROFILE_KEY = 'krishiai-profile-v1';

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  role: 'curious',
  division: 'ঢাকা',
  experience: 'new',
  readAloud: true,
};

const ROLES: LearnerRole[] = ['farmer', 'student', 'trainer', 'curious'];
const EXPERIENCES: ExperienceLevel[] = ['new', 'some', 'advanced'];

function cleanName(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, 40) : '';
}

export function normalizeProfile(value: unknown): UserProfile | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<UserProfile>;
  const name = cleanName(raw.name);
  if (!name) return null;

  return {
    name,
    role: ROLES.includes(raw.role as LearnerRole) ? (raw.role as LearnerRole) : DEFAULT_PROFILE.role,
    division: typeof raw.division === 'string' && raw.division.trim() ? raw.division.slice(0, 30) : DEFAULT_PROFILE.division,
    experience: EXPERIENCES.includes(raw.experience as ExperienceLevel) ? (raw.experience as ExperienceLevel) : DEFAULT_PROFILE.experience,
    readAloud: raw.readAloud !== false,
  };
}

export function loadProfile(): UserProfile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    return raw ? normalizeProfile(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Private browsing or a blocked storage policy should not stop the game.
  }
}
