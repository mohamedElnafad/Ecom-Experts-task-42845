import type { StepConfig } from '../data/steps';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

interface AccordionStepProps {
  step: StepConfig;
  index: number;
  isLast: boolean;
  nextStepTitle?: string;
  onNext: () => void;
}

export function AccordionStep({ step, index, isLast, nextStepTitle, onNext }: AccordionStepProps) {
  const { products, openStep, setOpenStep, selectedCountForStep } = useStore();
  const isOpen = openStep === step.id;
  const count = selectedCountForStep(step.id);
  const stepProducts = products.filter((p) => step.categories.includes(p.category));

  return (
    <div className={`accordion-step ${isOpen ? 'accordion-step--open' : ''}`}>
      <button
        type="button"
        className="accordion-step__header"
        onClick={() => setOpenStep(isOpen ? '' : step.id)}
      >
        <div className="accordion-step__heading">
          <span className="accordion-step__label">STEP {index + 1} OF 4</span>
          <div className="accordion-step__title-row">
            <img src={step.icon} alt="" width={20} height={20} />
            <span className="accordion-step__title">{step.title}</span>
          </div>
        </div>
        <div className="accordion-step__state">
          {count > 0 && <span className="accordion-step__count">{count} selected</span>}
          <img
            src={isOpen ? '/assets/icons/chevron-up.svg' : '/assets/icons/chevron-down.svg'}
            alt=""
            width={14}
            height={14}
          />
        </div>
      </button>
      {isOpen && (
        <div className="accordion-step__body">
          <div className="product-grid">
            {stepProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {!isLast && (
            <button type="button" className="accordion-step__next" onClick={onNext}>
              Next: {nextStepTitle}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
