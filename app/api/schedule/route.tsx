 'use client';

import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  Calendar,
  Users,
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
  History,
  Phone,
  Heart,
  Filter,
  X,
  Search,
  UserCog,
  CalendarDays,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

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
  signedUpAt: string;
  swaps: SwapNote[];
}

export type MonthAssignments = Record<string, VolunteerAssignment>;
export type ScheduleData = Record<string, MonthAssignments>;

export interface SignupModalState {
  group: RoleGroup;
  slot: RoleSlot;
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

// ============================================================================
// CONSTANTS & MINISTRY CONFIGURATION (25 ROLES TOTAL)
// ============================================================================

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

const AVAILABLE_YEARS: readonly number[] = [2026, 2027];
const COORDINATOR_PIN = '1234';

const ROLE_GROUPS: RoleGroup[] = [
  {
    id: 'reg-desk',
    name: 'Registration Desk',
    time: '8:45 AM – 10:15 AM',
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
    description: 'Infant & toddler care (0–6 months). Female volunteers only per Policy #2.',
    slots: [{ id: 'nursery-9am-1', title: 'Nursery Caregiver', roleType: 'Caregiver' }],
  },
  {
    id: '3-6-9am',
    name: '3 - 6 Yrs 9 - 10AM',
    time: '9:00 AM – 10:00 AM',
    category: '9am',
    policyType: 'two_adult_class',
    description: 'First service early childhood class. Requires Two-Adult Rule compliance.',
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
    description: 'First service elementary class. Requires Two-Adult Rule compliance.',
    slots: [
      { id: '7-11-9am-teacher', title: 'Teacher', roleType: 'Teacher' },
      { id: '7-11-9am-asst', title: 'Assistant', roleType: 'Assistant' },
    ],
  },
  {
    id: 'praise-time',
    name: 'Praise Time',
    time: '9:45 AM – 10:15 AM',
    category: 'support',
    policyType: 'single_any',
    description: 'Lead children’s worship songs and memory verse actions.',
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
    description: 'Preschool class. Requires Two-Adult Rule (mixed-gender & non-spouses).',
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
    description: 'Kindergarten class. Requires Two-Adult Rule (mixed-gender & non-spouses).',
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
    description: 'Lower primary class. Requires Two-Adult Rule (mixed-gender & non-spouses).',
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
    description: 'Pre-teen class. Requires Two-Adult Rule (mixed-gender & non-spouses).',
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
    slots: [
      { id: 'hall-monitor-1', title: 'Hall Monitor 1', roleType: 'Monitor' },
      { id: 'hall-monitor-2', title: 'Hall Monitor 2', roleType: 'Monitor' },
    ],
  },
  {
    id: 'afternoon-minder',
    name: 'Afternoon Service Minder',
    time: '12:00 PM – 2:00 PM',
    category: 'support',
    policyType: 'single_any',
    description: 'Supervise children remaining during the afternoon service.',
    slots: [{ id: 'afternoon-minder-1', title: 'Afternoon Minder', roleType: 'Minder' }],
  },
];

const TOTAL_ROLES_COUNT = ROLE_GROUPS.reduce((sum, group) => sum + group.slots.length, 0); // 25

// ============================================================================
// INITIAL APPROVED DIRECTORY & SAMPLE HISTORICAL/ACTIVE DATA
// ============================================================================

const INITIAL_DIRECTORY: DirectoryVolunteer[] = [
  { id: 'dir-1', fullName: 'Grace Wanjiku', phone: '+254 712 340 101', gender: 'Female', spouseName: '', approved: true },
  { id: 'dir-2', fullName: 'Peter Ochieng', phone: '+254 722 411 202', gender: 'Male', spouseName: 'Ruth Mutua', approved: true },
  { id: 'dir-3', fullName: 'Ruth Mutua', phone: '+254 723 411 203', gender: 'Female', spouseName: 'Peter Ochieng', approved: true },
  { id: 'dir-4', fullName: 'David Kamau', phone: '+254 733 512 304', gender: 'Male', spouseName: '', approved: true },
  { id: 'dir-5', fullName: 'Faith Njeri', phone: '+254 701 613 405', gender: 'Female', spouseName: '', approved: true },
  { id: 'dir-6', fullName: 'Samuel Kiprop', phone: '+254 714 714 506', gender: 'Male', spouseName: 'Esther Chebet', approved: true },
  { id: 'dir-7', fullName: 'Esther Chebet', phone: '+254 715 714 507', gender: 'Female', spouseName: 'Samuel Kiprop', approved: true },
  { id: 'dir-8', fullName: 'Miriam Achieng', phone: '+254 720 815 608', gender: 'Female', spouseName: '', approved: true },
  { id: 'dir-9', fullName: 'Daniel Mwangi', phone: '+254 725 916 709', gender: 'Male', spouseName: '', approved: true },
  { id: 'dir-10', fullName: 'Hannah Ndungu', phone: '+254 711 102 810', gender: 'Female', spouseName: '', approved: true },
  { id: 'dir-11', fullName: 'Joseph Otieno', phone: '+254 734 203 911', gender: 'Male', spouseName: '', approved: true },
  { id: 'dir-12', fullName: 'Lydia Wambui', phone: '+254 708 304 012', gender: 'Female', spouseName: '', approved: true },
  { id: 'dir-13', fullName: 'Caleb Njoroge', phone: '+254 719 405 113', gender: 'Male', spouseName: '', approved: true },
  { id: 'dir-14', fullName: 'Sarah Makena', phone: '+254 728 506 214', gender: 'Female', spouseName: '', approved: true },
  { id: 'dir-15', fullName: 'Joy Muthoni', phone: '+254 704 607 315', gender: 'Female', spouseName: '', approved: true },
];

const INITIAL_SCHEDULE: ScheduleData = {
  // October 2026 (Historical archive - Complete 25/25)
  '2026-10': {
    'reg-desk-1': { id: 'a1', fullName: 'Grace Wanjiku', phone: '+254 712 340 101', gender: 'Female', spouseName: '', signedUpAt: '2026-09-20', swaps: [] },
    'nursery-9am-1': { id: 'a2', fullName: 'Faith Njeri', phone: '+254 701 613 405', gender: 'Female', spouseName: '', signedUpAt: '2026-09-20', swaps: [] },
    '3-6-9am-teacher': { id: 'a3', fullName: 'Ruth Mutua', phone: '+254 723 411 203', gender: 'Female', spouseName: 'Peter Ochieng', signedUpAt: '2026-09-21', swaps: [] },
    '3-6-9am-asst': { id: 'a4', fullName: 'David Kamau', phone: '+254 733 512 304', gender: 'Male', spouseName: '', signedUpAt: '2026-09-21', swaps: [] },
    '7-11-9am-teacher': { id: 'a5', fullName: 'Peter Ochieng', phone: '+254 722 411 202', gender: 'Male', spouseName: 'Ruth Mutua', signedUpAt: '2026-09-21', swaps: [] },
    '7-11-9am-asst': { id: 'a6', fullName: 'Miriam Achieng', phone: '+254 720 815 608', gender: 'Female', spouseName: '', signedUpAt: '2026-09-22', swaps: [] },
    'praise-time-1': { id: 'a7', fullName: 'Daniel Mwangi', phone: '+254 725 916 709', gender: 'Male', spouseName: '', signedUpAt: '2026-09-22', swaps: [] },
    'nursery-10am-teacher': { id: 'a8', fullName: 'Esther Chebet', phone: '+254 715 714 507', gender: 'Female', spouseName: 'Samuel Kiprop', signedUpAt: '2026-09-22', swaps: [] },
    'nursery-10am-asst1': { id: 'a9', fullName: 'Hannah Ndungu', phone: '+254 711 102 810', gender: 'Female', spouseName: '', signedUpAt: '2026-09-23', swaps: [] },
    'nursery-10am-asst2': { id: 'a10', fullName: 'Lydia Wambui', phone: '+254 708 304 012', gender: 'Female', spouseName: '', signedUpAt: '2026-09-23', swaps: [] },
    '3-4-10am-teacher': { id: 'a11', fullName: 'Sarah Makena', phone: '+254 728 506 214', gender: 'Female', spouseName: '', signedUpAt: '2026-09-23', swaps: [] },
    '3-4-10am-asst1': { id: 'a12', fullName: 'Samuel Kiprop', phone: '+254 714 714 506', gender: 'Male', spouseName: 'Esther Chebet', signedUpAt: '2026-09-24', swaps: [] },
    '3-4-10am-asst2': { id: 'a13', fullName: 'Joy Muthoni', phone: '+254 704 607 315', gender: 'Female', spouseName: '', signedUpAt: '2026-09-24', swaps: [] },
    '5-6-10am-teacher': { id: 'a14', fullName: 'Joseph Otieno', phone: '+254 734 203 911', gender: 'Male', spouseName: '', signedUpAt: '2026-09-24', swaps: [] },
    '5-6-10am-asst1': { id: 'a15', fullName: 'Naomi Wairimu', phone: '+254 710 111 222', gender: 'Female', spouseName: '', signedUpAt: '2026-09-24', swaps: [] },
    '5-6-10am-asst2': { id: 'a16', fullName: 'Beatrice Atieno', phone: '+254 710 333 444', gender: 'Female', spouseName: '', signedUpAt: '2026-09-25', swaps: [] },
    '7-8-10am-teacher': { id: 'a17', fullName: 'Caleb Njoroge', phone: '+254 719 405 113', gender: 'Male', spouseName: '', signedUpAt: '2026-09-25', swaps: [] },
    '7-8-10am-asst1': { id: 'a18', fullName: 'Mercy Cherono', phone: '+254 710 555 666', gender: 'Female', spouseName: '', signedUpAt: '2026-09-25', swaps: [] },
    '7-8-10am-asst2': { id: 'a19', fullName: 'Paul Maina', phone: '+254 710 777 888', gender: 'Male', spouseName: '', signedUpAt: '2026-09-25', swaps: [] },
    '9-11-10am-teacher': { id: 'a20', fullName: 'Stephen Kariuki', phone: '+254 710 999 000', gender: 'Male', spouseName: '', signedUpAt: '2026-09-26', swaps: [] },
    '9-11-10am-asst1': { id: 'a21', fullName: 'Rebecca Moraa', phone: '+254 711 222 333', gender: 'Female', spouseName: '', signedUpAt: '2026-09-26', swaps: [] },
    '9-11-10am-asst2': { id: 'a22', fullName: 'Tabitha Kendi', phone: '+254 711 444 555', gender: 'Female', spouseName: '', signedUpAt: '2026-09-26', swaps: [] },
    'hall-monitor-1': { id: 'a23', fullName: 'Isaac Barasa', phone: '+254 711 666 777', gender: 'Male', spouseName: '', signedUpAt: '2026-09-27', swaps: [] },
    'hall-monitor-2': { id: 'a24', fullName: 'Phoebe Syombua', phone: '+254 711 888 999', gender: 'Female', spouseName: '', signedUpAt: '2026-09-27', swaps: [] },
    'afternoon-minder-1': { id: 'a25', fullName: 'Eunice Nyambura', phone: '+254 712 000 111', gender: 'Female', spouseName: '', signedUpAt: '2026-09-27', swaps: [] },
  },

  // November 2026 (Historical archive - 18/25)
  '2026-11': {
    'reg-desk-1': { id: 'n1', fullName: 'Hannah Ndungu', phone: '+254 711 102 810', gender: 'Female', spouseName: '', signedUpAt: '2026-10-22', swaps: [] },
    'nursery-9am-1': { id: 'n2', fullName: 'Lydia Wambui', phone: '+254 708 304 012', gender: 'Female', spouseName: '', signedUpAt: '2026-10-22', swaps: [] },
    '3-6-9am-teacher': { id: 'n3', fullName: 'David Kamau', phone: '+254 733 512 304', gender: 'Male', spouseName: '', signedUpAt: '2026-10-23', swaps: [] },
    '3-6-9am-asst': { id: 'n4', fullName: 'Grace Wanjiku', phone: '+254 712 340 101', gender: 'Female', spouseName: '', signedUpAt: '2026-10-23', swaps: [] },
    '7-11-9am-teacher': { id: 'n5', fullName: 'Faith Njeri', phone: '+254 701 613 405', gender: 'Female', spouseName: '', signedUpAt: '2026-10-24', swaps: [] },
    '7-11-9am-asst': { id: 'n6', fullName: 'Daniel Mwangi', phone: '+254 725 916 709', gender: 'Male', spouseName: '', signedUpAt: '2026-10-24', swaps: [] },
    'praise-time-1': { id: 'n7', fullName: 'Joy Muthoni', phone: '+254 704 607 315', gender: 'Female', spouseName: '', signedUpAt: '2026-10-24', swaps: [] },
    'nursery-10am-teacher': { id: 'n8', fullName: 'Miriam Achieng', phone: '+254 720 815 608', gender: 'Female', spouseName: '', signedUpAt: '2026-10-25', swaps: [] },
    'nursery-10am-asst1': { id: 'n9', fullName: 'Sarah Makena', phone: '+254 728 506 214', gender: 'Female', spouseName: '', signedUpAt: '2026-10-25', swaps: [] },
    'nursery-10am-asst2': { id: 'n10', fullName: 'Ruth Mutua', phone: '+254 723 411 203', gender: 'Female', spouseName: 'Peter Ochieng', signedUpAt: '2026-10-25', swaps: [] },
    '3-4-10am-teacher': { id: 'n11', fullName: 'Esther Chebet', phone: '+254 715 714 507', gender: 'Female', spouseName: 'Samuel Kiprop', signedUpAt: '2026-10-26', swaps: [] },
    '3-4-10am-asst1': { id: 'n12', fullName: 'Joseph Otieno', phone: '+254 734 203 911', gender: 'Male', spouseName: '', signedUpAt: '2026-10-26', swaps: [] },
    '5-6-10am-teacher': { id: 'n13', fullName: 'Peter Ochieng', phone: '+254 722 411 202', gender: 'Male', spouseName: 'Ruth Mutua', signedUpAt: '2026-10-27', swaps: [] },
    '5-6-10am-asst1': { id: 'n14', fullName: 'Naomi Wairimu', phone: '+254 710 111 222', gender: 'Female', spouseName: '', signedUpAt: '2026-10-27', swaps: [] },
    '7-8-10am-teacher': { id: 'n15', fullName: 'Samuel Kiprop', phone: '+254 714 714 506', gender: 'Male', spouseName: 'Esther Chebet', signedUpAt: '2026-10-28', swaps: [] },
    '7-8-10am-asst1': { id: 'n16', fullName: 'Rebecca Moraa', phone: '+254 711 222 333', gender: 'Female', spouseName: '', signedUpAt: '2026-10-28', swaps: [] },
    'hall-monitor-1': { id: 'n17', fullName: 'Caleb Njoroge', phone: '+254 719 405 113', gender: 'Male', spouseName: '', signedUpAt: '2026-10-28', swaps: [] },
    'hall-monitor-2': { id: 'n18', fullName: 'Beatrice Atieno', phone: '+254 710 333 444', gender: 'Female', spouseName: '', signedUpAt: '2026-10-28', swaps: [] },
  },

  // December 2026 (Current active month - 11/25 filled, open for signups)
  '2026-12': {
    'reg-desk-1': {
      id: 'd1',
      fullName: 'Grace Wanjiku',
      phone: '+254 712 340 101',
      gender: 'Female',
      spouseName: '',
      signedUpAt: '2026-11-24',
      swaps: [],
    },
    'nursery-9am-1': {
      id: 'd2',
      fullName: 'Faith Njeri',
      phone: '+254 701 613 405',
      gender: 'Female',
      spouseName: '',
      signedUpAt: '2026-11-24',
      swaps: [
        {
          id: 'sw-1',
          sundayDate: 'Sun, Dec 20',
          substituteName: 'Hannah Ndungu',
          reason: 'Traveling upcountry for family event',
        },
      ],
    },
    '3-6-9am-teacher': {
      id: 'd3',
      fullName: 'Peter Ochieng',
      phone: '+254 722 411 202',
      gender: 'Male',
      spouseName: 'Ruth Mutua',
      signedUpAt: '2026-11-25',
      swaps: [],
    },
    '7-11-9am-teacher': {
      id: 'd4',
      fullName: 'Ruth Mutua',
      phone: '+254 723 411 203',
      gender: 'Female',
      spouseName: 'Peter Ochieng',
      signedUpAt: '2026-11-25',
      swaps: [],
    },
    'praise-time-1': {
      id: 'd5',
      fullName: 'Daniel Mwangi',
      phone: '+254 725 916 709',
      gender: 'Male',
      spouseName: '',
      signedUpAt: '2026-11-26',
      swaps: [],
    },
    'nursery-10am-teacher': {
      id: 'd6',
      fullName: 'Miriam Achieng',
      phone: '+254 720 815 608',
      gender: 'Female',
      spouseName: '',
      signedUpAt: '2026-11-26',
      swaps: [],
    },
    'nursery-10am-asst1': {
      id: 'd7',
      fullName: 'Lydia Wambui',
      phone: '+254 708 304 012',
      gender: 'Female',
      spouseName: '',
      signedUpAt: '2026-11-27',
      swaps: [],
    },
    '3-4-10am-teacher': {
      id: 'd8',
      fullName: 'Esther Chebet',
      phone: '+254 715 714 507',
      gender: 'Female',
      spouseName: 'Samuel Kiprop',
      signedUpAt: '2026-11-28',
      swaps: [],
    },
    '5-6-10am-teacher': {
      id: 'd9',
      fullName: 'David Kamau',
      phone: '+254 733 512 304',
      gender: 'Male',
      spouseName: '',
      signedUpAt: '2026-11-29',
      swaps: [],
    },
    '7-8-10am-teacher': {
      id: 'd10',
      fullName: 'Sarah Makena',
      phone: '+254 728 506 214',
      gender: 'Female',
      spouseName: '',
      signedUpAt: '2026-11-30',
      swaps: [],
    },
    'hall-monitor-1': {
      id: 'd11',
      fullName: 'Joseph Otieno',
      phone: '+254 734 203 911',
      gender: 'Male',
      spouseName: '',
      signedUpAt: '2026-12-01',
      swaps: [],
    },
  },

  // January 2027 (Early signups - 3/25)
  '2027-01': {
    'reg-desk-1': {
      id: 'j1',
      fullName: 'Hannah Ndungu',
      phone: '+254 711 102 810',
      gender: 'Female',
      spouseName: '',
      signedUpAt: '2026-12-01',
      swaps: [],
    },
    'nursery-9am-1': {
      id: 'j2',
      fullName: 'Joy Muthoni',
      phone: '+254 704 607 315',
      gender: 'Female',
      spouseName: '',
      signedUpAt: '2026-12-01',
      swaps: [],
    },
    '3-6-9am-teacher': {
      id: 'j3',
      fullName: 'Caleb Njoroge',
      phone: '+254 719 405 113',
      gender: 'Male',
      spouseName: '',
      signedUpAt: '2026-12-02',
      swaps: [],
    },
  },
};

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
  monthIndex: number,
  filledCount: number
): { label: string; tone: BadgeTone } {
  // Current reference date: December 2026
  const isPast = year < 2026 || (year === 2026 && monthIndex < 11);
  if (isPast) {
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

  // Two-Adult Rule classes
  if (assignedVolunteers.length < 2) {
    const existingGender = assignedVolunteers[0]?.gender;
    const neededGender = existingGender === 'Male' ? 'Female' : 'Male';
    return {
      status: 'action_needed',
      label: 'Needs 2nd Adult',
      detail: `Add at least 1 more non-spouse volunteer (${neededGender} needed for mixed-gender balance)`,
    };
  }

  // Check married couple violation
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
  const cleanPhone = phone.trim();
  const cleanSpouse = spouseName.trim();

  if (!cleanName) {
    return { valid: false, error: 'Please select or enter the volunteer’s full name.' };
  }
  if (!cleanPhone) {
    return { valid: false, error: 'Please enter a valid WhatsApp phone number.' };
  }

  const normName = normalizeName(cleanName);
  const normSpouse = normalizeName(cleanSpouse);

  if (normSpouse && normSpouse === normName) {
    return { valid: false, error: 'Spouse name cannot be the same as the volunteer name.' };
  }

  // Rule: One role per volunteer per month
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

  // Rule: Nursery female-only restriction (Point #2)
  if (group.policyType === 'nursery_female_only' && gender !== 'Female') {
    return {
      valid: false,
      error:
        'Child Safeguarding Policy (Point #2): Male volunteers are not allowed to serve in the Nursery area.',
    };
  }

  // Rule: Two-Adult classroom checks
  if (group.policyType === 'two_adult_class') {
    const otherVolunteers: VolunteerAssignment[] = group.slots
      .filter((s) => s.id !== slotId)
      .map((s) => monthAssignments[s.id])
      .filter((v): v is VolunteerAssignment => Boolean(v));

    // Married couple check (Point #1)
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

    // Mixed-gender Two-Adult Rule check when filling the final remaining slot in a class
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
// MAIN PAGE COMPONENT
// ============================================================================

export default function SundaySchoolSchedulePage() {
  // Navigation & View States
  const [viewMode, setViewMode] = useState<ViewMode>('volunteer');
  const [calendarScope, setCalendarScope] = useState<CalendarScope>('month');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedMonth, setSelectedMonth] = useState<number>(11); // December 2026
  const [policyExpanded, setPolicyExpanded] = useState<boolean>(true);

  // Filters
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Schedule & Directory State
  const [schedule, setSchedule] = useState<ScheduleData>(INITIAL_SCHEDULE);
  const [directory, setDirectory] = useState<DirectoryVolunteer[]>(INITIAL_DIRECTORY);

  // Coordinator Auth State
  const [coordinatorUnlocked, setCoordinatorUnlocked] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  // Signup Modal State
  const [signupModal, setSignupModal] = useState<SignupModalState | null>(null);
  const [selectedDirectoryId, setSelectedDirectoryId] = useState<string>('custom');
  const [formFullName, setFormFullName] = useState<string>('');
  const [formPhone, setFormPhone] = useState<string>('');
  const [formGender, setFormGender] = useState<Gender>('Female');
  const [formSpouseName, setFormSpouseName] = useState<string>('');
  const [formApprovedConfirmed, setFormApprovedConfirmed] = useState<boolean>(true);
  const [formError, setFormError] = useState<string>('');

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
          return vol ? vol.fullName.toLowerCase().includes(q) : false;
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
    setFormFullName('');
    setFormPhone('');
    setFormGender(group.policyType === 'nursery_female_only' ? 'Female' : 'Female');
    setFormSpouseName('');
    setFormApprovedConfirmed(true);
    setFormError('');
  };

  const handleDirectorySelect = (dirId: string) => {
    setSelectedDirectoryId(dirId);
    setFormError('');
    if (dirId === 'custom') {
      setFormFullName('');
      setFormPhone('');
      setFormSpouseName('');
      return;
    }
    const found = directory.find((d) => d.id === dirId);
    if (found) {
      setFormFullName(found.fullName);
      setFormPhone(found.phone);
      setFormGender(found.gender);
      setFormSpouseName(found.spouseName);
      setFormApprovedConfirmed(true);
    }
  };

  const handleSignupSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!signupModal) return;

    if (!formApprovedConfirmed) {
      setFormError('Please confirm that you are an approved Children’s Ministry volunteer.');
      return;
    }

    const validation = validateSignup({
      fullName: formFullName,
      phone: formPhone,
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

    const newAssignment: VolunteerAssignment = {
      id: `vol-${Date.now()}`,
      fullName: formFullName.trim(),
      phone: formPhone.trim(),
      gender: formGender,
      spouseName: formSpouseName.trim(),
      signedUpAt: new Date().toISOString().slice(0, 10),
      swaps: [],
    };

    setSchedule((prev) => ({
      ...prev,
      [activeMonthKey]: {
        ...(prev[activeMonthKey] ?? {}),
        [signupModal.slot.id]: newAssignment,
      },
    }));

    // Save to directory if not already present
    const existsInDir = directory.some(
      (d) => normalizeName(d.fullName) === normalizeName(newAssignment.fullName)
    );
    if (!existsInDir) {
      setDirectory((prev) => [
        ...prev,
        {
          id: `dir-${Date.now()}`,
          fullName: newAssignment.fullName,
          phone: newAssignment.phone,
          gender: newAssignment.gender,
          spouseName: newAssignment.spouseName,
          approved: true,
        },
      ]);
    }

    showToast(
      `${newAssignment.fullName} signed up for ${signupModal.group.name} (${signupModal.slot.title})!`
    );
    setSignupModal(null);
  };

  const handleRemoveAssignment = (group: RoleGroup, slot: RoleSlot, volunteerName: string) => {
    setSchedule((prev) => {
      const currentMonth = { ...(prev[activeMonthKey] ?? {}) };
      delete currentMonth[slot.id];
      return {
        ...prev,
        [activeMonthKey]: currentMonth,
      };
    });
    showToast(`Removed ${volunteerName} from ${group.name} (${slot.title}).`);
  };

  const openSwapModal = (group: RoleGroup, slot: RoleSlot, volunteer: VolunteerAssignment) => {
    setSwapModal({ group, slot, volunteer });
    setSwapSunday(sundayDropdownOptions[0] ?? '1st Sunday');
    setSwapSubstitute('');
    setSwapReason('');
    setSwapError('');
  };

  const handleSwapSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!swapModal) return;

    if (!swapSunday) {
      setSwapError('Please select which Sunday the volunteer is unavailable.');
      return;
    }
    if (!swapSubstitute.trim()) {
      setSwapError('Please enter the name of the volunteer stepping in.');
      return;
    }

    const newSwap: SwapNote = {
      id: `swap-${Date.now()}`,
      sundayDate: swapSunday,
      substituteName: swapSubstitute.trim(),
      reason: swapReason.trim() || undefined,
    };

    setSchedule((prev) => {
      const monthData = { ...(prev[activeMonthKey] ?? {}) };
      const existing = monthData[swapModal.slot.id];
      if (!existing) return prev;
      monthData[swapModal.slot.id] = {
        ...existing,
        swaps: [...existing.swaps, newSwap],
      };
      return {
        ...prev,
        [activeMonthKey]: monthData,
      };
    });

    showToast(`Added Sunday step-in note for ${swapModal.volunteer.fullName}.`);
    setSwapModal(null);
  };

  const handleDeleteSwap = (slotId: string, swapId: string) => {
    setSchedule((prev) => {
      const monthData = { ...(prev[activeMonthKey] ?? {}) };
      const existing = monthData[slotId];
      if (!existing) return prev;
      monthData[slotId] = {
        ...existing,
        swaps: existing.swaps.filter((s) => s.id !== swapId),
      };
      return {
        ...prev,
        [activeMonthKey]: monthData,
      };
    });
    showToast('Removed Sunday step-in note.');
  };

  const handleAddDirectoryVolunteer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!dirName.trim() || !dirPhone.trim()) {
      setDirError('Full name and phone number are required.');
      return;
    }
    const duplicate = directory.some(
      (d) => normalizeName(d.fullName) === normalizeName(dirName)
    );
    if (duplicate) {
      setDirError('This volunteer is already in the approved directory.');
      return;
    }
    setDirectory((prev) => [
      ...prev,
      {
        id: `dir-${Date.now()}`,
        fullName: dirName.trim(),
        phone: dirPhone.trim(),
        gender: dirGender,
        spouseName: dirSpouse.trim(),
        approved: true,
      },
    ]);
    setDirName('');
    setDirPhone('');
    setDirSpouse('');
    setDirError('');
    showToast(`${dirName.trim()} added to Approved Volunteers Directory.`);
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
          if (vol.swaps.length > 0) {
            const swapNotes = vol.swaps
              .map((sw) => `${sw.sundayDate} → ${sw.substituteName} stepping in`)
              .join('; ');
            line += ` _(Note: ${swapNotes})_`;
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

    lines.push(`_Note: All volunteers serve every Sunday of the month. Please coordinate swaps in the group if away on a specific Sunday._`);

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
      setPinError('Incorrect PIN. Use 1234 for the ministry coordinator demo.');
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

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] bg-[#231912] text-[#F9D67A] border border-[#4A3828] px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-stone-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 1. CHURCH HEADER & VIEW SWITCHER                                     */}
      {/* ==================================================================== */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 py-4 sm:py-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                <Calendar className="w-4 h-4" />
                <span>Volunteer Roster & Monthly Sign-Up</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mt-0.5">
                Emmanuel Baptist Church
              </h1>
              <p className="text-sm font-medium text-stone-600">
                Children's Ministry Sunday School
              </p>
            </div>

            {/* Volunteer View / Coordinator View Switcher */}
            <div className="inline-flex p-1 rounded-xl bg-stone-100 border border-stone-200 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('volunteer')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  viewMode === 'volunteer'
                    ? 'bg-[#231912] text-[#F9D67A] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Volunteer View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('coordinator')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  viewMode === 'coordinator'
                    ? 'bg-[#231912] text-[#F9D67A] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <UserCog className="w-4 h-4" />
                <span>Coordinator View</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-5 space-y-6">
        {/* ================================================================== */}
        {/* 2. CHILD SAFEGUARDING POLICY — POINTS TO NOTE (IMMEDIATELY AFTER HEADER) */}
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
                Child Safeguarding Policy — POINTS TO NOTE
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
                  4. ● when the presence is required for purposes of sign-in or sign-off for the
                  child to the adult responsible for the nursery care.
                </li>
                <li>
                  5. ● when the presence is required for purposes of attending to the child at the
                  request of the adult responsible for the nursery care.
                </li>
                <li>6. ● a bonafide emergency</li>
              </ul>
              <div className="pt-2 mt-2 border-t border-amber-200/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-amber-900">
                <span>• Commitment: Every Sunday in your chosen month</span>
                <span>• Limit: 1 role per volunteer per month</span>
              </div>
            </div>
          )}
        </section>

        {/* ================================================================== */}
        {/* 3. MONTH BY MONTH & WHOLE YEAR SELECTOR CARD (DARK ESPRESSO & GOLD) */}
        {/* ================================================================== */}
        <section className="bg-[#231912] text-[#FBF7F0] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#3B2C20]">
          {/* Top Row: Month / Whole year toggle + Year selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCalendarScope('month')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  calendarScope === 'month'
                    ? 'bg-[#F9D67A] text-[#231912] shadow-sm'
                    : 'bg-[#2F2219] text-[#E6DDD0] border border-[#453427] hover:bg-[#3A2B20]'
                }`}
              >
                Month
              </button>
              <button
                type="button"
                onClick={() => setCalendarScope('year')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  calendarScope === 'year'
                    ? 'bg-[#F9D67A] text-[#231912] shadow-sm'
                    : 'bg-[#2F2219] text-[#E6DDD0] border border-[#453427] hover:bg-[#3A2B20]'
                }`}
              >
                Whole year
              </button>
            </div>

            {/* Year Switcher */}
            <div className="inline-flex items-center gap-1.5 bg-[#2F2219] p-1 rounded-xl border border-[#453427]">
              {AVAILABLE_YEARS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedYear === yr
                      ? 'bg-[#F9D67A] text-[#231912]'
                      : 'text-[#C8B9A6] hover:text-white'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          {/* Horizontal 12-Month Strip (Visible in Month View) */}
          {calendarScope === 'month' && (
            <>
              <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                {SHORT_MONTHS.map((shortName, mIndex) => {
                  const key = getMonthKey(selectedYear, mIndex);
                  const count = Object.keys(schedule[key] ?? {}).length;
                  const isSelected = selectedMonth === mIndex;

                  return (
                    <button
                      key={shortName}
                      type="button"
                      onClick={() => setSelectedMonth(mIndex)}
                      className={`min-w-[66px] sm:min-w-[72px] py-2.5 px-2 rounded-xl border text-center transition-all shrink-0 ${
                        isSelected
                          ? 'bg-[#F9D67A] text-[#231912] border-[#F9D67A] shadow-md'
                          : 'bg-[#2B1F17] text-[#E8DFD1] border-[#423225] hover:border-[#6A523E]'
                      }`}
                    >
                      <div className="text-sm font-extrabold leading-tight">{shortName}</div>
                      <div
                        className={`text-xs font-semibold mt-1 ${
                          isSelected ? 'text-[#4A3820]' : 'text-[#A89882]'
                        }`}
                      >
                        {count === 0 ? '-' : `${count}/${TOTAL_ROLES_COUNT}`}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-[#3B2C20] my-4" />

              {/* Bottom Summary Row: Sundays + Month Title + Progress Bar */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-bold tracking-widest uppercase text-[#C9B9A3]">
                    SUNDAYS: {sundayNumbersText}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {MONTH_NAMES[selectedMonth]} {selectedYear}
                    </h2>
                    {renderToneBadge(
                      getMonthStatusLabel(selectedYear, selectedMonth, filledCount).tone,
                      getMonthStatusLabel(selectedYear, selectedMonth, filledCount).label
                    )}
                  </div>
                </div>

                <div className="w-full sm:w-64">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#E8DFD1] mb-1.5">
                    <span>
                      {filledCount} of {TOTAL_ROLES_COUNT} roles filled
                    </span>
                    <span className="text-[#F9D67A]">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#3D2E22] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#F9D67A] rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Whole Year Grid View */}
          {calendarScope === 'year' && (
            <div className="mt-5 pt-4 border-t border-[#3B2C20]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                    {selectedYear} Annual Sunday School Overview
                  </h2>
                  <p className="text-xs sm:text-sm text-[#C9B9A3]">
                    Tap any month to view roster details, sign up, or manage Sunday step-ins.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {MONTH_NAMES.map((mName, mIndex) => {
                  const key = getMonthKey(selectedYear, mIndex);
                  const monthData = schedule[key] ?? {};
                  const count = Object.keys(monthData).length;
                  const pct = Math.round((count / TOTAL_ROLES_COUNT) * 100);
                  const statusInfo = getMonthStatusLabel(selectedYear, mIndex, count);
                  const sundaysStr = formatSundayDayNumbers(selectedYear, mIndex);
                  const swapsCount = Object.values(monthData).reduce(
                    (acc, v) => acc + v.swaps.length,
                    0
                  );

                  return (
                    <button
                      key={mName}
                      type="button"
                      onClick={() => handleOpenMonthFromYear(mIndex)}
                      className="text-left bg-[#2B1F17] hover:bg-[#35261C] border border-[#453427] hover:border-[#F9D67A] rounded-xl p-4 transition-all group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-extrabold text-white group-hover:text-[#F9D67A]">
                          {mName} {selectedYear}
                        </span>
                        {renderToneBadge(statusInfo.tone, statusInfo.label)}
                      </div>

                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#B6A58E] mt-1.5">
                        SUNDAYS: {sundaysStr}
                      </div>

                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#E8DFD1] mb-1">
                          <span>
                            {count} of {TOTAL_ROLES_COUNT} roles filled
                          </span>
                          <span className="text-[#F9D67A]">{pct}%</span>
                        </div>
                        <div className="w-full h-2 bg-[#3F3024] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#F9D67A] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {swapsCount > 0 && (
                        <div className="mt-2.5 text-[11px] font-medium text-amber-300">
                          {swapsCount} Sunday step-in note{swapsCount > 1 ? 's' : ''} recorded
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* ================================================================== */}
        {/* 4. COORDINATOR LOCK / TOOLBAR (WHEN IN COORDINATOR VIEW)           */}
        {/* ================================================================== */}
        {viewMode === 'coordinator' && !coordinatorUnlocked && (
          <section className="bg-white border border-stone-200 rounded-2xl p-6 max-w-md mx-auto shadow-xs">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900">Coordinator Access</h3>
                <p className="text-xs text-stone-500">
                  Enter coordinator PIN to manage rosters, step-in notes, and approved volunteers.
                </p>
              </div>
            </div>

            <form onSubmit={handleCoordinatorUnlock} className="space-y-3 mt-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Coordinator PIN
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter PIN (1234)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {pinError && <p className="text-xs text-rose-600 font-medium mt-1">{pinError}</p>}
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#231912] text-[#F9D67A] font-bold text-sm hover:bg-[#36271C] transition-colors"
              >
                Unlock Coordinator View
              </button>
            </form>
          </section>
        )}

        {viewMode === 'coordinator' && coordinatorUnlocked && (
          <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Unlock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                    Ministry Coordinator Tools — {MONTH_NAMES[selectedMonth]} {selectedYear}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Record Sunday substitutions, manage approved volunteers, or share roster on
                    WhatsApp.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyWhatsappSummary}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  {copiedWhatsapp ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied for WhatsApp!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy WhatsApp Roster</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setDirectoryModalOpen(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 text-xs sm:text-sm font-bold transition-colors"
                >
                  <Users className="w-4 h-4" />
                  <span>Approved Directory ({directory.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCoordinatorUnlocked(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* 5. ROLE ROSTER LIST (SHOWN IN MONTH SCOPE)                         */}
        {/* ================================================================== */}
        {calendarScope === 'month' &&
          (viewMode === 'volunteer' || (viewMode === 'coordinator' && coordinatorUnlocked)) && (
            <section className="space-y-4">
              {/* Filter & Search Bar */}
              <div className="bg-white border border-stone-200 rounded-2xl p-3.5 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                  <Filter className="w-4 h-4 text-stone-400 shrink-0 mr-1" />
                  {(
                    [
                      { id: 'all', label: 'All Roles (25)' },
                      { id: 'open', label: `Open (${TOTAL_ROLES_COUNT - filledCount})` },
                      { id: '9am', label: '9:00 AM' },
                      { id: '10am', label: '10:00 AM' },
                      { id: 'support', label: 'Desk, Praise & Hall' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setShiftFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                        shiftFilter === tab.id
                          ? 'bg-[#231912] text-[#F9D67A]'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-64">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search class or volunteer..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Role Cards */}
              {filteredGroups.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-stone-500 text-sm">
                  No roles match your current filter or search.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredGroups.map((group) => {
                    const compliance = getGroupCompliance(group, activeMonthAssignments);
                    const groupFilled = group.slots.filter(
                      (s) => Boolean(activeMonthAssignments[s.id])
                    ).length;

                    return (
                      <div
                        key={group.id}
                        className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-4"
                      >
                        {/* Group Header */}
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-base sm:text-lg font-extrabold text-stone-900">
                                {group.name}
                              </h3>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mt-0.5">
                                <span className="inline-flex items-center gap-1 font-medium">
                                  <Clock className="w-3.5 h-3.5 text-amber-700" />
                                  {group.time}
                                </span>
                                <span>•</span>
                                <span className="font-semibold text-stone-700">
                                  {groupFilled}/{group.slots.length} filled
                                </span>
                              </div>
                            </div>

                            {/* Safeguarding Badge */}
                            {compliance.status === 'compliant' &&
                              renderToneBadge('emerald', compliance.label)}
                            {compliance.status === 'action_needed' &&
                              renderToneBadge('amber', compliance.label)}
                            {compliance.status === 'empty' &&
                              renderToneBadge('slate', compliance.label)}
                          </div>

                          <p className="text-xs text-stone-600 mt-2">{group.description}</p>

                          {compliance.status === 'action_needed' && (
                            <div className="mt-2.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                              <span>{compliance.detail}</span>
                            </div>
                          )}
                        </div>

                        {/* Individual Role Slots */}
                        <div className="space-y-2.5 pt-1">
                          {group.slots.map((slot) => {
                            const assigned = activeMonthAssignments[slot.id];

                            if (assigned) {
                              return (
                                <div
                                  key={slot.id}
                                  className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                        {slot.title}
                                      </div>
                                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                        <span className="font-bold text-sm text-stone-900 truncate">
                                          {assigned.fullName}
                                        </span>
                                        <span
                                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                            assigned.gender === 'Female'
                                              ? 'bg-purple-100 text-purple-800'
                                              : 'bg-sky-100 text-sky-800'
                                          }`}
                                        >
                                          {assigned.gender}
                                        </span>
                                      </div>
                                      {viewMode === 'coordinator' && (
                                        <div className="flex items-center gap-3 text-xs text-stone-500 mt-1">
                                          <span className="inline-flex items-center gap-1">
                                            <Phone className="w-3 h-3" />
                                            {assigned.phone}
                                          </span>
                                          {assigned.spouseName && (
                                            <span className="inline-flex items-center gap-1">
                                              <Heart className="w-3 h-3 text-rose-500" />
                                              Spouse: {assigned.spouseName}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </div>

                                    {/* Coordinator Actions on Filled Slot */}
                                    {viewMode === 'coordinator' && (
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() => openSwapModal(group, slot, assigned)}
                                          title="Add Sunday Step-in Note"
                                          className="px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold inline-flex items-center gap-1"
                                        >
                                          <CalendarDays className="w-3.5 h-3.5" />
                                          <span>Step-In</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleRemoveAssignment(group, slot, assigned.fullName)
                                          }
                                          title="Remove Volunteer"
                                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  {/* Sunday Absence & Step-in Notes */}
                                  {assigned.swaps.length > 0 && (
                                    <div className="space-y-1.5 pt-1 border-t border-stone-200/80">
                                      {assigned.swaps.map((sw) => (
                                        <div
                                          key={sw.id}
                                          className="flex items-center justify-between gap-2 text-xs bg-amber-50 border border-amber-200 text-amber-950 px-2.5 py-1.5 rounded-lg"
                                        >
                                          <div>
                                            <span className="font-bold">{sw.sundayDate}:</span>{' '}
                                            <span>
                                              <strong>{sw.substituteName}</strong> stepping in
                                            </span>
                                            {sw.reason && (
                                              <span className="text-amber-800"> ({sw.reason})</span>
                                            )}
                                          </div>
                                          {viewMode === 'coordinator' && (
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteSwap(slot.id, sw.id)}
                                              className="text-amber-800 hover:text-rose-700 shrink-0"
                                            >
                                              <X className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            }

                            // Open Slot
                            return (
                              <div
                                key={slot.id}
                                className="p-3 rounded-xl border border-dashed border-stone-300 bg-white flex items-center justify-between gap-2"
                              >
                                <div>
                                  <div className="text-xs font-bold text-stone-700">
                                    {slot.title}
                                  </div>
                                  <div className="text-[11px] text-stone-400">
                                    Open for all Sundays in {MONTH_NAMES[selectedMonth]}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => openSignupModal(group, slot)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#231912] hover:bg-[#3A2A1E] text-[#F9D67A] text-xs font-bold transition-colors shrink-0"
                                >
                                  <UserPlus className="w-3.5 h-3.5" />
                                  <span>Sign Up</span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
      </main>

      {/* ==================================================================== */}
      {/* MODAL 1: VOLUNTEER SIGN-UP MODAL                                     */}
      {/* ==================================================================== */}
      {signupModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 bg-[#231912] text-white flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#F9D67A]">
                  {MONTH_NAMES[selectedMonth]} {selectedYear} • {signupModal.slot.title}
                </div>
                <h3 className="text-lg font-extrabold">{signupModal.group.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSignupModal(null)}
                className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSignupSubmit} className="p-5 space-y-4 overflow-y-auto">
              {/* Policy Reminder Banner */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Commitment: Every Sunday in {MONTH_NAMES[selectedMonth]} ({sundayNumbersText})
                  </p>
                  <p className="mt-0.5 text-amber-900">
                    {signupModal.group.policyType === 'nursery_female_only'
                      ? 'Nursery Policy: Only approved female volunteers may serve in the Nursery.'
                      : signupModal.group.policyType === 'two_adult_class'
                      ? 'Two-Adult Rule: Married couples cannot pair together, and mixed-gender classes require both a female and male volunteer.'
                      : 'Volunteers may hold only one role per month.'}
                  </p>
                </div>
              </div>

              {/* Quick Select from Approved Volunteer Directory */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Select Your Name (Approved Directory)
                </label>
                <select
                  value={selectedDirectoryId}
                  onChange={(e) => handleDirectorySelect(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="custom">— Enter My Details Manually —</option>
                  {directory
                    .filter((d) =>
                      signupModal.group.policyType === 'nursery_female_only'
                        ? d.gender === 'Female'
                        : true
                    )
                    .sort((a, b) => a.fullName.localeCompare(b.fullName))
                    .map((vol) => (
                      <option key={vol.id} value={vol.id}>
                        {vol.fullName} ({vol.gender})
                        {vol.spouseName ? ` • Spouse: ${vol.spouseName}` : ''}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formFullName}
                    onChange={(e) => setFormFullName(e.target.value)}
                    placeholder="e.g. Grace Wanjiku"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    WhatsApp Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+254 7XX XXX XXX"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Gender *
                  </label>
                  <select
                    value={formGender}
                    disabled={signupModal.group.policyType === 'nursery_female_only'}
                    onChange={(e) => setFormGender(e.target.value as Gender)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white disabled:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Spouse Name (If Also Serving)
                  </label>
                  <input
                    type="text"
                    value={formSpouseName}
                    onChange={(e) => setFormSpouseName(e.target.value)}
                    placeholder="Optional (for Two-Adult check)"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formApprovedConfirmed}
                  onChange={(e) => setFormApprovedConfirmed(e.target.checked)}
                  className="mt-0.5 rounded border-stone-300 text-amber-700 focus:ring-amber-500"
                />
                <span>
                  I confirm I am an approved Emmanuel Baptist Church Children's Ministry
                  volunteer and have read the Child Safeguarding Policy above.
                </span>
              </label>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setSignupModal(null)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-stone-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#231912] hover:bg-[#3A2A1E] text-[#F9D67A] text-sm font-bold flex items-center gap-2"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Confirm Sign-Up</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: SUNDAY STEP-IN / SUBSTITUTION MODAL (COORDINATOR)           */}
      {/* ==================================================================== */}
      {swapModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 bg-[#231912] text-white flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#F9D67A]">
                  Sunday Absence & Step-In Note
                </div>
                <h3 className="text-base font-extrabold">{swapModal.volunteer.fullName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSwapModal(null)}
                className="p-1.5 rounded-lg text-stone-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSwapSubmit} className="p-5 space-y-4">
              <p className="text-xs text-stone-600">
                Record which Sunday in <strong>{MONTH_NAMES[selectedMonth]}</strong>{' '}
                {swapModal.volunteer.fullName} will be unavailable for{' '}
                <strong>
                  {swapModal.group.name} ({swapModal.slot.title})
                </strong>{' '}
                and who from the WhatsApp group is stepping in.
              </p>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Sunday Unavailable *
                </label>
                <select
                  value={swapSunday}
                  onChange={(e) => setSwapSunday(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {sundayDropdownOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Volunteer Stepping In *
                </label>
                <input
                  type="text"
                  required
                  value={swapSubstitute}
                  onChange={(e) => setSwapSubstitute(e.target.value)}
                  placeholder="Enter substitute volunteer's name"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Note / Reason (Optional)
                </label>
                <input
                  type="text"
                  value={swapReason}
                  onChange={(e) => setSwapReason(e.target.value)}
                  placeholder="e.g. Confirmed in WhatsApp group"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {swapError && <p className="text-xs font-semibold text-rose-600">{swapError}</p>}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSwapModal(null)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-stone-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#231912] text-[#F9D67A] text-sm font-bold"
                >
                  Save Step-In Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: APPROVED VOLUNTEERS DIRECTORY (COORDINATOR)                 */}
      {/* ==================================================================== */}
      {directoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 bg-[#231912] text-white flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#F9D67A]">
                  Children's Ministry Roster
                </div>
                <h3 className="text-lg font-extrabold">
                  Approved Volunteers ({directory.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDirectoryModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              <form
                onSubmit={handleAddDirectoryVolunteer}
                className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 space-y-3"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  Add Approved Volunteer
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={dirName}
                    onChange={(e) => setDirName(e.target.value)}
                    placeholder="Full Name *"
                    className="px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
                  />
                  <input
                    type="tel"
                    value={dirPhone}
                    onChange={(e) => setDirPhone(e.target.value)}
                    placeholder="Phone (+254...) *"
                    className="px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
                  />
                  <select
                    value={dirGender}
                    onChange={(e) => setDirGender(e.target.value as Gender)}
                    className="px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                  <input
                    type="text"
                    value={dirSpouse}
                    onChange={(e) => setDirSpouse(e.target.value)}
                    placeholder="Spouse Name (optional)"
                    className="px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
                  />
                </div>
                {dirError && <p className="text-xs font-semibold text-rose-600">{dirError}</p>}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#231912] text-[#F9D67A] text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Approved List</span>
                </button>
              </form>

              <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl overflow-hidden">
                {directory
                  .slice()
                  .sort((a, b) => a.fullName.localeCompare(b.fullName))
                  .map((person) => (
                    <div
                      key={person.id}
                      className="px-3.5 py-2.5 bg-white flex items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <div className="font-bold text-stone-900">{person.fullName}</div>
                        <div className="text-xs text-stone-500">
                          {person.phone}
                          {person.spouseName ? ` • Spouse: ${person.spouseName}` : ''}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          person.gender === 'Female'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {person.gender}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}