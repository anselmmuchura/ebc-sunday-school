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

export interface DddUnitDefinition {
  unit: number;
  title: string;
  question: string;
  answer: string;
  url: string;
  bibleTruths: string[];
}

export interface PfiUnitDefinition {
  unit: number;
  title: string;
  question: string;
  answer: string;
  url: string;
  bibleTruths: string[];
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
  '22-23': "Redeemer's true humanity & true deity",
  '24-25': "Necessity of Christ's death & forgiveness of sins",
  '26-27': "What Christ's death redeems & who is saved through Christ",
  '28-29': 'After death without Christ & how we can be saved',
  '30-31': 'Faith in Jesus Christ & what true faith believes',
  '32-33': 'Justification, sanctification & not salvation by works',
  '34-35': 'Obedience from grace & source of saving faith',
  '36-37': 'The Holy Spirit & how the Spirit helps us',
  '38-39': 'What prayer is & attitude in prayer',
  '40-41': "What to pray & the Lord's Prayer",
  '42-43': "Reading/hearing God's Word & the sacraments/ordinances",
  '44-45': 'Baptism & whether water baptism washes away sin',
  '46-47': "The Lord's Supper & Christ's finished atonement",
  '48-49': 'The Church & where Christ is now',
  '50-51': "Christ's resurrection & Christ's ascension",
  '51-52': 'Everlasting life & our only hope in life and death',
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

export const DDD_UNITS: DddUnitDefinition[] = [
  {
    unit: 1,
    title: 'The God Who Reveals Himself',
    question: 'How Can I Know What God Is Like?',
    answer: "He Shows Me What He's Like!",
    url: 'https://www.praisefactory.org/deep-down-detectives-unit-1-bits-and-pieces/',
    bibleTruths: [
      'By the Heart He Gave Me to Know and Love Him',
      'In Everything I See All Around Me',
      'In the Bible, the Perfect Word of God',
      'Through His Very Own Son, Jesus Christ',
    ],
  },
  {
    unit: 2,
    title: 'God’s Wonderful Word, the Bible',
    question: "What's So Special about the Bible?",
    answer: "It Alone Is God's Word!",
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-2/',
    bibleTruths: [
      'God Made Sure It Was Written Down Just Right',
      'It Tells Us about God and His Plans',
      'God Uses It to Save His People',
      'God Uses It to Change His People',
    ],
  },
  {
    unit: 3,
    title: 'The Good News of God, the Gospel',
    question: 'What Is the Gospel?',
    answer: 'Salvation though Faith in Jesus Christ!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-3/',
    bibleTruths: [
      'God Made Us and We Should Obey Him',
      'We Have All Disobeyed God and Deserve His Punishment',
      'God Sent Jesus to Pay for God’s People’s Sins',
      'God Saves All Who Repent of Their Sins and Trust in Jesus',
    ],
  },
  {
    unit: 4,
    title: 'The God Like None Other',
    question: 'Can Anybody Tell Me What the LORD Is Like?',
    answer: "He's Not Like Anyone Else!",
    url: 'https://www.praisefactory.org/deep-down-detectives-unit-4-bits-and-pieces/',
    bibleTruths: [
      'He Is a Glorious Spirit',
      'He Is the One, True God',
      'He Is God the Father, Son and Holy Spirit: One God, but Three Persons',
      'He Is Everywhere, All the Time',
      'He Knows Everything There Is to Know',
      'He Is Perfectly Holy, Purely Good',
      'He Can Do Anything He Wants to Do',
      'He Is Always Faithful, Through and Through',
    ],
  },
  {
    unit: 5,
    title: 'God, the Good Creator',
    question: 'Can You Tell Me What God Made?',
    answer: 'God Made All Things Good!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-5/',
    bibleTruths: [
      'He Made Everything Good in Heaven and Earth',
      'He Made People in a Special Way',
    ],
  },
  {
    unit: 6,
    title: 'God, the Just and Merciful',
    question: 'How Did Bad Things Come into God’s Good World?',
    answer: 'Bad Things Came Through Sin!',
    url: 'https://www.praisefactory.org/deep-down-detectives-unit-6-bits-and-pieces/',
    bibleTruths: [
      'When Adam and Eve Chose to Disobey God',
      'When It Spread to the Whole World',
    ],
  },
  {
    unit: 7,
    title: 'The Law-Giving God',
    question: '',
    answer: '',
    url: 'https://www.praisefactory.org/deep-down-detectives-unit-7-bits-and-pieces/',
    bibleTruths: [],
  },
  {
    unit: 8,
    title: 'The God Who Loves',
    question: 'What Is God’s Love for His People Like?',
    answer: "It's More than They Could Ever Deserve!",
    url: 'https://www.praisefactory.org/deep-down-detectives-unit-8-bits-and-pieces',
    bibleTruths: [
      'He Gave His Son, Jesus to Save Them',
      'He Always Takes Care of Them',
      'He Uses Their Sadnesses for Good',
      'He Will Never Stop Loving His People',
    ],
  },
  {
    unit: 9,
    title: 'Jesus Christ, Immanuel, God with Us',
    question: 'What Did Jesus Come to Do?',
    answer: 'Jesus Came to Bring Us to God!',
    url: 'https://www.praisefactory.org/deep-down-detectives-unit-9-bits-and-pieces',
    bibleTruths: [
      'He Left His Home in Heaven to Save Us',
      'He Never, Ever Disobeyed God',
      'He Taught about God and Did Amazing Things',
      'He Died on the Cross for His People’s Sins',
      'He Rose from the Dead',
      'He Went Up to Rule in Heaven',
    ],
  },
  {
    unit: 10,
    title: 'The Holy Spirit: The Indwelling God',
    question: 'What Does the Holy Spirit Do in God’s People?',
    answer: 'He Changes Their Hearts!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-10',
    bibleTruths: [
      'The Holy Spirit Lives in God’s People',
      'The Holy Spirit Gives God’s People Courage',
      'The Holy Spirit Gives God’s People Wisdom',
      'The Holy Spirit Builds God’s Church',
    ],
  },
  {
    unit: 11,
    title: 'The God Who Saves',
    question: 'How Can We Be Saved?',
    answer: 'It Is God’s Free Gift!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-11',
    bibleTruths: [
      'When We Tell God Our Sins and Turn Away from Them',
      'When We Trust in Jesus As Our Own Savior',
      'When the Holy Spirit Works in Our Hearts',
    ],
  },
  {
    unit: 12,
    title: 'God’s People Live for Him',
    question: 'How Should God’s People Live?',
    answer: 'They Should Live Like Jesus!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-12',
    bibleTruths: [
      'By Asking God for His Help',
      'By Loving Him Most of All',
      'By Loving Other People as God Has Loved Them',
      'By Trusting God and Being Happy with What He Wants',
      'By Learning God’s Word and Obeying It',
      'By Saying “No” to Disobeying God',
      'By Telling the Good News of Jesus',
      'By Making Much of God',
    ],
  },
  {
    unit: 13,
    title: 'The Sustaining God',
    question: 'Why Do God’s People Keep Believing in Him?',
    answer: 'It Is God’s Sustaining Grace!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-13',
    bibleTruths: [
      'God Alone Sustains His People',
      'God the Father Promises to Help His People',
      'Jesus Provides God’s People with Everything They Need to Live for Him',
      'The Holy Spirit Works in His People',
      'The Word of God Grows God’s People',
      'God Uses His People to Strengthen and Comfort Each Other',
    ],
  },
  {
    unit: 14,
    title: 'The God Who Delights in Our Prayers',
    question: 'How Does God Want Us to Pray?',
    answer: 'Every Night and Day!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-14',
    bibleTruths: [
      'He Wants Us to Praise Him',
      'He Wants Us to Confess Our Sins to Him',
      'He Wants Us to Thank Him',
      'He Wants Us to Ask Him to Do Great Things',
    ],
  },
  {
    unit: 15,
    title: 'God’s People Gather Together',
    question: 'Why Do God’s People Go to Church?',
    answer: 'To Worship God and Love One Another!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-15',
    bibleTruths: [
      'By Praising God for Jesus’ Win over Death',
      'By Learning from God’s Word, the Bible',
      'By Caring for Each Other’s Needs',
      'By Telling What God Has Done and Praying',
      'By Baptizing People Who Trust in and Live for Jesus',
      'By Remembering Jesus Died to Save Them',
    ],
  },
  {
    unit: 16,
    title: 'Jesus, the Returning King',
    question: 'What Will Happen When Jesus Comes Back?',
    answer: 'God Will Make Everything New!',
    url: 'https://www.praisefactory.org/deep-down-detectives-bits-and-pieces-unit-16',
    bibleTruths: [
      'Jesus Will Judge All People Fairly',
      'God’s People Will Live Happily with God Forever',
    ],
  },
];

export const PFI_UNITS: PfiUnitDefinition[] = [
  {
    unit: 1,
    title: 'The God Who Reveals Himself',
    question: 'How Can I Know What God Is Like?',
    answer: "He Shows Me What He's Like!",
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God Made Our Hearts to Know and Love Him',
      'God’s Creations Tell Us about Him',
      'God Spoke to His People through Prophets Long Ago',
      'God Speaks through His Word, the Bible',
      'God Reveals Himself Most Completely through His Son, Jesus',
    ],
  },
  {
    unit: 2,
    title: 'God’s Wonderful Word, the Bible',
    question: "What's So Special about the Bible?",
    answer: "It Alone Is God's Word!",
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God Inspired Many People to Write Down His Word Perfectly',
      'God’s Word Tells God’s Way and Plans for His People, Past, Present and Future',
      'God Uses His Word to Save His People',
      'God Uses His Word to Change His People',
    ],
  },
  {
    unit: 3,
    title: 'The Good News of God, the Gospel',
    question: 'What Is the Gospel?',
    answer: 'Salvation though Faith in Christ!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God Is the Good Creator and King of the World',
      'All Have Rejected God and Deserve His Eternal Punishment',
      'God Sent Jesus to Bear the Punishment for Sin',
      'God Saves Those Who Repent and Trust in Jesus',
    ],
  },
  {
    unit: 4,
    title: 'The God Like None Other',
    question: 'Can Anybody Tell Me What the LORD Is Like?',
    answer: "He's Not Like Anyone Else!",
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'The LORD is a Glorious Spirit',
      'The LORD is the Only True God',
      'The LORD Is God the Father, Son and Holy Spirit: One God, but Three Persons',
      'The LORD Is Everywhere, All the Time',
      'The LORD Knows Everything There Is to Know',
      'The LORD Is Holy',
      'The LORD Is Omnipotent',
      'The LORD Is Faithful',
      'The LORD’s Names Tell Us About Him',
    ],
  },
  {
    unit: 5,
    title: 'God, the Good Creator',
    question: 'Can You Tell Me What God Made?',
    answer: 'God Made All Things Good!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God Created All Things Good in the Beginning',
      'God Created People Good in the Beginning',
      'He Made Everything Good in Heaven and Earth',
      'God’s Plans For His Creation Are Good and Unfailing',
    ],
  },
  {
    unit: 6,
    title: 'God, the Just and Merciful',
    question: 'How Did Bad Things Come into God’s Good World?',
    answer: 'Bad Things Came Through Sin!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'Angels and People Rebelled against God in the Beginning',
      'God Treated the First Sinners with Justice and Mercy',
      'All People Are Born Sinful, All People Need God’s Mercy',
    ],
  },
  {
    unit: 7,
    title: 'The Law-Giving God',
    question: 'What Are God’s Laws Like?',
    answer: "God's Laws Are Perfect!",
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God’s Laws Are Written in the Bible',
      'God Created Us Perfect Law Keepers, But We Are All Lawbreakers',
      'God Gave Us His Laws to Convict Us of Our Sin that We Might Be Saved',
      'Jesus Kept God’s Law Perfectly to Save God’s People by His Grace',
      'The Heart of God’s Law is Love',
    ],
  },
  {
    unit: 8,
    title: 'The God Who Loves',
    question: 'What Is God’s Love for His People Like?',
    answer: "It's More than They Could Ever Deserve!",
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God Blesses All People with Many Good Gifts',
      'God Loved His People Before They Loved Him',
      'God Showed the Depths of His Love by Giving His Son to Save His People',
      'God Loves His People by Caring for Their Needs',
      'God Uses Everything in His People’s Lives for Their Good and His Glory',
      'God Will Never Stop Loving His People',
    ],
  },
  {
    unit: 9,
    title: 'Jesus Christ, Immanuel, God with Us',
    question: 'What Did Jesus Come to Do?',
    answer: 'Jesus Came to Bring Us to God!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'Jesus, the Servant King',
      'Jesus, the Obedient Son',
      'Jesus, the Amazing Teacher',
      'Jesus, the Ruler of All Creation',
      'Jesus, the Lord over Life and Death',
      'Jesus, the Forgiver of Sins',
      'Jesus, the Christ, the Son of the Living God',
      'Jesus, the Glory of God',
      'Jesus, the Ransom for Sinners',
      'Jesus, the Conqueror of Death',
      'Jesus, the Firstborn of the Resurrection',
      'Jesus, the Reigning Son in Heaven',
    ],
  },
  {
    unit: 10,
    title: 'The Holy Spirit: The Indwelling God',
    question: 'What Does the Holy Spirit Do in God’s People?',
    answer: 'He Changes Their Hearts!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'The Holy Spirit Lives in God’s People',
      'The Holy Spirit Gives God’s People Courage',
      'The Holy Spirit Gives God’s People Wisdom',
      'The Holy Spirit Builds God’s Church',
    ],
  },
  {
    unit: 11,
    title: 'The God Who Saves',
    question: 'How Can We Be Saved?',
    answer: 'It Is God’s Free Gift!',
    url: 'https://www.praisefactory.org/pfi-unit-11-bits-and-pieces',
    bibleTruths: [
      'God Saves Sinners Who Confess Their Sins',
      'Jesus Is the Only Way to Be Saved',
      'We Must Trust Jesus as Our Savior',
      'The Holy Spirit Changes Our Hearts so We Can Be Saved',
    ],
  },
  {
    unit: 12,
    title: 'God’s People Live for Him',
    question: 'How Should God’s People Live?',
    answer: 'They Should Live Like Jesus!',
    url: 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces',
    bibleTruths: [
      'God’s People Grow to Be More Like Jesus',
      'God’s People Love Him with All Themselves',
      'God’s People Love Others',
      'God’s People Trust Him',
      'God’s People Are Good Stewards of His Gifts',
      'God’s People Obey Him',
      'God’s People Do Good Works God Has Prepared for Them',
      'God’s People Read His Word, the Bible',
      'God’s People Think about Him',
      'God’s People Say "No" to Temptation',
      'God’s People Tell Others about Him',
      'God’s People Suffer According to His Plan',
      'God’s People Know Heaven Is Their Home',
      'God’s People Delight in His Glory',
    ],
  },
  {
    unit: 13,
    title: 'The Sustaining God',
    question: 'Why Do God’s People Keep Believing in Him?',
    answer: 'It Is God’s Sustaining Grace!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God the Father Promises to Help His People',
      'Jesus Provides God’s People with Everything They Need',
      'The Holy Spirit Works in His People',
      'The Word of God Grows God’s People',
      'God Uses His People to Strengthen and Comfort Each Other',
    ],
  },
  {
    unit: 14,
    title: 'The God Who Delights in Our Prayers',
    question: 'How Does God Want Us to Pray?',
    answer: 'Every Night and Day!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God Delights in Our Adoration of Him',
      'God Delights in Our Humble Confession of Sin',
      'God Delights in Our Thanksgiving to Him',
      'God Delights in Our Supplications to Him',
      'God Always Answers Prayers',
      'Jesus Is Why God Answers His People’s Prayers',
    ],
  },
  {
    unit: 15,
    title: 'God’s People Gather Together',
    question: 'Why Do God’s People Go to Church?',
    answer: 'To Worship God and Love One Another!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'God’s People Gather Together for a Special, Weekly Worship Day',
      'God’s People Gather to Hear God’s Word',
      'God’s People Gather to Pray',
      'God’s People Gather to Give',
      'God’s People Gather for Fellowship',
      'God’s People Invite Others to Gather with Them',
      'God’s People Proclaim Their New Life in Christ through Baptism',
      'God’s People Celebrate Christ’s Redeeming Sacrifice for Them',
      'God’s People Love One Another with a Covenant Love',
      'God’s People Are Led by Godly Leaders',
      'God’s People Are Called the Body of Christ',
    ],
  },
  {
    unit: 16,
    title: 'Jesus, the Returning King',
    question: 'What Will Happen When Jesus Comes Back?',
    answer: 'God Will Make Everything New!',
    url: 'https://www.praisefactory.org/pfi-bits-and-pieces-main',
    bibleTruths: [
      'King Jesus Will Return to End the World',
      'King Jesus Will Return When God’s Work on Earth is Done',
      'When King Jesus Returns, God’s People Will Be Made Like Him',
      'King Jesus Will Return to Bring the Wicked to Just and Final Punishment',
      'King Jesus Will Return to Judge God’s People, Too',
      'King Jesus Will Be United with His Bride, God’s People, Forever',
      'King Jesus Will Reign Forever',
    ],
  },
];

function getPfiBitsAndPiecesUrl(unitNumber: number, btNumber: number): string {
  if (unitNumber === 11) {
    return 'https://www.praisefactory.org/pfi-unit-11-bits-and-pieces';
  }
  if (unitNumber === 12) {
    return btNumber >= 8
      ? 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces-part-2'
      : 'https://www.praisefactory.org/pfi-unit-12-bits-and-pieces';
  }
  return 'https://www.praisefactory.org/pfi-bits-and-pieces-main';
}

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

export function getCyclicDdd(year: number, monthIndex: number): CurriculumSlot {
  const monthsFromJan2027 = (year - BASE_YEAR) * 12 + (monthIndex - BASE_MONTH);

  const flatSteps: Array<{
    unit: DddUnitDefinition;
    btNumber: number;
    btTitle: string;
  }> = [];

  for (const u of DDD_UNITS) {
    if (u.bibleTruths.length > 0) {
      u.bibleTruths.forEach((btTitle, idx) => {
        flatSteps.push({ unit: u, btNumber: idx + 1, btTitle });
      });
    } else {
      flatSteps.push({
        unit: u,
        btNumber: 1,
        btTitle: 'Confirm exact BT',
      });
    }
  }

  // Jan 2027 starts at DDD Unit 6, BT 1
  const startFlatIndex = flatSteps.findIndex(
    (s) => s.unit.unit === 6 && s.btNumber === 1
  );
  const safeStart = startFlatIndex >= 0 ? startFlatIndex : 0;

  const targetIndex =
    (((safeStart + monthsFromJan2027) % flatSteps.length) + flatSteps.length) %
    flatSteps.length;
  const current = flatSteps[targetIndex];
  const needsBtConfirmation = current.btTitle === 'Confirm exact BT';

  return {
    label: needsBtConfirmation
      ? `DDD Unit ${current.unit.unit} (Confirm exact BT): ${current.unit.title}`
      : `DDD Unit ${current.unit.unit}, BT ${current.btNumber}: ${current.btTitle}`,
    unitNumber: current.unit.unit,
    unitTitle: current.unit.title,
    bitsAndPiecesUrl: current.unit.url,
    needsBtConfirmation,
    isCyclicWrap: targetIndex === 0 && monthsFromJan2027 > 0,
  };
}

export function getCyclicPfi(year: number, monthIndex: number): CurriculumSlot {
  const monthsFromJan2027 = (year - BASE_YEAR) * 12 + (monthIndex - BASE_MONTH);

  const flatSteps: Array<{
    unit: PfiUnitDefinition;
    btNumber: number;
    btTitle: string;
  }> = [];

  for (const u of PFI_UNITS) {
    u.bibleTruths.forEach((btTitle, idx) => {
      flatSteps.push({ unit: u, btNumber: idx + 1, btTitle });
    });
  }

  // Jan 2027 starts at PFI Unit 11, BT 3
  const startFlatIndex = flatSteps.findIndex(
    (s) => s.unit.unit === 11 && s.btNumber === 3
  );
  const safeStart = startFlatIndex >= 0 ? startFlatIndex : 0;

  const targetIndex =
    (((safeStart + monthsFromJan2027) % flatSteps.length) + flatSteps.length) %
    flatSteps.length;
  const current = flatSteps[targetIndex];

  return {
    label: `PFI Unit ${current.unit.unit}, BT ${current.btNumber}: ${current.btTitle}`,
    unitNumber: current.unit.unit,
    unitTitle: current.unit.title,
    bitsAndPiecesUrl: getPfiBitsAndPiecesUrl(current.unit.unit, current.btNumber),
    needsBtConfirmation: false,
    isCyclicWrap: targetIndex === 0 && monthsFromJan2027 > 0,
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