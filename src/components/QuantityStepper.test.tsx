import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuantityStepper } from './QuantityStepper';

describe('QuantityStepper', () => {
  it('calls onChange with qty + 1 / qty - 1', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<QuantityStepper qty={2} onChange={onChange} />);

    await user.click(screen.getByLabelText('Increase quantity'));
    expect(onChange).toHaveBeenCalledWith(3);

    await user.click(screen.getByLabelText('Decrease quantity'));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it('disables the decrease button at the minimum', () => {
    render(<QuantityStepper qty={0} onChange={() => {}} />);
    expect(screen.getByLabelText('Decrease quantity')).toBeDisabled();
    expect(screen.getByLabelText('Increase quantity')).not.toBeDisabled();
  });

  it('disables both buttons when locked', () => {
    render(<QuantityStepper qty={1} onChange={() => {}} disabled />);
    expect(screen.getByLabelText('Decrease quantity')).toBeDisabled();
    expect(screen.getByLabelText('Increase quantity')).toBeDisabled();
  });
});
