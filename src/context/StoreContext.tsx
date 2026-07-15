import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import productsData from '../data/products.json';
import { STEPS } from '../data/steps';
import type { Product } from '../data/types';

const PRODUCTS = productsData as Product[];

export function lineKey(productId: string, variantId?: string) {
  return variantId ? `${productId}:${variantId}` : productId;
}

export interface ReviewLine {
  key: string;
  product: Product;
  variantId?: string;
  variantLabel?: string;
  qty: number;
  lineTotal: number;
}

interface StoreState {
  products: Product[];
  selections: Record<string, number>;
  activeVariant: Record<string, string>;
  openStep: string;
  setOpenStep: (stepId: string) => void;
  getActiveVariant: (productId: string) => string | undefined;
  setActiveVariant: (productId: string, variantId: string) => void;
  getQty: (productId: string, variantId?: string) => number;
  setQty: (productId: string, variantId: string | undefined, qty: number) => void;
  selectedCountForStep: (stepId: string) => number;
  reviewLines: ReviewLine[];
  subtotal: number;
  compareSubtotal: number;
  savings: number;
}

const StoreContext = createContext<StoreState | null>(null);

function buildInitialSelections() {
  const selections: Record<string, number> = {};
  const activeVariant: Record<string, string> = {};
  for (const p of PRODUCTS) {
    const defaultVariant = p.variants?.[0]?.id;
    if (defaultVariant) activeVariant[p.id] = defaultVariant;
    if (p.seedQty) {
      selections[lineKey(p.id, defaultVariant)] = p.seedQty;
    }
  }
  return { selections, activeVariant };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(buildInitialSelections, []);
  const [selections, setSelections] = useState<Record<string, number>>(initial.selections);
  const [activeVariant, setActiveVariantState] = useState<Record<string, string>>(initial.activeVariant);
  const [openStep, setOpenStep] = useState<string>(STEPS[0].id);

  const getActiveVariant = (productId: string) => activeVariant[productId];

  const setActiveVariant = (productId: string, variantId: string) => {
    setActiveVariantState((prev) => ({ ...prev, [productId]: variantId }));
  };

  const getQty = (productId: string, variantId?: string) => selections[lineKey(productId, variantId)] ?? 0;

  const setQty = (productId: string, variantId: string | undefined, qty: number) => {
    const clamped = Math.max(0, qty);
    setSelections((prev) => ({ ...prev, [lineKey(productId, variantId)]: clamped }));
  };

  const selectedCountForStep = (stepId: string) => {
    const step = STEPS.find((s) => s.id === stepId);
    if (!step) return 0;
    let count = 0;
    for (const p of PRODUCTS) {
      if (!step.categories.includes(p.category)) continue;
      if (p.variants) {
        const anySelected = p.variants.some((v) => (selections[lineKey(p.id, v.id)] ?? 0) > 0);
        if (anySelected) count += 1;
      } else if ((selections[lineKey(p.id)] ?? 0) > 0) {
        count += 1;
      }
    }
    return count;
  };

  const reviewLines = useMemo<ReviewLine[]>(() => {
    const lines: ReviewLine[] = [];
    for (const p of PRODUCTS) {
      if (p.variants) {
        for (const v of p.variants) {
          const qty = selections[lineKey(p.id, v.id)] ?? 0;
          if (qty > 0) {
            lines.push({ key: lineKey(p.id, v.id), product: p, variantId: v.id, variantLabel: v.label, qty, lineTotal: p.price * qty });
          }
        }
      } else {
        const qty = selections[lineKey(p.id)] ?? 0;
        if (qty > 0) {
          lines.push({ key: lineKey(p.id), product: p, qty, lineTotal: p.price * qty });
        }
      }
    }
    return lines;
  }, [selections]);

  const subtotal = reviewLines.reduce((sum, l) => sum + l.lineTotal, 0);
  const compareSubtotal = reviewLines.reduce((sum, l) => sum + (l.product.compareAtPrice ?? l.product.price) * l.qty, 0);
  const savings = Math.max(0, compareSubtotal - subtotal);

  const value: StoreState = {
    products: PRODUCTS,
    selections,
    activeVariant,
    openStep,
    setOpenStep,
    getActiveVariant,
    setActiveVariant,
    getQty,
    setQty,
    selectedCountForStep,
    reviewLines,
    subtotal,
    compareSubtotal,
    savings
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
