import type { Variant } from '../data/types';

interface VariantSelectorProps {
  variants: Variant[];
  activeVariantId?: string;
  onSelect: (variantId: string) => void;
}

export function VariantSelector({ variants, activeVariantId, onSelect }: VariantSelectorProps) {
  return (
    <div className="variant-selector">
      {variants.map((v) => (
        <button
          key={v.id}
          type="button"
          className={`variant-chip ${activeVariantId === v.id ? 'variant-chip--active' : ''}`}
          onClick={() => onSelect(v.id)}
        >
          <img src={v.swatch} alt="" className="variant-chip__swatch" loading="lazy" />
          <span>{v.label}</span>
        </button>
      ))}
    </div>
  );
}
