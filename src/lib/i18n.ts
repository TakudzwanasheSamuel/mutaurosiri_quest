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

  'genre.proverbs': { en: 'Proverbs', sn: 'Tsumo' },
  'genre.metaphors': { en: 'Metaphors', sn: 'Madimikira' },
  'genre.ideophones': { en: 'Ideophones', sn: 'Nyaudzosingwi' },
  'desc.proverbs': { en: 'Join the two halves', sn: 'Batanidza zvikamu zviviri' },
  'desc.metaphors': { en: 'Find the real meaning', sn: 'Tsvaga zvazvinoreva' },
  'desc.ideophones': { en: 'Words you can see and hear', sn: 'Mazwi aunoona nekunzwa' },

  'about.proverbs': {
    en: 'A proverb is a wise saying in two halves. You get the first half and build the second.',
    sn: 'Tsumo chirevo cheungwaru chine zvikamu zviviri. Unopiwa chekutanga, iwe wovaka chechipiri.',
  },
  'about.metaphors': {
    en: 'A metaphor says one thing and means another. Look at the picture, then find what it really means.',
    sn: 'Dimikira rinotaura chimwe richireva chimwe. Tarisa mufananidzo wotsvaga zvarinoreva.',
  },
  'about.ideophones': {
    en: 'An ideophone paints an action with sound. Match each word to what is happening.',
    sn: 'Nyaudzosingwi inoratidza chiito nemutinhimira. Batanidza izwi nezviri kuitika.',
  },

  howItWorks: { en: 'How to play', sn: 'Matambiro' },
  ruleTries: { en: 'You have two tries for every question.', sn: 'Une mikana miviri pamubvunzo wega wega.' },
  ruleStar: { en: 'Right first time, with no hint, earns a star.', sn: 'Kurira pakutanga usina zano kunokupa nyeredzi.' },
  ruleBack: { en: 'Sayings you miss come back so you can learn them.', sn: 'Zvaunopotsa zvinodzoka kuti uzvidzidze.' },
  howToAnswer: { en: 'How to answer', sn: 'Kupindura' },
  modeTap: { en: 'Tap', sn: 'Dzvanya' },
  modeType: { en: 'Type (harder)', sn: 'Nyora (zvakaoma)' },
  start: { en: 'Start', sn: 'Tanga' },

  progress: { en: '{n} of {total}', sn: '{n} pa{total}' },
  'ask.proverbs': { en: 'How does it end?', sn: 'Inopera sei?' },
  'ask.metaphors': { en: 'What does it really mean?', sn: 'Rinorevei chaizvo?' },
  'ask.picture': { en: 'Which picture shows this word?', sn: 'Mufananidzo upi unoratidza izwi iri?' },
  'ask.word': { en: 'Which word is this?', sn: 'Izwi racho nderipi?' },
  'ask.ideophones': { en: 'What is happening?', sn: 'Chii chiri kuitika?' },
  answerLabel: { en: 'Your answer', sn: 'Mhinduro yako' },
  tapWords: { en: 'Tap the words in order', sn: 'Dzvanya mazwi akatevedzana' },
  removeWord: { en: 'Take back {w}', sn: 'Bvisa {w}' },
  meet: { en: 'A new one to learn', sn: 'Chitsva chekudzidza' },
  gotIt: { en: 'Got it', sn: 'Ndazvinzwa' },
  practice: { en: 'One more look', sn: 'Ngatidzokororei' },
  check: { en: 'Check', sn: 'Ongorora' },
  hint: { en: 'Hint', sn: 'Zano' },
  listen: { en: 'Listen', sn: 'Teerera' },
  listenAnswer: { en: 'Hear the answer', sn: 'Teerera mhinduro' },
  correct: { en: 'Correct!', sn: 'Ndizvo!' },
  helped: { en: 'Correct! You got there.', sn: 'Ndizvo! Wazokwanisa.' },
  tryAgain: { en: 'Not quite. Try once more.', sn: 'Kwete. Edza zvakare kamwe chete.' },
  answerIs: { en: 'Here is the answer.', sn: 'Hechino mhinduro.' },
  showMe: { en: 'Show me', sn: 'Ndiratidze' },
  starEarned: { en: 'You earned a star', sn: 'Wawana nyeredzi' },
  next: { en: 'Next', sn: 'Zvinotevera' },
  seeResults: { en: 'See my results', sn: 'Ona zvandawana' },
  noItems: { en: 'There is nothing here yet.', sn: 'Hapana chiripo parizvino.' },

  leaveTitle: { en: 'Leave this round?', sn: 'Siya mutambo uyu?' },
  leaveBody: { en: 'Your stars are kept.', sn: 'Nyeredzi dzako dzinochengetwa.' },
  stay: { en: 'Keep playing', sn: 'Ramba uchitamba' },
  leave: { en: 'Leave', sn: 'Siya' },

  roundDone: { en: 'Round finished!', sn: 'Wapedza!' },
  starsLabel: { en: '{n} of 3 stars', sn: 'Nyeredzi {n} pa3' },
  'result.first': { en: 'Right first time', sn: 'Zvakarurama pakutanga' },
  'result.helped': { en: 'Got there with help', sn: 'Zvakwaniswa nerubatsiro' },
  'result.shown': { en: 'Still learning', sn: 'Zvichiri kudzidzwa' },
  starTotal: { en: '{n} of {max} stars', sn: 'Nyeredzi {n} pa{max}' },
  'rank.starter': { en: 'Starter', sn: 'Mutangi' },
  'rank.explorer': { en: 'Heritage Explorer', sn: 'Muongorori weNhaka' },
  'rank.champion': { en: 'Culture Champion', sn: 'Shasha yeTsika' },
  'rank.master': { en: 'Nhaka Master', sn: 'Nyanzvi yeNhaka' },
  rank: { en: 'Rank', sn: 'Chinzvimbo' },
  playAgain: { en: 'Play again', sn: 'Tambazve' },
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
  beingChecked: { en: 'Still being checked by our reviewers', sn: 'Vaongorori vachiri kuzviongorora' },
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
