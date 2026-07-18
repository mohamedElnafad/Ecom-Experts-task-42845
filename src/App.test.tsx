import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

function getCardByTitle(title: string) {
  const el = Array.from(document.querySelectorAll('.product-card__title')).find((n) => n.textContent === title);
  return el!.closest('.product-card') as HTMLElement;
}

function getReviewLineByTitle(title: string) {
  const el = Array.from(document.querySelectorAll('.review-line__name')).find((n) => n.textContent?.startsWith(title));
  return el!.closest('.review-line') as HTMLElement;
}

describe('accordion', () => {
  it('opens step 1 by default and collapses others', () => {
    render(<App />);
    expect(screen.getByText('Choose your cameras').closest('.accordion-step')).toHaveClass('accordion-step--open');
    expect(screen.getByText('Choose your plan').closest('.accordion-step')).not.toHaveClass('accordion-step--open');
  });

  it('Next button advances to the following step', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Next: Choose your plan/i }));

    expect(screen.getByText('Choose your plan').closest('.accordion-step')).toHaveClass('accordion-step--open');
    expect(screen.getByText('Choose your cameras').closest('.accordion-step')).not.toHaveClass('accordion-step--open');
  });

  it('clicking a header toggles that step open/closed', async () => {
    const user = userEvent.setup();
    render(<App />);
    const sensorsHeader = screen.getByText('Choose your sensors').closest('button')!;

    await user.click(sensorsHeader);
    expect(screen.getByText('Choose your sensors').closest('.accordion-step')).toHaveClass('accordion-step--open');

    await user.click(sensorsHeader);
    expect(screen.getByText('Choose your sensors').closest('.accordion-step')).not.toHaveClass('accordion-step--open');
  });
});

describe('card <-> review panel sync', () => {
  it('bumping a card stepper updates the matching review-panel line', async () => {
    const user = userEvent.setup();
    render(<App />);

    const card = getCardByTitle('Wyze Cam v4');
    const cardIncrement = within(card).getByLabelText('Increase quantity');
    await user.click(cardIncrement);

    const reviewLine = getReviewLineByTitle('Wyze Cam v4');
    expect(within(reviewLine).getByText('2')).toBeInTheDocument();
  });

  it('editing the review-panel stepper updates the card back', async () => {
    const user = userEvent.setup();
    render(<App />);

    const reviewLine = getReviewLineByTitle('Wyze Cam Pan v3');
    await user.click(within(reviewLine).getByLabelText('Increase quantity'));

    const card = getCardByTitle('Wyze Cam Pan v3');
    expect(within(card).getByText('3')).toBeInTheDocument();
  });

  it("switching variant chips shows that variant's own quantity, and both remain in the review panel", async () => {
    const user = userEvent.setup();
    render(<App />);

    const card = getCardByTitle('Wyze Cam v4');
    // seed: white = 1 (default active variant)
    expect(within(card).getByText('1')).toBeInTheDocument();

    await user.click(within(card).getByText('Black'));
    // switching to Black (untouched) shows 0
    expect(within(card).getByText('0')).toBeInTheDocument();

    await user.click(within(card).getByLabelText('Increase quantity'));
    await user.click(within(card).getByLabelText('Increase quantity'));
    // Black now at 2, White untouched at 1 - both should appear as separate review lines
    const reviewLines = Array.from(document.querySelectorAll('.review-line__name')).filter((el) =>
      el.textContent?.includes('Wyze Cam v4')
    );
    expect(reviewLines).toHaveLength(2);
  });
});
