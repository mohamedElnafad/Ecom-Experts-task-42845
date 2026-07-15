import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  qty: number;
  onChange: (qty: number) => void;
  disabled?: boolean;
  min?: number;
}

export function QuantityStepper({ qty, onChange, disabled, min = 0 }: QuantityStepperProps) {
  return (
    <div className={`stepper ${disabled ? 'stepper--disabled' : ''}`}>
      <button
        type="button"
        className="stepper__btn"
        disabled={disabled || qty <= min}
        onClick={() => onChange(qty - 1)}
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <span className="stepper__value">{qty}</span>
      <button
        type="button"
        className="stepper__btn"
        disabled={disabled}
        onClick={() => onChange(qty + 1)}
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
