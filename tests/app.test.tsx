import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/components/App';
import { IdeophoneStage } from '@/components/content/IdeophoneStage';
import { BASE_DATA, MutaurosiriCategory } from '@/data/mutaurosiri';
import { EMPTY_GAME, GameState, LITERAL } from '@/lib/game';
import { CONTENT_KEY } from '@/context/ContentContext';
import { Saying, fromItem } from '@/lib/content';
import { MUTAUROSIRI_STORAGE } from '@/lib/mutaurosiri-utils';
import { asChoice } from '@/lib/saying';
import { readJSON, writeJSON } from '@/lib/storage';
import { chooseLanguage, renderApp } from './helpers';

const user = userEvent.setup();
const press = (name: RegExp | string) => user.click(screen.getByRole('button', { name }));

type Genre = MutaurosiriCategory;
const NAMES: Record<Genre, RegExp> = { proverbs: /^Proverbs/, metaphors: /^Metaphors/, ideophones: /^Ideophones/ };

/** Marks every saying as already met, so a round opens on its first question. */
const alreadyMet = () =>
  writeJSON(MUTAUROSIRI_STORAGE.game, {
    progress: Object.fromEntries(Object.values(BASE_DATA).flat().map(i => [i.id, { stars: 0, due: false }])),
    round: null,
  });

async function play(genre: Genre, { met = true, type = false } = {}) {
  chooseLanguage('en');
  if (met) alreadyMet();
  const view = renderApp(<App />);
  await press(NAMES[genre]);
  if (type) await press('Type (harder)');
  await press('Start');
  return view;
}

const saved = () => readJSON<GameState>(MUTAUROSIRI_STORAGE.game, EMPTY_GAME);

/** What is being asked right now, read from the saved game. */
function current(genre: Genre) {
  const round = saved().round!;
  const step = round.steps[round.at];
  if (step.type !== 'ask') throw new Error('Not a question');
  return { question: step.question, item: BASE_DATA[genre].find(i => i.id === step.question.itemId)! };
}

const tray = () => within(screen.getByRole('group', { name: 'Tap the words in order' }));
const optionButton = (genre: Genre, id: string) => {
  const { question, item } = current(genre);
  const option = id === LITERAL ? item : BASE_DATA[genre].find(i => String(i.id) === id)!;
  const text = { meaning: id === LITERAL ? asChoice(option.english) : option.answer, picture: option.english, word: option.prompt }[question.kind as 'meaning'];
  return screen.getByRole('button', { name: text });
};

async function answerRight(genre: Genre) {
  const { question, item } = current(genre);
  if (question.kind === 'tiles') {
    for (const word of item.answer.split(' ')) await user.click(tray().getAllByRole('button', { name: word }).find(b => !(b as HTMLButtonElement).disabled)!);
    await press('Check');
  } else if (question.kind === 'type') {
    await user.type(screen.getByLabelText(/end\?|mean\?|happening\?/), item.answer);
    await press('Check');
  } else await user.click(optionButton(genre, String(item.id)));
}

async function answerWrong(genre: Genre) {
  const { question, item } = current(genre);
  const { wrong } = saved().round!;
  if (question.kind === 'tiles') {
    const bad = question.tiles!.find(t => !item.answer.split(' ').includes(t))!;
    await user.click(tray().getByRole('button', { name: bad }));
    await press('Check');
  } else await user.click(optionButton(genre, question.options!.find(o => o !== String(item.id) && !wrong.includes(o))!));
}

beforeEach(() => window.history.replaceState(null, ''));

describe('first visit', () => {
  it('asks for a language, remembers it, and speaks it', async () => {
    const view = renderApp(<App />);
    await press(/^ChiShona Tanga|^ChiShonaTanga/);
    expect(screen.getByRole('button', { name: /Tsumo/ })).toBeInTheDocument();
    expect(screen.queryByText('Proverbs')).not.toBeInTheDocument();
    expect(document.documentElement.lang).toBe('sn');
    view.unmount();
    renderApp(<App />);
    expect(screen.getByRole('button', { name: /Tsumo/ })).toBeInTheDocument();
  });
});

describe('playing', () => {
  it('introduces a new saying before asking about it', async () => {
    await play('proverbs', { met: false });
    expect(screen.getByText('A new one to learn')).toBeInTheDocument();
    expect(screen.getByText('1 of 10')).toBeInTheDocument();
    await press('Got it');
    await press('Got it');
    expect(screen.getByText('How does it end?')).toBeInTheDocument();
  });

  it('proverbs: words build the ending, and the halves join', async () => {
    await play('proverbs');
    const { item } = current('proverbs');
    expect(screen.getByTestId('proverb')).toHaveAttribute('data-state', 'open');
    await answerRight('proverbs');
    expect(screen.getByTestId('proverb')).toHaveAttribute('data-state', 'correct');
    expect(within(screen.getByTestId('proverb')).getByText(item.answer)).toBeInTheDocument();
    expect(screen.getByText('You earned a star')).toBeInTheDocument();
  });

  it('proverbs: a laid word can be taken back, and right words stay after a wrong try', async () => {
    await play('proverbs');
    const { item, question } = current('proverbs');
    const [first] = item.answer.split(' ');
    const bad = question.tiles!.find(t => !item.answer.split(' ').includes(t))!;
    await user.click(tray().getByRole('button', { name: bad }));
    await press(`Take back ${bad}`);
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();
    await user.click(tray().getByRole('button', { name: first }));
    await user.click(tray().getByRole('button', { name: bad }));
    await press('Check');
    expect(screen.getByText('Not quite. Try once more.')).toBeInTheDocument();
    const laid = within(screen.getByRole('list', { name: 'Your answer' }));
    expect(laid.getAllByRole('button').map(b => b.textContent)).toEqual([first]);
    expect(laid.getByRole('button', { name: first })).toBeDisabled();
  });

  it('metaphors: a wrong choice is crossed out, then the card turns to the meaning', async () => {
    await play('metaphors');
    const { item } = current('metaphors');
    const literal = optionButton('metaphors', LITERAL);
    await user.click(literal);
    expect(literal).toBeDisabled();
    expect(screen.getByTestId('metaphor')).toHaveAttribute('data-flipped', 'false');
    await answerRight('metaphors');
    expect(screen.getByTestId('metaphor')).toHaveAttribute('data-flipped', 'true');
    expect(screen.getByText(item.answer)).toBeInTheDocument();
    expect(screen.getByText('Correct! You got there.')).toBeInTheDocument();
    expect(screen.queryByText('You earned a star')).not.toBeInTheDocument();
  });

  it('ideophones: never shows the word and its picture together until answered', async () => {
    await play('ideophones');
    for (let i = 0; i < 5; i++) {
      const { question, item } = current('ideophones');
      const stage = screen.queryByTestId('ideophone-stage');
      if (question.kind === 'word') {
        expect(stage).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Listen' })).not.toBeInTheDocument();
      } else {
        expect(stage).toHaveAttribute('data-playing', 'false');
        expect(screen.getAllByRole('img', { name: item.english })).toHaveLength(1);
      }
      await answerRight('ideophones');
      expect(screen.getByTestId('ideophone-stage')).toHaveAttribute('data-playing', 'true');
      await press(i < 4 ? 'Next' : 'See my results');
    }
    expect(screen.getByRole('img', { name: '3 of 3 stars' })).toBeInTheDocument();
  });

  it('shows the hint on request', async () => {
    await play('proverbs');
    const { item } = current('proverbs');
    expect(screen.queryByText(item.clue)).not.toBeInTheDocument();
    await press('Hint');
    expect(screen.getByText(item.clue)).toBeInTheDocument();
  });

  it('typing: forgives nothing silly, and clears for the next question', async () => {
    await play('metaphors', { type: true });
    await user.type(screen.getByLabelText('What does it really mean?'), 'a{Enter}');
    expect(screen.getByText('Not quite. Try once more.')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('What does it really mean?'));
    await answerRight('metaphors');
    await press('Next');
    expect(screen.getByLabelText('What does it really mean?')).toHaveValue('');
  });

  it('a refresh keeps the answer, so it cannot be scored twice', async () => {
    const view = await play('proverbs');
    await answerRight('proverbs');
    const before = saved();
    view.unmount();
    renderApp(<App />);
    expect(screen.getByText('You earned a star')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Check' })).not.toBeInTheDocument();
    expect(saved()).toEqual(before);
  });

  it('asks a missed question again at the end, then shows results at the top and plays again', async () => {
    await play('metaphors');
    const missed = current('metaphors').item;
    await answerWrong('metaphors');
    await answerWrong('metaphors');
    expect(screen.getByText('Here is the answer.')).toBeInTheDocument();
    await press('Next');
    for (let i = 0; i < 4; i++) {
      await answerRight('metaphors');
      await press('Next');
    }
    expect(screen.getByText('One more look')).toBeInTheDocument();
    expect(current('metaphors').item).toBe(missed);
    await answerRight('metaphors');
    vi.mocked(window.scrollTo).mockClear();
    await press('See my results');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByText('Round finished!')).toBeInTheDocument();
    expect(screen.getByText('4 of 45 stars, Starter')).toBeInTheDocument();
    await press('Play again');
    expect(current('metaphors').item).toBe(missed);
  });

  it('goes home from the results', async () => {
    await play('proverbs');
    while (!saved().round!.done) {
      await press('Show me');
      await press(/^Next$|^See my results$/);
    }
    expect(screen.getByRole('img', { name: '0 of 3 stars' })).toBeInTheDocument();
    await press('Home');
    expect(screen.getByRole('button', { name: /^Metaphors/ })).toBeInTheDocument();
  });

  it('asks before leaving, and leaving goes home', async () => {
    await play('proverbs');
    await press('Leave');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Keep playing' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await press('Leave');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Leave' }));
    expect(screen.getByRole('button', { name: /^Metaphors/ })).toBeInTheDocument();
    expect(saved().round).toBeNull();
  });

  it('steps back one screen with the browser back button', async () => {
    await play('proverbs');
    act(() => window.history.back());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument());
  });

  it('ignores points and lives saved by the old version', () => {
    chooseLanguage('en');
    writeJSON(MUTAUROSIRI_STORAGE.oldState, { category: 'proverbs', score: 500, lives: 0, appPhase: 'play', pool: [] });
    renderApp(<App />);
    expect(screen.getByRole('button', { name: /^Proverbs/ })).toBeInTheDocument();
    expect(screen.queryByText(/stars/)).not.toBeInTheDocument();
  });
});

describe('learning', () => {
  it('lists every saying, filters, searches, and opens one', async () => {
    chooseLanguage('en');
    renderApp(<App />);
    await press(/^Learn them all/);
    expect(screen.getAllByRole('listitem')).toHaveLength(15);
    await press('Ideophones');
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    await user.type(screen.getByRole('searchbox'), 'dark');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    await press('Ndo-o');
    const dialog = screen.getByRole('dialog', { name: 'Ndo-o' });
    expect(within(dialog).getByText('kusviba')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await press('Ndo-o');
    await user.click(screen.getByTestId('backdrop'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'), 'qqq');
    expect(screen.getByText('Nothing matches that search.')).toBeInTheDocument();
  });
});

describe('ideophone stage', () => {
  it('reads as one word to screen readers', () => {
    renderApp(<IdeophoneStage item={BASE_DATA.ideophones[4]} playing />);
    expect(screen.getByText('Ngondongondo')).toHaveClass('sr-only');
    expect(screen.getByTestId('ideophone-stage')).toHaveAttribute('data-act', 'crumble');
  });
});

describe('approved content', () => {
  const reply = (body: unknown) => vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(Response.json(body))));
  const edited: Saying = { ...fromItem('proverbs', BASE_DATA.proverbs[0]), english: 'Edited by reviewers.' };

  it('replaces, removes and adds sayings, and marks the rest as unchecked', async () => {
    reply({ items: { 1: edited, 2: { removed: true }, 900: { ...edited, id: 900, genre: 'ideophones', prompt: 'Bha', answer: 'falling' } }, showUnchecked: true });
    chooseLanguage('en');
    renderApp(<App />);
    await press(/^Learn them all/);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Bha' })).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Zizi kugara muhuku' })).not.toBeInTheDocument();
    await press('Tsuro pfupi haitemi');
    expect(screen.getByText('Edited by reviewers.')).toBeInTheDocument();
    expect(screen.queryByText(/Still being checked/)).not.toBeInTheDocument();
    await press('Close');
    await press('Kure kwegava');
    expect(screen.getByText('Still being checked by our reviewers')).toBeInTheDocument();
  });

  it('waits for the round to end before changing anything', async () => {
    let deliver = (_: Response) => {};
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(r => (deliver = r))));
    await play('proverbs');
    const { item } = current('proverbs');
    await act(async () => deliver(Response.json({ items: { [item.id]: { removed: true } }, showUnchecked: true })));
    await answerRight('proverbs');
    expect(screen.getByText('You earned a star')).toBeInTheDocument();
    await press('Leave');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Leave' }));
    await press(/^Learn them all/);
    expect(screen.getAllByRole('listitem')).toHaveLength(14);
  });

  it('keeps the last copy when offline', async () => {
    writeJSON(CONTENT_KEY, { items: { 1: edited }, showUnchecked: false });
    chooseLanguage('en');
    renderApp(<App />);
    await press(/^Learn them all/);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
});
