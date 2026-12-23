import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TeacherPage from '@/app/teacher/page';
import { App } from '@/components/App';
import { IdeophoneStage } from '@/components/content/IdeophoneStage';
import { BASE_DATA, MutaurosiriCategory } from '@/data/mutaurosiri';
import { firstHalf } from '@/lib/performance';
import { loadCustomData } from '@/lib/mutaurosiri-utils';
import { chooseLanguage, renderApp } from './helpers';

const user = userEvent.setup();
const press = (name: RegExp | string) => user.click(screen.getByRole('button', { name }));

async function play(genre: RegExp) {
  chooseLanguage('en');
  renderApp(<App />);
  await press(genre);
  await press('Start');
}

function currentAnswer(genre: MutaurosiriCategory) {
  const text = document.querySelector('main')!.textContent!;
  return BASE_DATA[genre].find(i => text.includes(firstHalf(i.prompt)))!.answer;
}

const answer = async (text: string) => {
  await user.type(screen.getByLabelText(/end\?|mean\?|happening\?/), text);
  await press('Check');
};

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
  it('proverbs: the two halves join when answered', async () => {
    await play(/^Proverbs/);
    expect(screen.getByTestId('proverb')).toHaveAttribute('data-state', 'open');
    const right = currentAnswer('proverbs');
    await answer(right);
    expect(screen.getByTestId('proverb')).toHaveAttribute('data-state', 'correct');
    expect(within(screen.getByTestId('proverb')).getByText(right)).toBeInTheDocument();
    expect(screen.getByText('Correct!')).toBeInTheDocument();
  });

  it('metaphors: the card turns over, and the meaning is not in the page before that', async () => {
    await play(/^Metaphors/);
    const right = currentAnswer('metaphors');
    expect(screen.queryByText(right)).not.toBeInTheDocument();
    await answer('zzz');
    expect(screen.getByTestId('metaphor')).toHaveAttribute('data-flipped', 'true');
    expect(screen.getByText(right)).toBeInTheDocument();
    expect(screen.getByText('You wrote: zzz')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '2 lives left' })).toBeInTheDocument();
  });

  it('ideophones: the word performs only once answered', async () => {
    await play(/^Ideophones/);
    expect(screen.getByTestId('ideophone-stage')).toHaveAttribute('data-playing', 'false');
    await answer(currentAnswer('ideophones'));
    expect(screen.getByTestId('ideophone-stage')).toHaveAttribute('data-playing', 'true');
  });

  it('clears the answer box for the next question and shows the hint on request', async () => {
    await play(/^Proverbs/);
    await user.type(screen.getByLabelText('How does it end?'), 'half an ans');
    await press('Hint');
    const text = document.querySelector('main')!.textContent!;
    expect(BASE_DATA.proverbs.some(p => text.includes(p.clue))).toBe(true);
    await press('Skip');
    expect(screen.getByLabelText('How does it end?')).toHaveValue('');
    expect(screen.getByText('2 of 5')).toBeInTheDocument();
  });

  it('finishes with results, then plays again', async () => {
    await play(/^Proverbs/);
    await answer(currentAnswer('proverbs'));
    await press('Next');
    for (let i = 0; i < 3; i++) await press('Skip');
    vi.mocked(window.scrollTo).mockClear();
    await press('Skip');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByText('Round finished!')).toBeInTheDocument();
    expect(screen.getByText('1/5')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '1 of 3 stars' })).toBeInTheDocument();
    await press('Play again');
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
  });

  it('goes home from the results', async () => {
    await play(/^Proverbs/);
    for (let i = 0; i < 5; i++) await press('Skip');
    await press('Home');
    expect(screen.getByRole('button', { name: /^Metaphors/ })).toBeInTheDocument();
  });

  it('shows the last answer before saying the lives are gone, then starts afresh', async () => {
    await play(/^Proverbs/);
    for (let i = 0; i < 3; i++) {
      await answer('zzz');
      expect(screen.getByText('Not quite. Here is the answer.')).toBeInTheDocument();
      await press(i < 2 ? 'Next' : 'See my results');
    }
    expect(screen.getByText('No lives left')).toBeInTheDocument();
    await press('Start again');
    expect(screen.getByRole('img', { name: '3 lives left' })).toBeInTheDocument();
  });

  it('asks before leaving, and leaving goes home', async () => {
    await play(/^Proverbs/);
    await press('Leave');
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Keep playing' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await press('Leave');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Leave' }));
    expect(screen.getByRole('button', { name: /^Metaphors/ })).toBeInTheDocument();
  });

  it('steps back one screen with the browser back button', async () => {
    await play(/^Proverbs/);
    act(() => window.history.back());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument());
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

describe('teacher panel', () => {
  it('needs the PIN, then saves an item', async () => {
    renderApp(<TeacherPage />);
    await user.type(screen.getByLabelText('Teacher PIN'), '9999');
    await press('Unlock');
    expect(screen.getByRole('alert')).toHaveTextContent('Incorrect PIN.');
    await user.clear(screen.getByLabelText('Teacher PIN'));
    await user.type(screen.getByLabelText('Teacher PIN'), '1234');
    await press('Unlock');
    await press('Add learning item');
    expect(screen.getByRole('status')).toHaveTextContent('Please complete all required fields');
    for (const [label, value] of [
      ['Prompt', 'Chara chimwe ____'],
      ['Answer', 'hachitswanyi inda'],
      ['English meaning', 'One thumb cannot crush a louse.'],
      ['Clue', 'Think of hands.'],
      ['Explanation', 'People need each other.'],
      ['Image URL or local path', '/mutaurosiri/hare_grass.svg'],
    ])
      await user.type(screen.getByLabelText(label), value);
    await press('Add learning item');
    expect(screen.getByRole('status')).toHaveTextContent('New item added');
    expect(loadCustomData().proverbs?.[0]).toMatchObject({ id: 16, prompt: 'Chara chimwe ____' });
  });
});
