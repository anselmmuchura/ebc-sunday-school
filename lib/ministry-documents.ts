export type DocumentCategory =
  | 'SOPs'
  | 'Volunteer Guides'
  | 'Child Protection';

export interface MinistryDocument {
  slug: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  format: 'PDF' | 'Word';
  requiresCoordinatorPin: boolean;
  summary: string;
}

export const COORDINATOR_PIN = '2001';

export const MINISTRY_DOCUMENTS: MinistryDocument[] = [
  {
    slug: 'ebc-sunday-school-volunteers-sop',
    title: "EBC Sunday School Volunteer's SOP",
    category: 'SOPs',
    fileName: 'EBC Sunday School Volunteers SOP.docx',
    format: 'Word',
    requiresCoordinatorPin: false,
    summary:
      'Standard operating procedures for Sunday School volunteers covering arrival, shifts, classroom care, and dismissal.',
  },
  {
    slug: 'ebc-sunday-school-coordinators-sop',
    title: "EBC Sunday School Coordinators's SOP",
    category: 'SOPs',
    fileName: 'EBC Sunday School Coordinators SOP.docx',
    format: 'Word',
    requiresCoordinatorPin: true,
    summary:
      'Coordinator-only operating procedures, team oversight, safeguarding escalation, and Sunday leadership duties.',
  },
  {
    slug: 'guide-6m-4yrs-hsk',
    title: 'VOLUNTEER GUIDE: 6 Months -4 Year Olds',
    category: 'Volunteer Guides',
    fileName: 'VOLUNTEER GUIDE 6 Months - 4 Year Olds.docx',
    format: 'Word',
    requiresCoordinatorPin: false,
    summary:
      'Teaching and care guide for infants through 4-year-olds using the HSK Curriculum.',
  },
  {
    slug: 'guide-5-6yrs-ddd',
    title: 'VOLUNTEER GUIDE: 5-6 Year Olds',
    category: 'Volunteer Guides',
    fileName: 'VOLUNTEER GUIDE 5-6 Year Olds.docx',
    format: 'Word',
    requiresCoordinatorPin: false,
    summary:
      'Classroom guide and lesson flow for 5–6 year olds using the DDD Curriculum.',
  },
  {
    slug: 'guide-7-8yrs-pfi',
    title: 'VOLUNTEER GUIDE: 7-8 Year Olds',
    category: 'Volunteer Guides',
    fileName: 'VOLUNTEER GUIDE 7-8 Year Olds.docx',
    format: 'Word',
    requiresCoordinatorPin: false,
    summary:
      'Teaching guide and activity notes for 7–8 year olds using the PFI Curriculum.',
  },
  {
    slug: 'guide-9-11yrs-pfi',
    title: 'VOLUNTEER GUIDE: 9-11 Year Olds',
    category: 'Volunteer Guides',
    fileName: 'VOLUNTEER GUIDE 9-11 Year Olds.docx',
    format: 'Word',
    requiresCoordinatorPin: false,
    summary:
      'Pre-teen teaching guide and discussion notes for 9–11 year olds using the PFI Curriculum.',
  },
  {
    slug: 'child-protection-policy-document',
    title: 'Child Protection Policy Document',
    category: 'Child Protection',
    fileName: 'Child Protection Policy.docx',
    format: 'Word',
    requiresCoordinatorPin: false,
    summary:
      'Emmanuel Baptist Church child protection standards, safeguarding rules, and reporting procedures.',
  },
];

export function getDocumentBySlug(slug: string): MinistryDocument | undefined {
  return MINISTRY_DOCUMENTS.find((doc) => doc.slug === slug);
}