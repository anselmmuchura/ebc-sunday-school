'use client';

import React, { Suspense, useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldAlert,
  Calendar,
  UserCheck,
  UserPlus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Info,
  Lock,
  Unlock,
  Copy,
  Check,
  Trash2,
  Plus,
  Phone,
  Heart,
  Filter,
  X,
  Search,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';

/* START TYPES & INTERFACES */
export type Gender = 'Male' | 'Female';
export type ShiftCategory = '9am' | '10am' | 'support';
export type PolicyType = 'nursery_female_only' | 'two_adult_class' | 'single_any';
export type ViewMode = 'volunteer' | 'coordinator';
export type CalendarScope = 'month' | 'year';
export type ShiftFilter = 'all' | 'open' | '9am' | '10am' | 'support';
export type BadgeTone = 'slate' | 'amber' | 'emerald' | 'rose' | 'stone';

export interface RoleSlot {
  id: string;
  title: string;
  roleType: string;
}

export interface RoleGroup {
  id: string;
  name: string;
  time: string;
  category: ShiftCategory;
  policyType: PolicyType;
  description: string;
  slots: RoleSlot[];
}

export interface DirectoryVolunteer {
  id: string;
  fullName: string;
  phone: string;
  gender: Gender;
  spouseName: string;
  approved: boolean;
}

export interface SwapNote {
  id: string;
  sundayDate: string;
  substituteName: string;
  reason?: string;
}

export interface VolunteerAssignment {
  id: string;
  fullName: string;
  phone: string;
  gender: Gender;
  spouseName: string;
  notes?: string;
  signedUpAt: string;
  swaps: SwapNote[];
}

export type MonthAssignments = Record<string, VolunteerAssignment>;
export type ScheduleData = Record<string, MonthAssignments>;

export interface SignupModalState {
  group: RoleGroup;
  slot: RoleSlot;
}

export interface AddNoteModalState {
  group: RoleGroup;
  slot: RoleSlot;
  volunteer: VolunteerAssignment;
}

export interface DeregisterModalState {
  group: RoleGroup;
  slot: RoleSlot;
  volunteer: VolunteerAssignment;
}

export interface DeleteNoteModalState {
  group: RoleGroup;
  slot: RoleSlot;
  volunteer: VolunteerAssignment;
}

export interface SwapModalState {
  group: RoleGroup;
  slot: RoleSlot;
  volunteer: VolunteerAssignment;
}

export interface ValidationParams {
  fullName: string;
  phone: string;
  gender: Gender;
  spouseName: string;
  group: RoleGroup;
  slotId: string;
  monthAssignments: MonthAssignments;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface ComplianceStatus {
  status: 'empty' | 'action_needed' | 'compliant';
  label: string;
  detail: string;
}

interface ScheduleApiGetResponse {
  schedule?: ScheduleData;
  directory?: DirectoryVolunteer[];
  error?: string;
}

interface ScheduleApiPostResponse {
  ok?: boolean;
  error?: string;
}

/* END TYPES & INTERFACES */

/* START CONSTANTS & MINISTRY CONFIGURATION (24 ROLES TOTAL) */
const MONTH_NAMES: readonly string[] = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS: readonly string[] = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const AVAILABLE_YEARS: readonly number[] = [2027];
const COORDINATOR_PIN = '2001';
const PHONE_FORMAT_REGEX = /^(?:\+[1-9]\d{6,14}|0\d{9})$/;

const ROLE_GROUPS: RoleGroup[] = [
  {
    id: 'reg-desk',
    name: 'Registration Desk',
    time: '8:45 AM – 12:15 PM',
    category: 'support',
    policyType: 'single_any',
    description: 'Welcome families, check in children, and guide visitors.',
    slots: [{ id: 'reg-desk-1', title: 'Registration Coordinator', roleType: 'Coordinator' }],
  },
  {
    id: 'nursery-9am',
    name: 'Nursery 9 - 10AM',
    time: '9:00 AM – 10:00 AM',
    category: '9am',
    policyType: 'nursery_female_only',
    description: 'Infant & toddler care (0–2 Years). Female volunteers only per Policy #2.',
    slots: [{ id: 'nursery-9am-1', title: 'Nursery Caregiver', roleType: 'Caregiver' }],
  },
  {
    id: '3-6-9am',
    name: '3 - 6 Yrs 9 - 10AM',
    time: '9:00 AM – 10:00 AM',
    category: '9am',
    policyType: 'two_adult_class',
    description: 'During AM Class. Requires Two-Adult Rule compliance.',
    slots: [
      { id: '3-6-9am-teacher', title: 'Teacher', roleType: 'Teacher' },
      { id: '3-6-9am-asst', title: 'Assistant', roleType: 'Assistant' },
    ],
  },
  {
    id: '7-11-9am',
    name: '7 - 11 Yrs 9 - 10AM',
    time: '9:00 AM – 10:00 AM',
    category: '9am',
    policyType: 'two_adult_class',
    description: 'During AM Class. Requires Two-Adult Rule compliance.',
    slots: [
      { id: '7-11-9am-teacher', title: 'Teacher', roleType: 'Teacher' },
      { id: '7-11-9am-asst', title: 'Assistant', roleType: 'Assistant' },
    ],
  },
  {
    id: 'praise-time',
    name: 'Praise Time',
    time: '9:55 AM – 10:30 AM',
    category: '10am',
    policyType: 'single_any',
    description: 'Lead children’s worship songs based on the New City Catechism Questions.',
    slots: [{ id: 'praise-time-1', title: 'Praise Time Leader', roleType: 'Leader' }],
  },
  {
    id: 'nursery-10am',
    name: 'Nursery 10AM - 12',
    time: '10:00 AM – 12:00 PM',
    category: '10am',
    policyType: 'nursery_female_only',
    description: 'Main service nursery care. Female volunteers only per Policy #2.',
    slots: [
      { id: 'nursery-10am-teacher', title: 'Lead Caregiver', roleType: 'Teacher' },
      { id: 'nursery-10am-asst1', title: 'Assistant 1', roleType: 'Assistant' },
      { id: 'nursery-10am-asst2', title: 'Assistant 2', roleType: 'Assistant' },
    ],
  },
  {
    id: '3-4-10am',
    name: '3 - 4 Yrs 10AM - 12',
    time: '10:00 AM – 12:00 PM',
    category: '10am',
    policyType: 'two_adult_class',
    description: 'During the service. Requires Two-Adult Rule (mixed-gender & non-spouses).',
    slots: [
      { id: '3-4-10am-teacher', title: 'Teacher', roleType: 'Teacher' },
      { id: '3-4-10am-asst1', title: 'Assistant 1', roleType: 'Assistant' },
      { id: '3-4-10am-asst2', title: 'Assistant 2', roleType: 'Assistant' },
    ],
  },
  {
    id: '5-6-10am',
    name: '5 - 6 Yrs 10AM - 12',
    time: '10:00 AM – 12:00 PM',
    category: '10am',
    policyType: 'two_adult_class',
    description: 'During the service. Requires Two-Adult Rule (mixed-gender & non-spouses).',
    slots: [
      { id: '5-6-10am-teacher', title: 'Teacher', roleType: 'Teacher' },
      { id: '5-6-10am-asst1', title: 'Assistant 1', roleType: 'Assistant' },
      { id: '5-6-10am-asst2', title: 'Assistant 2', roleType: 'Assistant' },
    ],
  },
  {
    id: '7-8-10am',
    name: '7 - 8 Yrs 10AM - 12',
    time: '10:00 AM – 12:00 PM',
    category: '10am',
    policyType: 'two_adult_class',
    description: 'During the service. Requires Two-Adult Rule (mixed-gender & non-spouses).',
    slots: [
      { id: '7-8-10am-teacher', title: 'Teacher', roleType: 'Teacher' },
      { id: '7-8-10am-asst1', title: 'Assistant 1', roleType: 'Assistant' },
      { id: '7-8-10am-asst2', title: 'Assistant 2', roleType: 'Assistant' },
    ],
  },
  {
    id: '9-11-10am',
    name: '9 - 11 Yrs 10AM - 12',
    time: '10:00 AM – 12:00 PM',
    category: '10am',
    policyType: 'two_adult_class',
    description: 'During the service. Requires Two-Adult Rule (mixed-gender & non-spouses).',
    slots: [
      { id: '9-11-10am-teacher', title: 'Teacher', roleType: 'Teacher' },
      { id: '9-11-10am-asst1', title: 'Assistant 1', roleType: 'Assistant' },
      { id: '9-11-10am-asst2', title: 'Assistant 2', roleType: 'Assistant' },
    ],
  },
  {
    id: 'hall-monitor',
    name: 'Hall Monitor',
    time: '9:00 AM – 12:00 PM',
    category: 'support',
    policyType: 'two_adult_class',
    description: 'Supervise hallways and accompany children during bathroom breaks.',
    slots: [{ id: 'hall-monitor-1', title: 'Hall Monitor 1', roleType: 'Monitor' }],
  },
  {
    id: 'afternoon-minder',
    name: 'Afternoon Service Minder',
    time: '1:30 PM – 3:00 PM',
    category: 'support',
    policyType: 'single_any',
    description: 'Supervise children remaining during the afternoon service.',
    slots: [{ id: 'afternoon-minder-1', title: 'Afternoon Minder', roleType: 'Minder' }],
  },
];

const TOTAL_ROLES_COUNT = ROLE_GROUPS.reduce((sum, group) => sum + group.slots.length, 0);

// ============================================================================
// DATE & SAFEGUARDING HELPER FUNCTIONS
// ============================================================================

function getSundaysInMonth(year: number, monthIndex: number): Date[] {
  const sundays: Date[] = [];
  const date = new Date(year, monthIndex, 1);
  while (date.getMonth() === monthIndex) {
    if (date.getDay() === 0) {
      sundays.push(new Date(date));
    }
    date.setDate(date.getDate() + 1);
  }
  return sundays;
}

function formatSundayDayNumbers(year: number, monthIndex: number): string {
  const sundays = getSundaysInMonth(year, monthIndex);
  return sundays.map((d) => d.getDate()).join(' · ');
}

function formatSundayOptions(year: number, monthIndex: number): string[] {
  const sundays = getSundaysInMonth(year, monthIndex);
  const shortMonth = SHORT_MONTHS[monthIndex] ?? '';
  return sundays.map((d) => `Sun, ${shortMonth} ${d.getDate()}`);
}

function getMonthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

function getMonthStatusLabel(
  year: number,
  filledCount: number
): { label: string; tone: BadgeTone } {
  if (year < 2027) {
    return { label: 'Archived', tone: 'stone' };
  }
  if (filledCount === TOTAL_ROLES_COUNT) {
    return { label: 'Complete', tone: 'emerald' };
  }
  if (filledCount > 0) {
    return { label: 'In Progress', tone: 'amber' };
  }
  return { label: 'Open', tone: 'slate' };
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizePhone(phone: string): string {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

function getGroupCompliance(
  group: RoleGroup,
  monthAssignments: MonthAssignments
): ComplianceStatus {
  const assignedVolunteers: VolunteerAssignment[] = group.slots
    .map((slot) => monthAssignments[slot.id])
    .filter((v): v is VolunteerAssignment => Boolean(v));

  if (assignedVolunteers.length === 0) {
    return {
      status: 'empty',
      label: 'Open',
      detail: 'No volunteers signed up yet',
    };
  }

  if (group.policyType === 'single_any') {
    return {
      status: 'compliant',
      label: 'Filled',
      detail: 'Role covered for this month',
    };
  }

  if (group.policyType === 'nursery_female_only') {
    const hasMale = assignedVolunteers.some((v) => v.gender === 'Male');
    if (hasMale) {
      return {
        status: 'action_needed',
        label: 'Policy Alert',
        detail: 'Nursery care requires female volunteers only (Point #2)',
      };
    }
    return {
      status: 'compliant',
      label: 'Nursery Compliant',
      detail: `${assignedVolunteers.length} of ${group.slots.length} female caregiver(s) assigned`,
    };
  }

  if (assignedVolunteers.length < 2) {
    const existingGender = assignedVolunteers[0]?.gender;
    const neededGender = existingGender === 'Male' ? 'Female' : 'Male';
    return {
      status: 'action_needed',
      label: 'Needs 2nd Adult',
      detail: `Add at least 1 more non-spouse volunteer (${neededGender} needed for mixed-gender balance)`,
    };
  }

  for (let i = 0; i < assignedVolunteers.length; i++) {
    for (let j = i + 1; j < assignedVolunteers.length; j++) {
      const a = assignedVolunteers[i];
      const b = assignedVolunteers[j];
      const aSpouse = normalizeName(a.spouseName);
      const bSpouse = normalizeName(b.spouseName);
      if (
        (aSpouse && aSpouse === normalizeName(b.fullName)) ||
        (bSpouse && bSpouse === normalizeName(a.fullName))
      ) {
        return {
          status: 'action_needed',
          label: 'Spouse Rule Alert',
          detail: `${a.fullName} & ${b.fullName} are married and cannot satisfy Two-Adult Rule together`,
        };
      }
    }
  }

  const hasMale = assignedVolunteers.some((v) => v.gender === 'Male');
  const hasFemale = assignedVolunteers.some((v) => v.gender === 'Female');

  if (!hasFemale) {
    return {
      status: 'action_needed',
      label: 'Needs Female Volunteer',
      detail: 'Two-Adult Rule requires at least 1 female volunteer',
    };
  }

  if (!hasMale) {
    return {
      status: 'action_needed',
      label: 'Needs Male Volunteer',
      detail: 'Mixed-gender classes require at least 1 male & 1 female volunteer',
    };
  }

  return {
    status: 'compliant',
    label: 'Two-Adult Compliant',
    detail: 'Mixed-gender & non-spouse requirements met',
  };
}

function validateSignup({
  fullName,
  phone,
  gender,
  spouseName,
  group,
  slotId,
  monthAssignments,
}: ValidationParams): ValidationResult {
  const cleanName = fullName.trim();
  const cleanPhone = normalizePhone(phone);
  const cleanSpouse = spouseName.trim();

  if (!cleanName) {
    return { valid: false, error: 'Please enter the volunteer’s full name.' };
  }
  if (!PHONE_FORMAT_REGEX.test(cleanPhone)) {
    return {
      valid: false,
      error:
        'Please enter a valid local (07xxxxxxxx) or international (+2547xxxxxxxx) phone number',
    };
  }

  const normName = normalizeName(cleanName);
  const normSpouse = normalizeName(cleanSpouse);

  if (normSpouse && normSpouse === normName) {
    return { valid: false, error: 'Spouse name cannot be the same as the volunteer name.' };
  }

  for (const [existingSlotId, existingVol] of Object.entries(monthAssignments)) {
    if (existingSlotId !== slotId && normalizeName(existingVol.fullName) === normName) {
      const existingGroup = ROLE_GROUPS.find((g) =>
        g.slots.some((s) => s.id === existingSlotId)
      );
      return {
        valid: false,
        error: `${cleanName} is already signed up for "${
          existingGroup ? existingGroup.name : 'another role'
        }" this month. Volunteers serve only one role per month.`,
      };
    }
  }

  if (group.policyType === 'nursery_female_only' && gender !== 'Female') {
    return {
      valid: false,
      error:
        'Child Safeguarding Policy (Point #2): Male volunteers are not allowed to serve in the Nursery area.',
    };
  }

  if (group.policyType === 'two_adult_class') {
    const otherVolunteers: VolunteerAssignment[] = group.slots
      .filter((s) => s.id !== slotId)
      .map((s) => monthAssignments[s.id])
      .filter((v): v is VolunteerAssignment => Boolean(v));

    for (const other of otherVolunteers) {
      const otherNorm = normalizeName(other.fullName);
      const otherSpouseNorm = normalizeName(other.spouseName);
      if (
        (normSpouse && normSpouse === otherNorm) ||
        (otherSpouseNorm && otherSpouseNorm === normName)
      ) {
        return {
          valid: false,
          error: `Two-Adult Rule (Point #1): ${cleanName} and ${other.fullName} are married to each other and cannot satisfy the Two-Adult Rule in the same class.`,
        };
      }
    }

    if (otherVolunteers.length === group.slots.length - 1) {
      const combinedGenders: Gender[] = [...otherVolunteers.map((v) => v.gender), gender];
      const hasFemale = combinedGenders.includes('Female');
      const hasMale = combinedGenders.includes('Male');

      if (!hasFemale) {
        return {
          valid: false,
          error:
            'Two-Adult Rule (Point #1): This class already has male volunteer(s). The final open spot must be filled by a Female volunteer to satisfy the Two-Adult Rule.',
        };
      }
      if (!hasMale) {
        return {
          valid: false,
          error:
            'Two-Adult Rule (Point #1): For mixed-gender children’s classes, at least one Male and one Female volunteer are required. Please sign up a Male volunteer for the final spot or join a class with an open spot.',
        };
      }
    }
  }

  return { valid: true };
}

// ============================================================================
// INNER PAGE COMPONENT (READS ?year= & ?month= QUERY PARAMS & SCROLLS TO ROSTER)
// ============================================================================

function SundaySchoolScheduleContent() {
  const searchParams = useSearchParams();
  const rosterSectionRef = useRef<HTMLElement | null>(null);
  const hasScrolledForParamsRef = useRef<boolean>(false);

  // Navigation & View States (Defaults to January 2027, synced with ?year= & ?month=)
  const [viewMode] = useState<ViewMode>('volunteer');
  const [calendarScope, setCalendarScope] = useState<CalendarScope>('month');
  const [selectedYear, setSelectedYear] = useState<number>(2027);
  const [selectedMonth, setSelectedMonth] = useState<number>(0); // 0 = Jan ... 11 = Dec
  const [policyExpanded, setPolicyExpanded] = useState<boolean>(true);

useEffect(() => {
    const yearParam = searchParams.get('year');
    const monthParam = searchParams.get('month');
    let appliedParam = false;

    if (yearParam) {
      const parsedYear = Number.parseInt(yearParam, 10);
      if (!Number.isNaN(parsedYear) && parsedYear >= 2020 && parsedYear <= 2100) {
        setSelectedYear(parsedYear);
        appliedParam = true;
      }
    }

    if (monthParam) {
      const parsedMonth = Number.parseInt(monthParam, 10);
      if (!Number.isNaN(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12) {
        setSelectedMonth(parsedMonth - 1);
        setCalendarScope('month');
        appliedParam = true;
      }
    }

    if (!appliedParam || hasScrolledForParamsRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      const el = rosterSectionRef.current;
      if (!el) return;

      hasScrolledForParamsRef.current = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Fallback in case a custom scroll container or CSS rule blocks smooth scrollIntoView
      window.setTimeout(() => {
        const rect = el.getBoundingClientRect();
        if (rect.top > 120) {
          window.scrollTo({
            top: window.scrollY + rect.top - 24,
            behavior: 'auto',
          });
        }
      }, 450);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [searchParams]);

  // Filters
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Database State (Starts completely blank)
  const [schedule, setSchedule] = useState<ScheduleData>({});
  const [directory, setDirectory] = useState<DirectoryVolunteer[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [dbError, setDbError] = useState<string | null>(null);

  // Coordinator Auth State
  const [coordinatorUnlocked, setCoordinatorUnlocked] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  // Signup Modal State
  const [signupModal, setSignupModal] = useState<SignupModalState | null>(null);
  const [selectedDirectoryId, setSelectedDirectoryId] = useState<string>('custom');
  const [directorySearch, setDirectorySearch] = useState<string>('');
  const [formFullName, setFormFullName] = useState<string>('');
  const [formPhone, setFormPhone] = useState<string>('');
  const [formGender, setFormGender] = useState<Gender>('Female');
  const [formSpouseName, setFormSpouseName] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');
  const [formApprovedConfirmed, setFormApprovedConfirmed] = useState<boolean>(true);
  const [formError, setFormError] = useState<string>('');

  // Add / Edit Note Modal State (Volunteer phone verification)
  const [addNoteModal, setAddNoteModal] = useState<AddNoteModalState | null>(null);
  const [addNotePhone, setAddNotePhone] = useState<string>('');
  const [addNoteText, setAddNoteText] = useState<string>('');
  const [addNoteError, setAddNoteError] = useState<string>('');

  // Deregister Modal State (Volunteer & Coordinator)
  const [deregisterModal, setDeregisterModal] = useState<DeregisterModalState | null>(null);
  const [deregisterPhone, setDeregisterPhone] = useState<string>('');
  const [deregisterError, setDeregisterError] = useState<string>('');

  // Delete Note Modal State (Phone verification)
  const [deleteNoteModal, setDeleteNoteModal] = useState<DeleteNoteModalState | null>(null);
  const [deleteNotePhone, setDeleteNotePhone] = useState<string>('');
  const [deleteNoteError, setDeleteNoteError] = useState<string>('');

  // Swap / Step-in Modal State (Coordinator)
  const [swapModal, setSwapModal] = useState<SwapModalState | null>(null);
  const [swapSunday, setSwapSunday] = useState<string>('');
  const [swapSubstitute, setSwapSubstitute] = useState<string>('');
  const [swapReason, setSwapReason] = useState<string>('');
  const [swapError, setSwapError] = useState<string>('');

  // Directory Modal State (Coordinator)
  const [directoryModalOpen, setDirectoryModalOpen] = useState<boolean>(false);
  const [dirName, setDirName] = useState<string>('');
  const [dirPhone, setDirPhone] = useState<string>('');
  const [dirGender, setDirGender] = useState<Gender>('Female');
  const [dirSpouse, setDirSpouse] = useState<string>('');
  const [dirError, setDirError] = useState<string>('');

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Load live schedule & directory from Postgres
  const loadFromDatabase = useCallback(async (silent = false) => {
    if (!silent) setIsSyncing(true);
    try {
      const res = await fetch('/api/schedule', { cache: 'no-store' });
      const data = (await res.json()) as ScheduleApiGetResponse;
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load database.');
      }
      setSchedule(data.schedule ?? {});
      setDirectory(data.directory ?? []);
      setDbError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to connect to database.';
      setDbError(message);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    loadFromDatabase(true);
  }, [loadFromDatabase]);

  // Current Month Key & Assignments
  const activeMonthKey = getMonthKey(selectedYear, selectedMonth);
  const activeMonthAssignments: MonthAssignments = useMemo(
    () => schedule[activeMonthKey] ?? {},
    [schedule, activeMonthKey]
  );

  const filledCount = useMemo(
    () => Object.keys(activeMonthAssignments).length,
    [activeMonthAssignments]
  );

  const progressPercent = Math.round((filledCount / TOTAL_ROLES_COUNT) * 100);
  const sundayNumbersText = useMemo(
    () => formatSundayDayNumbers(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );
  const sundayDropdownOptions = useMemo(
    () => formatSundayOptions(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  // Filtered Role Groups
  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ROLE_GROUPS.filter((group) => {
      if (shiftFilter === '9am' && group.category !== '9am') return false;
      if (shiftFilter === '10am' && group.category !== '10am') return false;
      if (shiftFilter === 'support' && group.category !== 'support') return false;
      if (shiftFilter === 'open') {
        const hasOpenSlot = group.slots.some((s) => !activeMonthAssignments[s.id]);
        if (!hasOpenSlot) return false;
      }
      if (q) {
        const matchesGroup =
          group.name.toLowerCase().includes(q) || group.description.toLowerCase().includes(q);
        const matchesVolunteer = group.slots.some((s) => {
          const vol = activeMonthAssignments[s.id];
          return vol
            ? vol.fullName.toLowerCase().includes(q) ||
                Boolean(vol.notes && vol.notes.toLowerCase().includes(q))
            : false;
        });
        if (!matchesGroup && !matchesVolunteer) return false;
      }
      return true;
    });
  }, [shiftFilter, searchQuery, activeMonthAssignments]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleOpenMonthFromYear = (mIndex: number) => {
    setSelectedMonth(mIndex);
    setCalendarScope('month');
  };

  const openSignupModal = (group: RoleGroup, slot: RoleSlot) => {
    setSignupModal({ group, slot });
    setSelectedDirectoryId('custom');
    setDirectorySearch('');
    setFormFullName('');
    setFormPhone('');
    setFormGender('Female');
    setFormSpouseName('');
    setFormNotes('');
    setFormApprovedConfirmed(true);
    setFormError('');
  };

  const handleSelectDirectoryVolunteer = (volunteer: DirectoryVolunteer) => {
    setSelectedDirectoryId(volunteer.id);
    setDirectorySearch(volunteer.fullName);
    setFormError('');
    setFormFullName(volunteer.fullName);
    setFormPhone(volunteer.phone);
    setFormGender(volunteer.gender);
    setFormSpouseName(volunteer.spouseName);
    setFormApprovedConfirmed(true);
  };

  const handleClearDirectorySelection = () => {
    setSelectedDirectoryId('custom');
    setDirectorySearch('');
    setFormError('');
    setFormFullName('');
    setFormPhone('');
    setFormSpouseName('');
  };

  const handleSignupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!signupModal || isSaving) return;

    if (!formApprovedConfirmed) {
      setFormError('Please confirm that you are an approved Children’s Ministry volunteer.');
      return;
    }

    const cleanPhone = normalizePhone(formPhone);

    const validation = validateSignup({
      fullName: formFullName,
      phone: cleanPhone,
      gender: formGender,
      spouseName: formSpouseName,
      group: signupModal.group,
      slotId: signupModal.slot.id,
      monthAssignments: activeMonthAssignments,
    });

    if (!validation.valid) {
      setFormError(validation.error ?? 'Unable to complete signup.');
      return;
    }

    setIsSaving(true);
    setFormError('');
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'signup',
          monthKey: activeMonthKey,
          slotId: signupModal.slot.id,
          fullName: formFullName.trim(),
          phone: cleanPhone,
          gender: formGender,
          spouseName: formSpouseName.trim(),
          notes: formNotes.trim(),
        }),
      });
      const data = (await res.json()) as ScheduleApiPostResponse;
      if (!res.ok) {
        setFormError(data.error || 'Could not save signup.');
        await loadFromDatabase(true);
        return;
      }

      await loadFromDatabase(true);
      showToast(
        `${formFullName.trim()} signed up for ${signupModal.group.name} (${signupModal.slot.title})!`
      );
      setSignupModal(null);
    } catch {
      setFormError('Network error saving signup. Please check your connection and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const openAddNoteModal = (
    group: RoleGroup,
    slot: RoleSlot,
    volunteer: VolunteerAssignment
  ) => {
    setAddNoteModal({ group, slot, volunteer });
    setAddNotePhone('');
    setAddNoteText(volunteer.notes ?? '');
    setAddNoteError('');
  };

  const handleAddNoteSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!addNoteModal || isSaving) return;

    const cleanPhone = normalizePhone(addNotePhone);
    if (!PHONE_FORMAT_REGEX.test(cleanPhone)) {
      setAddNoteError(
        'Please enter your phone number in the format 07xxxxxxxx or +2547xxxxxxxx.'
      );
      return;
    }

    if (normalizePhone(addNoteModal.volunteer.phone) !== cleanPhone) {
      setAddNoteError('Phone number does not match the number registered for this volunteer.');
      return;
    }

    setIsSaving(true);
    setAddNoteError('');
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_notes',
          monthKey: activeMonthKey,
          slotId: addNoteModal.slot.id,
          phone: cleanPhone,
          notes: addNoteText.trim(),
        }),
      });
      const data = (await res.json()) as ScheduleApiPostResponse;
      if (!res.ok) {
        setAddNoteError(data.error || 'Could not save note.');
        return;
      }

      const volName = addNoteModal.volunteer.fullName;
      setAddNoteModal(null);
      await loadFromDatabase(true);
      showToast(`Saved note for ${volName}.`);
    } catch {
      setAddNoteError('Network error while saving note. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const openDeregisterModal = (
    group: RoleGroup,
    slot: RoleSlot,
    volunteer: VolunteerAssignment
  ) => {
    setDeregisterModal({ group, slot, volunteer });
    setDeregisterPhone('');
    setDeregisterError('');
  };

  const handleDeregisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!deregisterModal || isSaving) return;

    const cleanPhone = normalizePhone(deregisterPhone);
    if (!PHONE_FORMAT_REGEX.test(cleanPhone)) {
      setDeregisterError(
        'Please enter your phone number in the format 07xxxxxxxx or +2547xxxxxxxx.'
      );
      return;
    }

    if (normalizePhone(deregisterModal.volunteer.phone) !== cleanPhone) {
      setDeregisterError(
        'Phone number does not match the number registered for this volunteer.'
      );
      return;
    }

    setIsSaving(true);
    setDeregisterError('');
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'remove_assignment',
          monthKey: activeMonthKey,
          slotId: deregisterModal.slot.id,
          phone: cleanPhone,
        }),
      });
      const data = (await res.json()) as ScheduleApiPostResponse;
      if (!res.ok) {
        setDeregisterError(data.error || 'Could not deregister volunteer.');
        return;
      }

      const removedName = deregisterModal.volunteer.fullName;
      const groupName = deregisterModal.group.name;
      const slotTitle = deregisterModal.slot.title;
      setDeregisterModal(null);
      await loadFromDatabase(true);
      showToast(`${removedName} deregistered from ${groupName} (${slotTitle}). Role is now open.`);
    } catch {
      setDeregisterError('Network error while deregistering. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const openDeleteNoteModal = (
    group: RoleGroup,
    slot: RoleSlot,
    volunteer: VolunteerAssignment
  ) => {
    setDeleteNoteModal({ group, slot, volunteer });
    setDeleteNotePhone('');
    setDeleteNoteError('');
  };

  const handleDeleteNoteSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!deleteNoteModal || isSaving) return;

    const cleanPhone = normalizePhone(deleteNotePhone);
    if (!PHONE_FORMAT_REGEX.test(cleanPhone)) {
      setDeleteNoteError(
        'Please enter your phone number in the format 07xxxxxxxx or +2547xxxxxxxx.'
      );
      return;
    }

    if (normalizePhone(deleteNoteModal.volunteer.phone) !== cleanPhone) {
      setDeleteNoteError('Phone number does not match the number registered for this volunteer.');
      return;
    }

    setIsSaving(true);
    setDeleteNoteError('');
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_note',
          monthKey: activeMonthKey,
          slotId: deleteNoteModal.slot.id,
          phone: cleanPhone,
        }),
      });
      const data = (await res.json()) as ScheduleApiPostResponse;
      if (!res.ok) {
        setDeleteNoteError(data.error || 'Could not delete note.');
        return;
      }

      const volName = deleteNoteModal.volunteer.fullName;
      setDeleteNoteModal(null);
      await loadFromDatabase(true);
      showToast(`Deleted note for ${volName}.`);
    } catch {
      setDeleteNoteError('Network error while deleting note. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNoteCoordinator = async (
    group: RoleGroup,
    slot: RoleSlot,
    volunteerName: string
  ) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_note',
          monthKey: activeMonthKey,
          slotId: slot.id,
          coordinatorOverride: true,
        }),
      });
      if (res.ok) {
        await loadFromDatabase(true);
        showToast(`Deleted note for ${volunteerName} (${group.name} · ${slot.title}).`);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveAssignment = async (
    group: RoleGroup,
    slot: RoleSlot,
    volunteerName: string
  ) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'remove_assignment',
          monthKey: activeMonthKey,
          slotId: slot.id,
          coordinatorOverride: true,
        }),
      });
      if (res.ok) {
        await loadFromDatabase(true);
        showToast(`Removed ${volunteerName} from ${group.name} (${slot.title}).`);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const openSwapModal = (group: RoleGroup, slot: RoleSlot, volunteer: VolunteerAssignment) => {
    setSwapModal({ group, slot, volunteer });
    setSwapSunday(sundayDropdownOptions[0] ?? '1st Sunday');
    setSwapSubstitute('');
    setSwapReason('');
    setSwapError('');
  };

  const handleSwapSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!swapModal || isSaving) return;

    if (!swapSunday) {
      setSwapError('Please select which Sunday the volunteer is unavailable.');
      return;
    }
    if (!swapSubstitute.trim()) {
      setSwapError('Please enter the name of the volunteer stepping in.');
      return;
    }

    setIsSaving(true);
    setSwapError('');
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_swap',
          monthKey: activeMonthKey,
          slotId: swapModal.slot.id,
          sundayDate: swapSunday,
          substituteName: swapSubstitute.trim(),
          reason: swapReason.trim(),
        }),
      });
      const data = (await res.json()) as ScheduleApiPostResponse;
      if (!res.ok) {
        setSwapError(data.error || 'Could not save step-in note.');
        return;
      }

      await loadFromDatabase(true);
      showToast(`Added Sunday step-in note for ${swapModal.volunteer.fullName}.`);
      setSwapModal(null);
    } catch {
      setSwapError('Network error saving note. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSwap = async (swapId: string) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_swap',
          swapId,
        }),
      });
      if (res.ok) {
        await loadFromDatabase(true);
        showToast('Removed Sunday step-in note.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddDirectoryVolunteer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    const cleanPhone = normalizePhone(dirPhone);
    if (!dirName.trim() || !cleanPhone) {
      setDirError('Full name and phone number are required.');
      return;
    }
    if (!PHONE_FORMAT_REGEX.test(cleanPhone)) {
      setDirError('Phone number must be in the format 07xxxxxxxx or +2547xxxxxxxx.');
      return;
    }

    setIsSaving(true);
    setDirError('');
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_directory',
          fullName: dirName.trim(),
          phone: cleanPhone,
          gender: dirGender,
          spouseName: dirSpouse.trim(),
        }),
      });
      const data = (await res.json()) as ScheduleApiPostResponse;
      if (!res.ok) {
        setDirError(data.error || 'Could not add volunteer.');
        return;
      }

      const addedName = dirName.trim();
      setDirName('');
      setDirPhone('');
      setDirSpouse('');
      await loadFromDatabase(true);
      showToast(`${addedName} added to Approved Volunteers Directory.`);
    } catch {
      setDirError('Network error adding volunteer.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyWhatsappSummary = async () => {
    const monthTitle = `${MONTH_NAMES[selectedMonth]} ${selectedYear}`;
    const lines: string[] = [
      `*EMMANUEL BAPTIST CHURCH — CHILDREN'S MINISTRY*`,
      `*Sunday School Volunteer Roster: ${monthTitle}*`,
      `Sundays: ${sundayNumbersText}`,
      `Coverage: ${filledCount} of ${TOTAL_ROLES_COUNT} roles filled`,
      ``,
    ];

    const openRolesList: string[] = [];

    for (const group of ROLE_GROUPS) {
      lines.push(`*${group.name}* (${group.time})`);
      for (const slot of group.slots) {
        const vol = activeMonthAssignments[slot.id];
        if (vol) {
          let line = `• ${slot.title}: ${vol.fullName}`;
          const noteParts: string[] = [];
          if (vol.notes) {
            noteParts.push(vol.notes);
          }
          if (vol.swaps.length > 0) {
            const swapNotes = vol.swaps
              .map((sw) => `${sw.sundayDate} → ${sw.substituteName} stepping in`)
              .join('; ');
            noteParts.push(swapNotes);
          }
          if (noteParts.length > 0) {
            line += ` _(Note: ${noteParts.join(' | ')})_`;
          }
          lines.push(line);
        } else {
          lines.push(`• ${slot.title}: _[OPEN SPOT]_`);
          openRolesList.push(`${group.name} (${slot.title})`);
        }
      }
      lines.push(``);
    }

    if (openRolesList.length > 0) {
      lines.push(`*Open Roles Still Needed (${openRolesList.length}):*`);
      openRolesList.forEach((item) => lines.push(`- ${item}`));
      lines.push(``);
    }

    lines.push(
      `_Note: All volunteers serve every Sunday of the month. Please coordinate swaps in the group if away on a specific Sunday._`
    );

    const summaryText = lines.join('\n');
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedWhatsapp(true);
      showToast('WhatsApp roster summary copied to clipboard!');
      setTimeout(() => setCopiedWhatsapp(false), 2500);
    } catch {
      showToast('Could not access clipboard automatically. Please check browser permissions.');
    }
  };

  const handleCoordinatorUnlock = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pinInput.trim() === COORDINATOR_PIN) {
      setCoordinatorUnlocked(true);
      setPinError('');
      setPinInput('');
      showToast('Coordinator mode unlocked.');
    } else {
      setPinError('Incorrect PIN!');
    }
  };

  const renderToneBadge = (tone: BadgeTone, text: string) => {
    const styles: Record<BadgeTone, string> = {
      slate: 'bg-stone-100 text-stone-700 border-stone-200',
      amber: 'bg-amber-100 text-amber-900 border-amber-300',
      emerald: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      rose: 'bg-rose-100 text-rose-900 border-rose-300',
      stone: 'bg-stone-200 text-stone-700 border-stone-300',
    };
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[tone]}`}
      >
        {text}
      </span>
    );
  };

  const directoryOptions = useMemo(() => {
    if (!signupModal) return [];
    return directory
      .filter((d) =>
        signupModal.group.policyType === 'nursery_female_only' ? d.gender === 'Female' : true
      )
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [directory, signupModal]);

  const filteredDirectoryResults = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    if (!q) return directoryOptions;
    return directoryOptions.filter(
      (d) =>
        d.fullName.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q) ||
        d.spouseName.toLowerCase().includes(q)
    );
  }, [directoryOptions, directorySearch]);

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
      {/* Top Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-stone-900 text-white px-4 py-3 rounded-xl shadow-xl border border-stone-700 flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Database Connection Warning Banner */}
      {dbError && (
        <div className="bg-rose-900 text-rose-50 px-4 py-3 text-sm border-b border-rose-700">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-start sm:items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5 sm:mt-0" />
              <div>
                <strong className="font-semibold">Database Connection Required:</strong> {dbError}
              </div>
            </div>
            <button
              type="button"
              onClick={() => loadFromDatabase(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-800 hover:bg-rose-700 text-xs font-semibold text-white self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* Sticky Ministry Header */}
      <header className="z-30 bg-white/95 backdrop-blur border-b border-stone-200 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 py-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Brand Title */}
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Emmanuel Baptist Church · Children’s Ministry</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-stone-900 mt-0.5">
                Sunday School Volunteer Schedule
              </h1>
            </div>

            {/* Right Controls: Live Sync + Ministry Hub */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => loadFromDatabase(false)}
                title="Refresh live schedule from Neon Postgres"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Live DB'}</span>
              </button>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Ministry Hub</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* ================================================================== */}
        {/* 2. CHILD SAFEGUARDING POLICY — POINTS TO NOTE                      */}
        {/* ================================================================== */}
        <section className="bg-amber-50/95 border-2 border-amber-300 rounded-2xl shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setPolicyExpanded((prev) => !prev)}
            className="w-full px-4 sm:px-5 py-3.5 bg-amber-100/80 border-b border-amber-200 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-900 shrink-0" />
              <span className="font-bold text-sm sm:text-base text-amber-950">
                Child Safeguarding Policy
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900 bg-amber-200/70 px-2.5 py-1 rounded-full">
              {policyExpanded ? (
                <>
                  Hide <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Read Policy <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </span>
          </button>

          {policyExpanded && (
            <div className="p-4 sm:p-5 text-xs sm:text-sm text-amber-950 space-y-2 leading-relaxed">
              <p className="font-bold tracking-wide uppercase text-amber-900">POINTS TO NOTE:</p>
              <p>
                <strong>1. Two Adult Rule:</strong> At least two approved Volunteers and/or
                Employees will be present at activities involving children. Two adults who are
                married to each other do not satisfy the Two Adult Rule. For activities involving
                children of mixed gender, there should be at least one female and one male
                volunteer to satisfy the two-adult rule. For activities involving girls-only
                children, at least one volunteer should be female to satisfy the two-adult rule.
              </p>
              <p>
                <strong>2. Nursery Area:</strong> Neither young (16-18 years) nor adult, male
                person is ordinarily allowed to be involved in activities in the nursery area (0-6
                months’ children).
              </p>
              <p>
                <strong>3. Exceptions include;</strong>
              </p>
              <ul className="pl-4 space-y-1">
                <li>
                  when the presence is required for purposes of sign-in or sign-off for the child
                  to the adult responsible for the nursery care.
                </li>
                <li>
                  when the presence is required for purposes of attending to the child at the
                  request of the adult responsible for the nursery care.
                </li>
                <li>a bonafide emergency</li>
              </ul>
              <div className="pt-2 mt-2 border-t border-amber-200/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-amber-900">
                <span>• Commitment: Atleast 2 Sundays in your chosen month</span>
                <span>• Limit: 1 role per volunteer per month</span>
              </div>
            </div>
          )}
        </section>

        {/* Month / Year Navigator & Progress Card */}
        <section
          ref={rosterSectionRef}
          className="scroll-mt-6 bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-2xs space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Scope Toggle (Month vs Year Overview) */}
              <div className="inline-flex rounded-xl bg-stone-100 p-1 border border-stone-200">
                <button
                  type="button"
                  onClick={() => setCalendarScope('month')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    calendarScope === 'month'
                      ? 'bg-white text-stone-900 shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Month Roster
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarScope('year')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    calendarScope === 'year'
                      ? 'bg-white text-stone-900 shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Year Overview ({selectedYear})
                </button>
              </div>

              {/* Year Selector */}
              <select
                aria-label="Select Year"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm font-semibold text-stone-800"
              >
                {AVAILABLE_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>

              {/* Month Selector */}
              {calendarScope === 'month' && (
                <select
                  aria-label="Select Month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm font-semibold text-stone-800"
                >
                  {MONTH_NAMES.map((mName, idx) => (
                    <option key={mName} value={idx}>
                      {mName} {selectedYear}
                    </option>
                  ))}
                </select>
              )}

              {renderToneBadge(
                getMonthStatusLabel(selectedYear, filledCount).tone,
                getMonthStatusLabel(selectedYear, filledCount).label
              )}
            </div>

            {/* Sundays & Role Coverage Summary */}
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-950 border border-amber-200 font-medium">
                <Calendar className="w-4 h-4 text-amber-800" />
                <span>
                  Sundays ({MONTH_NAMES[selectedMonth]}): <strong>{sundayNumbersText}</strong>
                </span>
              </div>
              <div className="font-bold text-stone-800">
                {filledCount} / {TOTAL_ROLES_COUNT} Roles Filled ({progressPercent}%)
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </section>

        {/* YEAR OVERVIEW MODE */}
        {calendarScope === 'year' ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">
                {selectedYear} Annual Ministry Overview
              </h2>
              <span className="text-xs text-stone-600">
                Click any month to open its {TOTAL_ROLES_COUNT}-role roster
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MONTH_NAMES.map((mName, idx) => {
                const key = getMonthKey(selectedYear, idx);
                const mAssigns = schedule[key] ?? {};
                const count = Object.keys(mAssigns).length;
                const status = getMonthStatusLabel(selectedYear, count);
                const pct = Math.round((count / TOTAL_ROLES_COUNT) * 100);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleOpenMonthFromYear(idx)}
                    className="text-left bg-white hover:bg-stone-50 rounded-2xl border border-stone-200 p-4 shadow-2xs transition flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-stone-900">
                          {mName} {selectedYear}
                        </h3>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Sundays: {formatSundayDayNumbers(selectedYear, idx)}
                        </p>
                      </div>
                      {renderToneBadge(status.tone, status.label)}
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-semibold text-stone-700 mb-1">
                        <span>
                          {count} / {TOTAL_ROLES_COUNT} roles
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <>
            {/* COORDINATOR PANEL (When Coordinator View is Active) */}
            {viewMode === 'coordinator' && (
              <section className="bg-white rounded-2xl border border-amber-300 p-4 sm:p-5 shadow-2xs space-y-4">
                {!coordinatorUnlocked ? (
                  <form
                    onSubmit={handleCoordinatorUnlock}
                    className="flex flex-col sm:flex-row sm:items-end gap-3"
                  >
                    <div className="flex-1">
                      <label className="flex items-center gap-1.5 text-sm font-bold text-stone-900 mb-1">
                        <Lock className="w-4 h-4 text-amber-800" />
                        <span>Coordinator PIN Required</span>
                      </label>
                      <input
                        type="password"
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        placeholder="Enter coordinator PIN"
                        className="w-full sm:w-60 px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      {pinError && (
                        <p className="text-xs font-semibold text-rose-700 mt-1">{pinError}</p>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-sm font-semibold"
                    >
                      <Unlock className="w-4 h-4" />
                      <span>Unlock Coordinator Tools</span>
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>
                        Coordinator Mode Active — {MONTH_NAMES[selectedMonth]} {selectedYear}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDirError('');
                          setDirectoryModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Approved Directory ({directory.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyWhatsappSummary}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                      >
                        {copiedWhatsapp ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied Summary</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy WhatsApp Summary</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setCoordinatorUnlocked(false)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Lock</span>
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Search & Shift Filter Bar */}
            <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `All Roles (${TOTAL_ROLES_COUNT})` },
                    { id: 'open', label: 'Open Spots' },
                    { id: '9am', label: '9:00 AM Session' },
                    { id: '10am', label: '10:00 AM Session' },
                    { id: 'support', label: 'Support & Registration' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setShiftFilter(tab.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      shiftFilter === tab.id
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <Filter className="w-3 h-3" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search class or volunteer..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-stone-300 text-xs sm:text-sm"
                />
              </div>
            </section>

            {/* Role Groups Grid */}
            {isLoading ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-500">
                Loading {MONTH_NAMES[selectedMonth]} {selectedYear} schedule from the Database...
              </div>
            ) : filteredGroups.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-500">
                No role groups match your current filter or search.
              </div>
            ) : (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredGroups.map((group) => {
                  const compliance = getGroupCompliance(group, activeMonthAssignments);
                  const badgeTone: BadgeTone =
                    compliance.status === 'compliant'
                      ? 'emerald'
                      : compliance.status === 'action_needed'
                        ? 'amber'
                        : 'slate';

                  return (
                    <div
                      key={group.id}
                      className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-4"
                    >
                      <div>
                        {/* Group Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h2 className="text-base font-bold text-stone-900">{group.name}</h2>
                            <p className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 mt-0.5">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{group.time}</span>
                            </p>
                          </div>
                          {renderToneBadge(badgeTone, compliance.label)}
                        </div>

                        <p className="text-xs text-stone-600 mt-2">{group.description}</p>

                        {compliance.status !== 'empty' && (
                          <p
                            className={`text-xs mt-1.5 font-medium ${
                              compliance.status === 'action_needed'
                                ? 'text-amber-900'
                                : 'text-emerald-800'
                            }`}
                          >
                            {compliance.detail}
                          </p>
                        )}

                        {/* Slots List */}
                        <div className="mt-4 space-y-2.5">
                          {group.slots.map((slot) => {
                            const assignedVol = activeMonthAssignments[slot.id];

                            return (
                              <div
                                key={slot.id}
                                className={`rounded-xl border p-3 ${
                                  assignedVol
                                    ? 'bg-emerald-50/50 border-emerald-200'
                                    : 'bg-stone-50 border-dashed border-stone-300'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold uppercase tracking-wide text-stone-600">
                                    {slot.title}
                                  </span>
                                  {assignedVol && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
                                      <UserCheck className="w-3.5 h-3.5" />
                                      <span>Assigned</span>
                                    </span>
                                  )}
                                </div>

                                {assignedVol ? (
                                  <div className="mt-1.5 space-y-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span className="text-sm font-bold text-stone-900">
                                            {assignedVol.fullName}
                                          </span>
                                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600 font-medium">
                                            {assignedVol.gender}
                                          </span>
                                          {assignedVol.spouseName && (
                                            <span className="inline-flex items-center gap-1 text-[11px] text-stone-500">
                                              <Heart className="w-3 h-3 text-rose-500" />
                                              Spouse: {assignedVol.spouseName}
                                            </span>
                                          )}
                                        </div>
                                        <span className="inline-flex items-center gap-1 text-xs text-stone-600 mt-0.5">
                                          <Phone className="w-3 h-3" />
                                          {assignedVol.phone}
                                        </span>
                                      </div>

                                      <div className="flex flex-col items-end gap-1 shrink-0">
                                        <button
                                          type="button"
                                          disabled={isSaving}
                                          onClick={() =>
                                            openDeregisterModal(group, slot, assignedVol)
                                          }
                                          className="text-xs font-semibold text-rose-700 hover:text-rose-900 hover:underline disabled:opacity-50"
                                        >
                                          Deregister
                                        </button>

                                        {!assignedVol.notes && (
                                          <button
                                            type="button"
                                            disabled={isSaving}
                                            onClick={() =>
                                              openAddNoteModal(group, slot, assignedVol)
                                            }
                                            className="text-xs font-semibold text-amber-900 hover:text-amber-950 hover:underline disabled:opacity-50"
                                          >
                                            Add Note
                                          </button>
                                        )}

                                        {viewMode === 'coordinator' && coordinatorUnlocked && (
                                          <button
                                            type="button"
                                            disabled={isSaving}
                                            onClick={() =>
                                              handleRemoveAssignment(
                                                group,
                                                slot,
                                                assignedVol.fullName
                                              )
                                            }
                                            title="Coordinator direct remove"
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-rose-700 disabled:opacity-50"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>Remove</span>
                                          </button>
                                        )}
                                      </div>
                                    </div>

                                    {assignedVol.notes && (
                                      <div className="flex items-start justify-between gap-2 text-xs bg-amber-50 text-amber-950 px-2.5 py-1.5 rounded-lg border border-amber-200">
                                        <span>
                                          <strong>Volunteer Note:</strong> {assignedVol.notes}
                                        </span>
                                        <div className="flex items-center gap-2 shrink-0">
                                          <button
                                            type="button"
                                            disabled={isSaving}
                                            onClick={() =>
                                              openAddNoteModal(group, slot, assignedVol)
                                            }
                                            className="font-semibold text-amber-900 hover:text-amber-950 hover:underline disabled:opacity-50"
                                          >
                                            Edit Note
                                          </button>
                                          <button
                                            type="button"
                                            disabled={isSaving}
                                            onClick={() =>
                                              openDeleteNoteModal(group, slot, assignedVol)
                                            }
                                            className="font-semibold text-rose-700 hover:text-rose-900 hover:underline disabled:opacity-50"
                                          >
                                            Delete Note
                                          </button>
                                          {viewMode === 'coordinator' && coordinatorUnlocked && (
                                            <button
                                              type="button"
                                              disabled={isSaving}
                                              onClick={() =>
                                                handleDeleteNoteCoordinator(
                                                  group,
                                                  slot,
                                                  assignedVol.fullName
                                                )
                                              }
                                              title="Coordinator direct delete note"
                                              className="font-semibold text-stone-600 hover:text-rose-700 disabled:opacity-50"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    )}

                                    {viewMode === 'coordinator' && coordinatorUnlocked && (
                                      <div className="flex items-center justify-between gap-2 text-xs text-stone-600 pt-0.5">
                                        <button
                                          type="button"
                                          onClick={() => openSwapModal(group, slot, assignedVol)}
                                          className="inline-flex items-center gap-1 font-semibold text-amber-900 hover:underline"
                                        >
                                          <Plus className="w-3 h-3" />
                                          <span>Add Sunday Step-In Note</span>
                                        </button>
                                      </div>
                                    )}

                                    {/* Swap / Step-in Notes */}
                                    {assignedVol.swaps.length > 0 && (
                                      <div className="mt-2 pt-2 border-t border-emerald-200/80 space-y-1">
                                        {assignedVol.swaps.map((sw) => (
                                          <div
                                            key={sw.id}
                                            className="flex items-center justify-between gap-2 text-xs bg-amber-50 text-amber-950 px-2.5 py-1.5 rounded-lg border border-amber-200"
                                          >
                                            <span>
                                              <strong>{sw.sundayDate}</strong>: {sw.substituteName}{' '}
                                              stepping in
                                              {sw.reason ? ` (${sw.reason})` : ''}
                                            </span>
                                            {viewMode === 'coordinator' && coordinatorUnlocked && (
                                              <button
                                                type="button"
                                                onClick={() => handleDeleteSwap(sw.id)}
                                                className="text-rose-700 hover:text-rose-900"
                                                title="Delete note"
                                              >
                                                <X className="w-3.5 h-3.5" />
                                              </button>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="text-xs text-stone-500 italic">
                                      Open spot for {MONTH_NAMES[selectedMonth]} {selectedYear}
                                    </span>
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() => openSignupModal(group, slot)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-800 text-white text-xs font-semibold transition disabled:opacity-50"
                                    >
                                      <UserPlus className="w-3.5 h-3.5" />
                                      <span>Sign Up</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </section>
            )}
          </>
        )}
      </main>

      {/* ===================================================================== */}
      {/* SIGNUP MODAL                                                          */}
      {/* ===================================================================== */}
      {signupModal && (
        <div className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  {MONTH_NAMES[selectedMonth]} {selectedYear} · {signupModal.group.time}
                </p>
                <h3 className="text-lg font-extrabold text-stone-900 mt-0.5">
                  Sign Up: {signupModal.group.name}
                </h3>
                <p className="text-xs text-stone-600">Role: {signupModal.slot.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSignupModal(null)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {signupModal.group.policyType === 'nursery_female_only' && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
                <Info className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>
                  Nursery roles are restricted to <strong>Female</strong> volunteers per Child
                  Safeguarding Policy #2.
                </span>
              </div>
            )}

            {formError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              {directoryOptions.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-stone-700">
                      Quick-Fill from Approved Directory (Search)
                    </label>
                    {selectedDirectoryId !== 'custom' && (
                      <button
                        type="button"
                        onClick={handleClearDirectorySelection}
                        className="text-[11px] font-semibold text-amber-900 hover:underline"
                      >
                        Clear selection
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={directorySearch}
                      onChange={(e) => {
                        setDirectorySearch(e.target.value);
                        if (selectedDirectoryId !== 'custom') {
                          setSelectedDirectoryId('custom');
                        }
                      }}
                      placeholder="Search approved volunteer by name or phone..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                    />
                  </div>

                  {directorySearch.trim().length > 0 && selectedDirectoryId === 'custom' && (
                    <div className="max-h-36 overflow-y-auto rounded-xl border border-stone-200 bg-stone-50 divide-y divide-stone-200/70">
                      {filteredDirectoryResults.length === 0 ? (
                        <p className="px-3 py-2 text-xs text-stone-500 italic">
                          No matching approved volunteer found. You can still type details below.
                        </p>
                      ) : (
                        filteredDirectoryResults.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => handleSelectDirectoryVolunteer(d)}
                            className="w-full px-3 py-2 text-left hover:bg-amber-50 transition flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span className="font-bold text-stone-900">{d.fullName}</span>
                              <span className="text-stone-500 ml-1.5">({d.gender})</span>
                            </div>
                            <span className="font-mono text-stone-600">{d.phone}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formFullName}
                  onChange={(e) => setFormFullName(e.target.value)}
                  placeholder="e.g. Faith Wanjiku"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={13}
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="07xxxxxxxx"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Gender *</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as Gender)}
                    disabled={signupModal.group.policyType === 'nursery_female_only'}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-sm disabled:bg-stone-100"
                  >
                    <option value="Female">Female</option>
                    {signupModal.group.policyType !== 'nursery_female_only' && (
                      <option value="Male">Male</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Spouse Name (optional — for Two-Adult Rule check)
                </label>
                <input
                  type="text"
                  value={formSpouseName}
                  onChange={(e) => setFormSpouseName(e.target.value)}
                  placeholder="Enter spouse’s full name if married"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Notes / Unavailable Sundays (optional)
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder={`e.g. Cannot make ${sundayDropdownOptions[0] ?? '2nd Sunday'} — out of town`}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
                <p className="text-[11px] text-stone-500 mt-1">
                  Share any Sunday you cannot make or availability notes for the Coordinator.
                </p>
              </div>

              <label className="flex items-start gap-2 text-xs text-stone-700 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formApprovedConfirmed}
                  onChange={(e) => setFormApprovedConfirmed(e.target.checked)}
                  className="mt-0.5 rounded border-stone-300"
                />
                <span>
                  I confirm that I am an approved Children’s Ministry Volunteer and have signed the
                  EBC Child Protection Policy document.
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSignupModal(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Confirm Sign Up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ADD / EDIT NOTE PHONE VERIFICATION POPUP                              */}
      {/* ===================================================================== */}
      {addNoteModal && (
        <div className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  {addNoteModal.volunteer.notes ? 'Edit Note' : 'Add Note'} —{' '}
                  {addNoteModal.volunteer.fullName}
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  {addNoteModal.group.name} · {addNoteModal.slot.title} (
                  {MONTH_NAMES[selectedMonth]} {selectedYear})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddNoteModal(null)}
                className="p-1 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-700">
              Enter the phone number (
              <span className="font-mono font-semibold">07xxxxxxxx</span> or{' '}
              <span className="font-mono font-semibold">+2547xxxxxxxx</span>) used during signup to
              save your note.
            </p>

            {addNoteError && (
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>{addNoteError}</span>
              </div>
            )}

            <form onSubmit={handleAddNoteSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  required
                  value={addNotePhone}
                  onChange={(e) => setAddNotePhone(e.target.value)}
                  placeholder="07xxxxxxxx"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Notes / Unavailable Sundays
                </label>
                <textarea
                  rows={3}
                  value={addNoteText}
                  onChange={(e) => setAddNoteText(e.target.value)}
                  placeholder={`e.g. Cannot make ${sundayDropdownOptions[0] ?? '2nd Sunday'} — out of town`}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAddNoteModal(null)}
                  className="px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-3.5 py-2 rounded-xl bg-amber-900 hover:bg-amber-800 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* DELETE NOTE PHONE VERIFICATION POPUP                                  */}
      {/* ===================================================================== */}
      {deleteNoteModal && (
        <div className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  Delete Note — {deleteNoteModal.volunteer.fullName}
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  {deleteNoteModal.group.name} · {deleteNoteModal.slot.title} (
                  {MONTH_NAMES[selectedMonth]} {selectedYear})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteNoteModal(null)}
                className="p-1 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-700">
              Enter the phone number (
              <span className="font-mono font-semibold">07xxxxxxxx</span> or{' '}
              <span className="font-mono font-semibold">+2547xxxxxxxx</span>) used during signup to
              delete this note while keeping the role assignment.
            </p>

            {deleteNoteError && (
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>{deleteNoteError}</span>
              </div>
            )}

            <form onSubmit={handleDeleteNoteSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  required
                  value={deleteNotePhone}
                  onChange={(e) => setDeleteNotePhone(e.target.value)}
                  placeholder="07xxxxxxxx"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteNoteModal(null)}
                  className="px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {isSaving ? 'Deleting...' : 'Delete Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* DEREGISTER PHONE VERIFICATION POPUP                                   */}
      {/* ===================================================================== */}
      {deregisterModal && (
        <div className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  Deregister {deregisterModal.volunteer.fullName}
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  {deregisterModal.group.name} · {deregisterModal.slot.title} (
                  {MONTH_NAMES[selectedMonth]} {selectedYear})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeregisterModal(null)}
                className="p-1 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-700">
              Enter the phone number (
              <span className="font-mono font-semibold">07xxxxxxxx</span> or{' '}
              <span className="font-mono font-semibold">+2547xxxxxxxx</span>) used during signup to
              remove this name and reopen the role.
            </p>

            {deregisterError && (
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>{deregisterError}</span>
              </div>
            )}

            <form onSubmit={handleDeregisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  required
                  value={deregisterPhone}
                  onChange={(e) => setDeregisterPhone(e.target.value)}
                  placeholder="07xxxxxxxx"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeregisterModal(null)}
                  className="px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {isSaving ? 'Removing...' : 'Deregister'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* COORDINATOR STEP-IN / SWAP NOTE MODAL                                 */}
      {/* ===================================================================== */}
      {swapModal && (
        <div className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-stone-900">
                  Sunday Step-In Note: {swapModal.volunteer.fullName}
                </h3>
                <p className="text-xs text-stone-600">
                  {swapModal.group.name} · {swapModal.slot.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSwapModal(null)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {swapError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-900">
                {swapError}
              </div>
            )}

            <form onSubmit={handleSwapSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Sunday Date *
                </label>
                <select
                  value={swapSunday}
                  onChange={(e) => setSwapSunday(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                >
                  {sundayDropdownOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Volunteer Stepping In *
                </label>
                <input
                  type="text"
                  required
                  value={swapSubstitute}
                  onChange={(e) => setSwapSubstitute(e.target.value)}
                  placeholder="Substitute volunteer full name"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Reason (optional)
                </label>
                <input
                  type="text"
                  value={swapReason}
                  onChange={(e) => setSwapReason(e.target.value)}
                  placeholder="e.g. Out of town / family event"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSwapModal(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* COORDINATOR APPROVED DIRECTORY MODAL                                  */}
      {/* ===================================================================== */}
      {directoryModalOpen && (
        <div className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-stone-900">
                  Approved Volunteers Directory
                </h3>
                <p className="text-xs text-stone-600">
                  Manage approved volunteers and spouse pairings for safeguarding checks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDirectoryModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {dirError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-900">
                {dirError}
              </div>
            )}

            <form
              onSubmit={handleAddDirectoryVolunteer}
              className="space-y-3 border-b border-stone-200 pb-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={dirName}
                  onChange={(e) => setDirName(e.target.value)}
                  placeholder="Full Name *"
                  className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  required
                  value={dirPhone}
                  onChange={(e) => setDirPhone(e.target.value)}
                  placeholder="07xxxxxxxx *"
                  className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                <select
                  value={dirGender}
                  onChange={(e) => setDirGender(e.target.value as Gender)}
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
                <input
                  type="text"
                  value={dirSpouse}
                  onChange={(e) => setDirSpouse(e.target.value)}
                  placeholder="Spouse Name (optional)"
                  className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Adding...' : 'Add to Directory'}</span>
              </button>
            </form>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Saved Volunteers ({directory.length})
              </h4>
              {directory.length === 0 ? (
                <p className="text-xs text-stone-500 italic">No volunteers in directory yet.</p>
              ) : (
                <ul className="divide-y divide-stone-100">
                  {directory.map((d) => (
                    <li
                      key={d.id}
                      className="py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-stone-900">{d.fullName}</span>
                        <span className="text-stone-500 ml-2">
                          {d.gender} · {d.phone}
                        </span>
                      </div>
                      {d.spouseName && (
                        <span className="text-stone-500">Spouse: {d.spouseName}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SundaySchoolSchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F4EF] text-stone-700 p-8 text-center text-sm">
          Loading volunteer schedule...
        </div>
      }
    >
      <SundaySchoolScheduleContent />
    </Suspense>
  );
}