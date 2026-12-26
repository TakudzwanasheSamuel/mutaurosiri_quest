export type MutaurosiriCategory = 'proverbs' | 'metaphors' | 'ideophones';

export interface MutaurosiriItem {
  id: number;
  prompt: string;
  answer: string;
  clue: string;
  english: string;
  explanation: string;
  difficulty: number;
  image: string;
  keywords?: string[];
  accept?: string[];
  sources?: string;
  /** False while a built-in saying has not been approved by reviewers. */
  checked?: boolean;
}

export type MutaurosiriDataset = Record<MutaurosiriCategory, MutaurosiriItem[]>;

export const CATEGORY_META: Record<
  MutaurosiriCategory,
  { label: string; short: string }
> = {
  proverbs: { label: 'Tsumo / Proverbs', short: 'Proverbs' },
  metaphors: { label: 'Madimikira / Metaphors', short: 'Metaphors' },
  ideophones: { label: 'Nyaudzosingwi / Ideophones', short: 'Ideophones' },
};

/** Bundled content. Corrected since the prototype in mutaurosiri_webapp/data.js. */
export const BASE_DATA: MutaurosiriDataset = {
  proverbs: [
    {
      id: 1,
      prompt: 'Tsuro pfupi haitemi ____',
      answer: 'uswa urefu',
      clue: 'Think of a hare or rabbit and tall grass.',
      english: 'A short hare cannot cut tall grass.',
      explanation: 'Used to suggest that limited capacity cannot easily handle a demanding task.',
      difficulty: 1,
      image: 'hare_grass.svg',
      keywords: ['hare', 'tall grass'],
    },
    {
      id: 2,
      prompt: 'Zizi kugara muhuku ____',
      answer: 'hunzi ndava hukuwo',
      clue: 'Think of an owl sitting among chickens.',
      english: 'The owl that lives among chickens says, “I am a chicken too.”',
      explanation: 'Living among a group does not make you one of them.',
      difficulty: 2,
      image: 'owl_chickens.svg',
      keywords: ['owl', 'chickens'],
    },
    {
      id: 3,
      prompt: 'Mombe yekuronzera ____',
      answer: 'ikama wakaringa nzira',
      clue: 'Picture a cow being milked while someone keeps watching the road.',
      english: 'A cow milked for someone else is milked while one keeps watching the road.',
      explanation:
        'Often used to convey uncertainty, divided attention, or waiting for another person’s claim or control.',
      difficulty: 3,
      image: 'cow_road.svg',
      keywords: ['cow', 'road'],
    },
    {
      id: 4,
      prompt: 'Mhembwe rudzi ____',
      answer: 'inzvara mwana ane kazhumwi',
      clue: 'Think of an antelope and inherited traits.',
      english: 'The antelope’s kind bears a young one with markings.',
      explanation: 'Used to show inherited character or likeness within a family or group.',
      difficulty: 2,
      image: 'antelope_calf.svg',
      keywords: ['antelope', 'calf'],
    },
    {
      id: 5,
      prompt: 'Kure kwegava ____',
      answer: 'ndokusina mutsubvu',
      clue: 'Think of a jackal and the sweet fruit it loves.',
      english: 'No distance is too far for the jackal if there is a mutsubvu tree.',
      explanation: 'People will go to any length for what they really want.',
      difficulty: 3,
      image: 'fox_far.svg',
      keywords: ['jackal', 'far away', 'fruit'],
    },
  ],
  metaphors: [
    {
      id: 6,
      prompt: 'Kuita museve waenda neuma',
      answer: 'to act after the chance has already passed',
      clue: 'Imagine a bow and arrow already released.',
      english: 'Like sending an arrow after the bowstring has already acted.',
      explanation: 'It refers to acting too late, when the opportunity is gone.',
      difficulty: 2,
      accept: ['too late', 'acting too late', 'late action', 'to act after the chance has passed'],
      image: 'arrow_late.svg',
      keywords: ['arrow', 'late'],
    },
    {
      id: 7,
      prompt: 'Kudya danga',
      answer: 'to marry / pay bride wealth',
      clue: 'Picture a wedding couple and cattle.',
      english: 'To eat the kraal.',
      explanation: 'In context it refers to marriage processes associated with bride wealth and family union.',
      difficulty: 1,
      accept: ['marry', 'marriage', 'to marry', 'pay bride wealth', 'lobola'],
      image: 'wedding_cattle.svg',
      keywords: ['wedding', 'cattle'],
    },
    {
      id: 8,
      prompt: 'Kufuga rako wega',
      answer: 'to die',
      clue: 'Think of one preparing one’s own resting place.',
      english: 'To prepare your own bedding alone.',
      explanation: 'A metaphor referring to death.',
      difficulty: 1,
      accept: ['die', 'to die', 'death'],
      image: 'resting_place.svg',
      keywords: ['resting place', 'quiet'],
    },
    {
      id: 9,
      prompt: 'Kuita bhande nebhurugwa',
      answer: 'to be inseparable / very close friends',
      clue: 'Think of a belt and trousers that stay together.',
      english: 'To be like a belt and trousers.',
      explanation: 'It describes people who are closely connected or inseparable.',
      difficulty: 1,
      accept: [
        'inseparable',
        'close friends',
        'very close friends',
        'always together',
      ],
      image: 'belt_trousers.svg',
      keywords: ['belt', 'trousers', 'friends'],
    },
    {
      id: 10,
      prompt: 'Kupinda nemwenje mudziva',
      answer: 'to do something impossible or foolishly risky',
      clue: 'Picture a burning candle taken into water.',
      english: 'To enter a pool with a light.',
      explanation: 'It suggests engaging in an impossible, reckless, or self-defeating act.',
      difficulty: 2,
      accept: [
        'impossible',
        'risky',
        'foolish',
        'doing the impossible',
        'foolishly risky',
      ],
      image: 'candle_water.svg',
      keywords: ['candle', 'water'],
    },
  ],
  ideophones: [
    {
      id: 11,
      prompt: 'Pfe-e',
      answer: 'kupinda nekukurumidza',
      clue: 'Imagine something getting into a house or hole very fast.',
      english: 'Rapid entry',
      explanation: 'An ideophone that signals entering quickly or suddenly.',
      difficulty: 1,
      accept: [
        'kupinda nekukurumidza',
        'entering quickly',
        'rapid entry',
        'quickly getting in',
      ],
      image: 'rapid_entry.svg',
      keywords: ['rapid', 'entry'],
    },
    {
      id: 12,
      prompt: 'Ndo-o',
      answer: 'kusviba',
      clue: 'Picture thick darkness.',
      english: 'Darkening / becoming dark',
      explanation: 'An ideophone associated with darkness or deep dimness.',
      difficulty: 1,
      accept: ['kusviba', 'darkness', 'becoming dark', 'dark'],
      image: 'darkness.svg',
      keywords: ['darkness'],
    },
    {
      id: 13,
      prompt: 'Ngwe-e',
      answer: 'shining light',
      clue: 'Think of something bright and shining.',
      english: 'Bright shining',
      explanation: 'An ideophone expressing brilliance or a shining appearance.',
      difficulty: 1,
      accept: ['shining light', 'light', 'bright', 'brightness', 'kuvheneka'],
      image: 'shining_light.svg',
      keywords: ['light', 'shine'],
    },
    {
      id: 14,
      prompt: 'Nde-e',
      answer: 'staring for a long time',
      clue: 'Imagine someone fixed on a person or object.',
      english: 'Long fixed gaze',
      explanation: 'An ideophone that conveys sustained staring.',
      difficulty: 2,
      accept: [
        'staring',
        'staring for a long time',
        'fixed gaze',
        'looking for a long time',
      ],
      image: 'fixed_gaze.svg',
      keywords: ['eyes', 'stare'],
    },
    {
      id: 15,
      prompt: 'Ngondongondo',
      answer: 'falling apart',
      clue: 'Think of something collapsing or coming apart.',
      english: 'Falling apart / collapse',
      explanation: 'An ideophone evoking breakdown, collapse, or disintegration.',
      difficulty: 2,
      accept: ['falling apart', 'collapse', 'collapsing', 'breaking down'],
      image: 'collapse.svg',
      keywords: ['collapse', 'fall apart'],
    },
  ],
};
