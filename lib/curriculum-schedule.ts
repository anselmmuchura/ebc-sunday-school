export interface CurriculumSlot {
  label: string;
  unitNumber: number;
  unitTitle: string;
  bitsAndPiecesUrl: string;
  needsBtConfirmation?: boolean;
  isCyclicWrap?: boolean;
}

export interface MonthlyCurriculumEntry {
  year: number;
  monthIndex: number; // 0 = Jan, 11 = Dec
  monthName: string;
  praiseTime: {
    questionsLabel: string;
    topicHint?: string;
  };
  hsk: CurriculumSlot; // 3-6 Yrs (9-10 AM), Nursery 10AM-12 & 3-4 Yrs 10AM-12
  ddd: CurriculumSlot; // 5-6 Yrs 10AM-12
  pfi: CurriculumSlot; // 7-11 Yrs (9-10 AM), 7-8 Yrs 10AM-12 & 9-11 Yrs 10AM-12
}

const MONTH_NAMES = [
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

const NCC_TOTAL_QUESTIONS = 52;

const PRAISE_TIME_TOPICS: Record<string, string> = {
  '10-11': "4th/5th & 6th–8th Commandments",
  '12-13': "9th/10th Commandments & Law's purpose",
  '14-15': 'Fall / Sin',
  '16-17': 'Sin & Idolatry',
  '18-19': "God's justice/punishment & Redeemer",
  '20-21': "Christ's human nature & death",
};

export const HSK_UNITS: Array<{
  unit: number;
  title: string;
  url: string;
}> = [
  { unit: 1, title: 'The God Who Reveals Himself', url: 'https://praisefactory.org/hide-n-seek-kids-1-bits-and-pieces' },
  { unit: 2, title: 'God’s Wonderful Word, the Bible', url: 'https://praisefactory.org/hide-n-seek-2-bits-and-pieces' },
  { unit: 3, title: 'The Good News of God, the Gospel', url: 'https://praisefactory.org/hide-n-seek-kids-3-bits-and-pieces' },
  { unit: 4, title: 'The God Like None Other', url: 'https://praisefactory.org/hide-n-seek-kids-4-bits-and-pieces' },
  { unit: 5, title: 'God, the Good Creator', url: 'https://praisefactory.org/hide-n-seek-kids-5-bits-and-pieces' },
  { unit: 6, title: 'God, the Just and Merciful', url: 'https://praisefactory.org/hide-n-seek-kids-6-bits-and-pieces' },
  { unit: 7, title: 'The Law-Giving God', url: 'https://praisefactory.org/hide-n-seek-kids-7-bits-and-pieces' },
  { unit: 8, title: 'The God Who Loves', url: 'https://praisefactory.org/hide-n-seek-kids-8-bits-and-pieces' },
  { unit: 9, title: 'Jesus Christ, Immanuel, God with Us', url: 'https://praisefactory.org/hide-n-seek-kids-9-bits-and-pieces' },
  { unit: 10, title: 'The Holy Spirit: the Indwelling God', url: 'https://praisefactory.org/hide-n-seek-kids-10-bits-and-pieces' },
  { unit: 11, title: 'The God Who Saves', url: 'https://praisefactory.org/hide-n-seek-kids-11-bits-and-pieces' },
  { unit: 12, title: 'God’s People Live for Him', url: 'https://praisefactory.org/hide-n-seek-kids-12-bits-and-pieces' },
  { unit: 13, title: 'The Sustaining God', url: 'https://praisefactory.org/hide-n-seek-kids-13-bits-and-pieces' },
  { unit: 14, title: 'The God Who Delights in Our Prayers', url: 'https://praisefactory.org/hide-n-seek-kids-14-bits-and-pieces' },
  { unit: 15, title: 'God’s People Gather Together', url: 'https://praisefactory.org/hide-n-seek-kids-15-bits-and-pieces' },
  { unit: 16, title: 'Jesus, the Returning King', url: 'https://praisefactory.org/hide-n-seek-kids-16-bits-and-pieces' },
];

export const DDD_UNITS: Array<{
  unit: number;
  title: string;
  url: string;
}> = [
  { unit: 1, title: 'The God Who Reveals Himself', url: 'https://www.praisefactory.org/deep-down-detectives-unit-1-bits-and-pieces/' },
  { unit: 2, title: 'God’s Wonderful Word, the Bible', url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-2/' },
  { unit: 3, title: 'The Good News of God, the Gospel', url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-3/' },
  { unit: 4, title: 'The God Like None Other', url: 'https://www.praisefactory.org/deep-down-detectives-unit-4-bits-and-pieces/' },
  { unit: 5, title: 'God, the Good Creator', url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-5/' },
  { unit: 6, title: 'God, the Just and Merciful', url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-6/' },
  { unit: 7, title: 'The Law-Giving God', url: 'https://www.praisefactory.org/deep-down-detectives-unit-7-bits-and-pieces/' },
  { unit: 8, title: 'The God Who Loves', url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-8' },
  { unit: 9, title: 'Jesus Christ, Immanuel, God with Us', url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-9' },
  { unit: 10, title: 'The Holy Spirit: the Indwelling God', url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-10' },
  { unit: 11, title: 'The God Who Saves', url: 'https://www.praisefactory.org/deep-down-detectives-unit-11-bits-and-pieces' },
  { unit: 12, title: 'God’s People Live for Him', url: 'https://www.praisefactory.org/deep-down-detectives-unit-12-bits-and-pieces' },
  { unit: 13, title: 'The Sustaining God', url: 'https://www.praisefactory.org/deep-down-detectives-unit-13-bits-and-pieces' },
  { unit: 14, title: 'The God Who Delights in Our Prayers', url: 'https://www.praisefactory.org/deep-down-detectives-unit-14-bits-and-pieces' },
  { unit: 15, title: 'God’s People Gather Together', url: 'https://www.praisefactory.org/deep-down-detectives-unit-15-bits-and-pieces' },
  { unit: 16, title: 'Jesus, the Returning King', url: 'https://www.praisefactory.org/deep-down-detectives-unit-16-bits-and-pieces' },
];

export const PFI_ACTIVE_STEPS: Array<{
  unit: number;
  labelPrefix: string;
  title: string;
  url: string;
  needsBtConfirmation?: boolean;
}> = [
  {
    unit: 11,
    labelPrefix: 'PFI Unit 11, BT 3',
    title: 'The God Who Saves',
    url: 'https://www.praisefactory.org/pfi-unit-11-bits-and-pieces',
    needsBtConfirmation: false,
  },
  {
    unit: 11,
    labelPrefix: 'PFI Unit 11, BT 4 (Confirm exact BT)',
    title: 'The God Who Saves',
    url: 'https://www.praisefactory.org/pfi-unit-11-bits-and-pieces',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 1 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 1–7',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 2 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 1–7',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 3 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 1–7',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 4 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 1–7',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 5 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 1–7',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 6 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 1–7',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 7 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 1–7',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 8 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 8–14',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces-part-2',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 9 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 8–14',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces-part-2',
    needsBtConfirmation: true,
  },
  {
    unit: 12,
    labelPrefix: 'PFI Unit 12, BT 10 (Confirm exact BT)',
    title: 'God’s People Live for Him, BTs 8–14',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces-part-2',
    needsBtConfirmation: true,
  },
];

// January 2027 is month offset 0 (Question 10 & 11)
const BASE_YEAR = 2027;
const BASE_MONTH = 0; // January

function wrapQuestionNumber(oneBasedQuestion: number): number {
  const zeroBased = (((oneBasedQuestion - 1) % NCC_TOTAL_QUESTIONS) + NCC_TOTAL_QUESTIONS) % NCC_TOTAL_QUESTIONS;
  return zeroBased + 1;
}

export function getCyclicPraiseTime(year: number, monthIndex: number) {
  const monthsFromJan2027 = (year - BASE_YEAR) * 12 + (monthIndex - BASE_MONTH);
  const startQ = wrapQuestionNumber(10 + monthsFromJan2027 * 2);
  const endQ = wrapQuestionNumber(startQ + 1);
  const key = `${startQ}-${endQ}`;

  return {
    questionsLabel: `Question ${startQ} & ${endQ}`,
    topicHint: PRAISE_TIME_TOPICS[key],
  };
}

export function getCyclicHsk(year: number, monthIndex: number): CurriculumSlot {
  const monthsFromJan2027 = (year - BASE_YEAR) * 12 + (monthIndex - BASE_MONTH);
  // Jan 2027 starts at HSK 11 (index 10)
  const index = (((10 + monthsFromJan2027) % HSK_UNITS.length) + HSK_UNITS.length) % HSK_UNITS.length;
  const item = HSK_UNITS[index];
  const isCyclicWrap = item.unit === 1 && monthsFromJan2027 > 0;

  return {
    label: `HSK ${item.unit}: ${item.title}`,
    unitNumber: item.unit,
    unitTitle: item.title,
    bitsAndPiecesUrl: item.url,
    isCyclicWrap,
  };
}

const DDD_JANUARY_2027_STEPS: Array<{
  unit: number;
  btLabel: string;
  needsBtConfirmation: boolean;
}> = [
  { unit: 6, btLabel: 'DDD Unit 6, BT 1', needsBtConfirmation: false },
  { unit: 6, btLabel: 'DDD Unit 6, BT 2 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 7, btLabel: 'DDD Unit 7, BT 1 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 7, btLabel: 'DDD Unit 7, BT 2 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 8, btLabel: 'DDD Unit 8, BT 1 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 8, btLabel: 'DDD Unit 8, BT 2 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 8, btLabel: 'DDD Unit 8, BT 3 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 8, btLabel: 'DDD Unit 8, BT 4 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 9, btLabel: 'DDD Unit 9 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 9, btLabel: 'DDD Unit 9 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 10, btLabel: 'DDD Unit 10 (Confirm exact BT)', needsBtConfirmation: true },
  { unit: 10, btLabel: 'DDD Unit 10 (Confirm exact BT)', needsBtConfirmation: true },
];

export function getCyclicDdd(year: number, monthIndex: number): CurriculumSlot {
  const monthsFromJan2027 = (year - BASE_YEAR) * 12 + (monthIndex - BASE_MONTH);

  if (monthsFromJan2027 >= 0 && monthsFromJan2027 < DDD_JANUARY_2027_STEPS.length) {
    const step = DDD_JANUARY_2027_STEPS[monthsFromJan2027];
    const unitMeta = DDD_UNITS.find((u) => u.unit === step.unit)!;
    return {
      label: `${step.btLabel}: ${unitMeta.title}`,
      unitNumber: unitMeta.unit,
      unitTitle: unitMeta.title,
      bitsAndPiecesUrl: unitMeta.url,
      needsBtConfirmation: step.needsBtConfirmation,
    };
  }

  // After initial 2027 sequence, cycle cleanly through DDD Units 1..16
  const cycleIndex =
    (((monthsFromJan2027 - DDD_JANUARY_2027_STEPS.length) % DDD_UNITS.length) + DDD_UNITS.length) %
    DDD_UNITS.length;
  const unitMeta = DDD_UNITS[cycleIndex];

  return {
    label: `DDD Unit ${unitMeta.unit} (Confirm exact BT): ${unitMeta.title}`,
    unitNumber: unitMeta.unit,
    unitTitle: unitMeta.title,
    bitsAndPiecesUrl: unitMeta.url,
    needsBtConfirmation: true,
    isCyclicWrap: unitMeta.unit === 1,
  };
}

export function getCyclicPfi(year: number, monthIndex: number): CurriculumSlot {
  const monthsFromJan2027 = (year - BASE_YEAR) * 12 + (monthIndex - BASE_MONTH);
  const index =
    (((monthsFromJan2027 % PFI_ACTIVE_STEPS.length) + PFI_ACTIVE_STEPS.length) %
      PFI_ACTIVE_STEPS.length);
  const step = PFI_ACTIVE_STEPS[index];

  return {
    label: `${step.labelPrefix}: ${step.title}`,
    unitNumber: step.unit,
    unitTitle: step.title,
    bitsAndPiecesUrl: step.url,
    needsBtConfirmation: step.needsBtConfirmation,
    isCyclicWrap: index === 0 && monthsFromJan2027 > 0,
  };
}

export function getCurriculumScheduleForYear(year: number): MonthlyCurriculumEntry[] {
  return MONTH_NAMES.map((monthName, monthIndex) => ({
    year,
    monthIndex,
    monthName,
    praiseTime: getCyclicPraiseTime(year, monthIndex),
    hsk: getCyclicHsk(year, monthIndex),
    ddd: getCyclicDdd(year, monthIndex),
    pfi: getCyclicPfi(year, monthIndex),
  }));
}