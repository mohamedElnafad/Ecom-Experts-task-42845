import { STEPS } from '../data/steps';
import { useStore } from '../context/StoreContext';
import { AccordionStep } from './AccordionStep';

export function Builder() {
  const { setOpenStep } = useStore();

  return (
    <div className="builder">
      {STEPS.map((step, i) => (
        <AccordionStep
          key={step.id}
          step={step}
          index={i}
          isLast={i === STEPS.length - 1}
          nextStepTitle={STEPS[i + 1]?.title}
          onNext={() => setOpenStep(STEPS[i + 1]?.id ?? '')}
        />
      ))}
    </div>
  );
}
