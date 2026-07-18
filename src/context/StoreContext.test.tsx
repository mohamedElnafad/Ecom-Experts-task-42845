import { renderHook, act } from '@testing-library/react';
import { StoreProvider, useStore, lineKey } from './StoreContext';
import type { ReactNode } from 'react';

function wrapper({ children }: { children: ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>;
}

describe('lineKey', () => {
  it('combines product and variant ids', () => {
    expect(lineKey('cam', 'white')).toBe('cam:white');
  });
  it('falls back to just the product id when no variant given', () => {
    expect(lineKey('cam')).toBe('cam');
  });
});

describe('StoreContext seed state', () => {
  it('seeds quantities from products.json on load', () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    // Wyze Cam v4 seeds 1 unit against its default (white) variant
    expect(result.current.getQty('wyze-cam-v4', 'white')).toBe(1);
    // Wyze Cam Pan v3 seeds 2 units
    expect(result.current.getQty('wyze-cam-pan-v3', 'white')).toBe(2);
    // Non-seeded cameras start at 0
    expect(result.current.getQty('wyze-duo-cam-doorbell')).toBe(0);
  });

  it('opens step 1 by default', () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    expect(result.current.openStep).toBe('cameras');
  });
});

describe('variant-bound quantity', () => {
  it('tracks each variant of a product independently', () => {
    const { result } = renderHook(() => useStore(), { wrapper });

    act(() => result.current.setQty('wyze-cam-v4', 'white', 2));
    act(() => result.current.setQty('wyze-cam-v4', 'black', 5));

    expect(result.current.getQty('wyze-cam-v4', 'white')).toBe(2);
    expect(result.current.getQty('wyze-cam-v4', 'black')).toBe(5);
  });

  it('stepper reads whichever variant is currently active, not always the first', () => {
    const { result } = renderHook(() => useStore(), { wrapper });

    // seed: white=1, black untouched
    act(() => result.current.setQty('wyze-cam-v4', 'white', 2));
    expect(result.current.getQty('wyze-cam-v4', result.current.getActiveVariant('wyze-cam-v4'))).toBe(2);

    act(() => result.current.setActiveVariant('wyze-cam-v4', 'black'));
    // switching the active chip must not carry over white's count
    expect(result.current.getQty('wyze-cam-v4', result.current.getActiveVariant('wyze-cam-v4'))).toBe(0);

    // and white's count must still be there when we switch back
    act(() => result.current.setActiveVariant('wyze-cam-v4', 'white'));
    expect(result.current.getQty('wyze-cam-v4', result.current.getActiveVariant('wyze-cam-v4'))).toBe(2);
  });

  it('never lets quantity go negative', () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    act(() => result.current.setQty('wyze-duo-cam-doorbell', undefined, -3));
    expect(result.current.getQty('wyze-duo-cam-doorbell')).toBe(0);
  });
});

describe('review lines', () => {
  it('lists every variant with qty > 0 as its own line, even after switching the active chip', () => {
    const { result } = renderHook(() => useStore(), { wrapper });

    act(() => result.current.setQty('wyze-cam-v4', 'white', 2));
    act(() => result.current.setActiveVariant('wyze-cam-v4', 'black'));
    act(() => result.current.setQty('wyze-cam-v4', 'black', 3));

    const v4Lines = result.current.reviewLines.filter((l) => l.product.id === 'wyze-cam-v4');
    expect(v4Lines).toHaveLength(2);
    expect(v4Lines.find((l) => l.variantId === 'white')?.qty).toBe(2);
    expect(v4Lines.find((l) => l.variantId === 'black')?.qty).toBe(3);
  });

  it('drops a line once its quantity returns to 0', () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    act(() => result.current.setQty('wyze-duo-cam-doorbell', undefined, 1));
    expect(result.current.reviewLines.some((l) => l.product.id === 'wyze-duo-cam-doorbell')).toBe(true);

    act(() => result.current.setQty('wyze-duo-cam-doorbell', undefined, 0));
    expect(result.current.reviewLines.some((l) => l.product.id === 'wyze-duo-cam-doorbell')).toBe(false);
  });
});

describe('totals', () => {
  it('recalculates subtotal as quantities change', () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    const before = result.current.subtotal;

    act(() => result.current.setQty('wyze-duo-cam-doorbell', undefined, 1));
    expect(result.current.subtotal).toBeCloseTo(before + 69.98, 2);

    act(() => result.current.setQty('wyze-duo-cam-doorbell', undefined, 0));
    expect(result.current.subtotal).toBeCloseTo(before, 2);
  });

  it('savings is the gap between compare-at and active pricing for selected items', () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    expect(result.current.savings).toBeGreaterThan(0);
    expect(result.current.savings).toBeCloseTo(result.current.compareSubtotal - result.current.subtotal, 2);
  });
});

describe('selectedCountForStep', () => {
  it('counts distinct products with qty > 0, not total units', () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    // seed has 2 camera products selected (v4 + pan v3)
    expect(result.current.selectedCountForStep('cameras')).toBe(2);
  });

  it('counts a variant product once even if two of its variants are selected', () => {
    const { result } = renderHook(() => useStore(), { wrapper });
    act(() => result.current.setQty('wyze-cam-v4', 'white', 1));
    act(() => result.current.setQty('wyze-cam-v4', 'black', 1));
    // still 2 distinct camera products selected: v4 (regardless of variant count) + pan v3
    expect(result.current.selectedCountForStep('cameras')).toBe(2);
  });
});
