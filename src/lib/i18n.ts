/**
 * Every piece of interface text, in English and ChiShona.
 *
 * The ChiShona was drafted for the redesign and must be checked by a fluent
 * speaker before the game goes to schools. Placeholders such as {n} are filled
 * in by `translate`.
 */

export type Lang = 'en' | 'sn' | 'both';

export const STRINGS = {
  tagline: { en: 'The hidden meanings in our language', sn: 'Zvakavanzika mumutauro wedu' },
  language: { en: 'Language', sn: 'Mutauro' },
  home: { en: 'Home', sn: 'Kumba' },
  back: { en: 'Back', sn: 'Dzokera' },
  close: { en: 'Close', sn: 'Vhara' },
  soundOff: { en: 'Turn sound off', sn: 'Dzima inzwi' },
  soundOn: { en: 'Turn sound on', sn: 'Batidza inzwi' },
  points: { en: '{n} points', sn: 'Mapoinzi {n}' },

  'genre.proverbs': { en: 'Proverbs', sn: 'Tsumo' },
  'genre.metaphors': { en: 'Metaphors', sn: 'Madimikira' },
  'genre.ideophones': { en: 'Ideophones', sn: 'Nyaudzosingwi' },
  'desc.proverbs': { en: 'Join the two halves', sn: 'Batanidza zvikamu zviviri' },
  'desc.metaphors': { en: 'Find the real meaning', sn: 'Tsvaga zvazvinoreva' },
  'desc.ideophones': { en: 'Words you can see and hear', sn: 'Mazwi aunoona nekunzwa' },
  'about.proverbs': {
    en: 'A proverb is a wise saying in two halves. You get the first half. You write the second.',
    sn: 'Tsumo chirevo cheungwaru chine zvikamu zviviri. Unopiwa chekutanga, iwe wonyora chechipiri.',
  },
  'about.metaphors': {
    en: 'A metaphor says one thing and means another. Look at the picture, then write what it really means.',
    sn: 'Dimikira rinotaura chimwe richireva chimwe. Tarisa mufananidzo wonyora zvarinoreva.',
  },
  'about.ideophones': {
    en: 'An ideophone paints an action with sound. Read the word, look at the picture, then write what is happening.',
    sn: 'Nyaudzosingwi inoratidza chiito nemutinhimira. Verenga izwi, tarisa mufananidzo, wonyora zviri kuitika.',
  },

  howItWorks: { en: 'How to play', sn: 'Matambiro' },
  ruleLives: { en: 'You have three lives. A wrong answer takes one.', sn: 'Une upenyu hutatu. Mhinduro isiri iyo inotora humwe.' },
  ruleHint: { en: 'A hint helps, but the answer earns fewer points.', sn: 'Zano rinobatsira, asi unowana mapoinzi mashoma.' },
  ruleStreak: { en: 'Right answers in a row earn extra points.', sn: 'Mhinduro dzakatevedzana dzakarurama dzinowedzera mapoinzi.' },
  start: { en: 'Start', sn: 'Tanga' },

  progress: { en: '{n} of {total}', sn: '{n} pa{total}' },
  livesLeft: { en: '{n} lives left', sn: 'Wasara neupenyu {n}' },
  streak: { en: '{n} in a row', sn: '{n} dzakatevedzana' },
  'ask.proverbs': { en: 'How does it end?', sn: 'Inopera sei?' },
  'ask.metaphors': { en: 'What does it really mean?', sn: 'Rinorevei chaizvo?' },
  'ask.ideophones': { en: 'What is happening?', sn: 'Chii chiri kuitika?' },
  answerLabel: { en: 'Your answer', sn: 'Mhinduro yako' },
  check: { en: 'Check', sn: 'Ongorora' },
  hint: { en: 'Hint', sn: 'Zano' },
  skip: { en: 'Skip', sn: 'Pfuura' },
  listen: { en: 'Listen', sn: 'Teerera' },
  listenAnswer: { en: 'Hear the answer', sn: 'Teerera mhinduro' },
  correct: { en: 'Correct!', sn: 'Ndizvo!' },
  notQuite: { en: 'Not quite. Here is the answer.', sn: 'Kwete. Hechino mhinduro.' },
  youWrote: { en: 'You wrote: {a}', sn: 'Wanyora: {a}' },
  next: { en: 'Next', sn: 'Zvinotevera' },
  seeResults: { en: 'See my results', sn: 'Ona zvandawana' },
  noItems: { en: 'There is nothing here yet.', sn: 'Hapana chiripo parizvino.' },

  leaveTitle: { en: 'Leave this round?', sn: 'Siya mutambo uyu?' },
  leaveBody: { en: 'Your points are kept.', sn: 'Mapoinzi ako anochengetwa.' },
  stay: { en: 'Keep playing', sn: 'Ramba uchitamba' },
  leave: { en: 'Leave', sn: 'Siya' },

  roundDone: { en: 'Round finished!', sn: 'Wapedza!' },
  livesGone: { en: 'No lives left', sn: 'Upenyu hwapera' },
  livesGoneBody: {
    en: 'Read the answers below, then start again with three lives. Your points go back to zero.',
    sn: 'Verenga mhinduro dziri pasi, wotanga patsva neupenyu hutatu. Mapoinzi anodzokera pa0.',
  },
  starsLabel: { en: '{n} of 3 stars', sn: 'Nyeredzi {n} pa3' },
  correctCount: { en: 'Correct', sn: 'Zvakarurama' },
  score: { en: 'Points', sn: 'Mapoinzi' },
  rank: { en: 'Rank', sn: 'Chinzvimbo' },
  'result.correct': { en: 'Correct', sn: 'Zvakarurama' },
  'result.missed': { en: 'Missed', sn: 'Zvakapotsa' },
  'result.skipped': { en: 'Skipped', sn: 'Zvakapfuurwa' },
  playAgain: { en: 'Play again', sn: 'Tambazve' },
  startAgain: { en: 'Start again', sn: 'Tanga patsva' },
  chooseAnother: { en: 'Choose another genre', sn: 'Sarudza chimwe' },

  learnTitle: { en: 'Learn them all', sn: 'Dzidza zvose' },
  learnDesc: { en: 'Every saying with its meaning', sn: 'Chirevo chimwe nechimwe nezvachinoreva' },
  search: { en: 'Search', sn: 'Tsvaga' },
  filterAll: { en: 'All', sn: 'Zvose' },
  noResults: { en: 'Nothing matches that search.', sn: 'Hapana chawanikwa.' },
  literally: { en: 'In English', sn: 'NeChirungu' },
  meaning: { en: 'What it means', sn: 'Zvazvinoreva' },
  whenUsed: { en: 'How it is used', sn: 'Mashandisirwo' },
  watchAgain: { en: 'Tap the word to see it again', sn: 'Dzvanya izwi urionezve' },
  teachers: { en: 'Teachers', sn: 'Vadzidzisi' },
} as const;

export type StringKey = keyof typeof STRINGS;
export type Vars = Record<string, string | number>;

export interface Translated {
  /** Shown large. */
  primary: string;
  /** Shown smaller, only in the bilingual mode. */
  secondary?: string;
}

function fill(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

export function translate(lang: Lang, key: StringKey, vars?: Vars): Translated {
  const en = fill(STRINGS[key].en, vars);
  const sn = fill(STRINGS[key].sn, vars);
  if (lang === 'en') return { primary: en };
  if (lang === 'sn') return { primary: sn };
  return { primary: sn, secondary: en };
}

/** Plain string for labels read by screen readers. */
export function plain(lang: Lang, key: StringKey, vars?: Vars): string {
  const { primary, secondary } = translate(lang, key, vars);
  return secondary ? `${primary} (${secondary})` : primary;
}
