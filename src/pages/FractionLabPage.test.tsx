import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { routes } from '@/app/router';
import { MathLine } from '@/components/fractions/MathLine';
import { fractionLesson } from '@/content/grade5/fractionLessons';
import { useProgressStore } from '@/state/progressStore';

beforeEach(() => {
  useProgressStore.setState({ status: 'ready', cards: {}, bookmarks: {}, quizScores: {}, fractionLessons: {} });
});

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
  return userEvent.setup();
}

const saved = (id: string) => useProgressStore.getState().fractionLessons[id];
const status = () => screen.getByRole('status');

/** Opens the practice part and returns a helper that types an answer and presses Enter. */
async function openPractice(id: string) {
  const user = renderAt(`/fractions/${id}`);
  await user.click(screen.getByRole('button', { name: /Go to practice/ }));
  const answer = async (values: { Whole?: string; Top?: string; Bottom?: string }) => {
    for (const label of ['Whole', 'Top', 'Bottom'] as const) {
      const box = screen.getByLabelText(label);
      await user.clear(box);
      if (values[label]) await user.type(box, values[label]);
    }
    await user.keyboard('{Enter}');
  };
  return { user, answer };
}

describe('Fraction display', () => {
  it('stacks mixed numbers and reads them in words', () => {
    const { container } = render(<MathLine text="2 1/6 − n" />);
    expect(screen.getByText('2 and 1 sixth')).toHaveClass('sr-only');
    expect(container.querySelector('.frac-num')).toHaveTextContent('1');
    expect(container.querySelector('.frac-den')).toHaveTextContent('6');
  });

  it('shows the old and new number when canceling', () => {
    const { container } = render(<MathLine text="{3>1}/4" />);
    expect(container.querySelector('.frac-canceled')).toHaveTextContent('3');
    expect(container.querySelector('.frac-now')).toHaveTextContent('1');
    expect(screen.getByText('3 canceled to 1, over 4')).toBeInTheDocument();
  });
});

describe('Fraction Lab', () => {
  it('opens from the Fractions topic and lists every lesson', async () => {
    const user = renderAt('/topics/fractions');
    await user.click(screen.getByRole('link', { name: /Open the Fraction Lab/ }));
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(6);
    await user.click(screen.getByRole('link', { name: /Simplify a fraction/ }));
    expect(screen.getByRole('heading', { level: 1, name: /Simplify a fraction/ })).toBeInTheDocument();
  });

  it('reveals the example one step at a time, then goes on to practice', async () => {
    const user = renderAt('/fractions/simplify');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    const steps = screen.getByRole('list', { name: 'Steps' });
    expect(within(steps).queryAllByRole('listitem')).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Show the first step' }));
    expect(within(steps).getAllByRole('listitem')).toHaveLength(1);
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Show the next step' }));
    expect(within(steps).getAllByRole('listitem')).toHaveLength(4);

    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Show the first step' }));
    await user.click(screen.getByRole('button', { name: 'Show the next step' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Why it works/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Watch out for/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start practice' }));
    expect(screen.getByText('Question 1 of 5')).toBeInTheDocument();
  });

  it('works with the number pad, saves progress and continues where it left off', async () => {
    const { user } = await openPractice('simplify');
    const pad = within(screen.getByRole('group', { name: 'Number pad' }));
    await user.click(pad.getByRole('button', { name: '2' }));
    await user.click(screen.getByLabelText('Bottom'));
    await user.click(pad.getByRole('button', { name: '5' }));
    await user.click(pad.getByRole('button', { name: 'Check answer' }));
    expect(status()).toHaveTextContent('Correct!');
    expect(saved('simplify')?.solved).toHaveLength(1);
    cleanup();

    await openPractice('simplify');
    expect(screen.getByText('Question 2 of 5')).toBeInTheDocument();
    cleanup();

    renderAt('/fractions');
    expect(screen.getByText('1 of 5 solved')).toBeInTheDocument();
  });

  it('keeps typing in the same box after deleting its only digit', async () => {
    const { user } = await openPractice('divide');
    const pad = within(screen.getByRole('group', { name: 'Number pad' }));
    await user.click(screen.getByLabelText('Whole'));
    await user.click(pad.getByRole('button', { name: '3' }));
    await user.click(pad.getByRole('button', { name: 'Delete' }));
    await user.click(pad.getByRole('button', { name: '2' }));
    expect(screen.getByLabelText('Whole')).toHaveValue('2');
  });

  it('gives a hint after one miss and the steps after two', async () => {
    const { user, answer } = await openPractice('divide');
    await answer({ Top: '1', Bottom: '0' });
    expect(status()).toHaveTextContent(/can’t be 0/);
    await answer({ Top: '3', Bottom: '8' });
    expect(status()).toHaveTextContent(/without flipping/);
    expect(screen.queryByRole('list', { name: 'Steps' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByLabelText('Top')).toHaveValue('');
    expect(status()).toHaveTextContent(/without flipping/);
    await answer({ Top: '3', Bottom: '2' });
    expect(status()).toHaveTextContent(/first fraction got flipped/);
    expect(screen.getByRole('list', { name: 'Steps' })).toBeInTheDocument();
    expect(saved('divide')).toMatchObject({ solved: [], practiceAgain: [expect.any(String)] });

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await answer({ Top: '2', Bottom: '3' });
    expect(status()).toHaveTextContent('Correct!');
    expect(saved('divide')).toMatchObject({ solved: [expect.any(String)], practiceAgain: [expect.any(String)] });
  });

  it('counts a right answer that could be simpler, and invites another go', async () => {
    const { user, answer } = await openPractice('divide');
    await answer({ Top: '4', Bottom: '6' });
    expect(status()).toHaveTextContent('Correct! Can you make it simpler?');
    expect(saved('divide')?.solved).toHaveLength(1);
    await answer({ Top: '1', Bottom: '3' });
    expect(status()).toHaveTextContent(/still counts/);
    await answer({ Top: '2', Bottom: '3' });
    await user.click(screen.getByRole('button', { name: 'Next problem' }));
    await answer({ Whole: '2' });
    expect(status()).toHaveTextContent('Correct!');
    expect(saved('divide')?.solved).toHaveLength(2);
  });

  it('asks for x when the problem uses x', async () => {
    const lesson = fractionLesson('unknown')!;
    const at = lesson.practice.findIndex((p) => p.letter === 'x');
    useProgressStore.setState({ fractionLessons: { unknown: { solved: lesson.practice.slice(0, at).map((p) => p.id), practiceAgain: [], extraSolved: 0 } } });
    const { answer } = await openPractice('unknown');
    expect(screen.getByText('Find x')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Your answer' })).toHaveTextContent('x =');
    await answer({ Whole: '2', Top: '1', Bottom: '4' });
    expect(status()).toHaveTextContent('Correct!');
  });

  it('finishes with a summary and generates more practice', async () => {
    const { user, answer } = await openPractice('challenge');
    await answer({ Whole: '1', Top: '5', Bottom: '6' });
    await user.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.getByRole('heading', { name: /1 of 1 solved/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'More practice' }));
    expect(screen.getByText(/problem 1 ·/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Question' })).toBeInTheDocument();
  });

  it('shows the not-found page for an unknown lesson', () => {
    renderAt('/fractions/nope');
    expect(screen.queryByRole('button', { name: /practice/ })).not.toBeInTheDocument();
  });
});
