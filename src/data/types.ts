export type Category = 'cameras' | 'plan' | 'sensors' | 'accessories';

export interface Variant {
  id: string;
  label: string;
  swatch: string; // image path for chip thumbnail
}

export interface Product {
  id: string;
  category: Category;
  title: string;
  description?: string;
  image: string;
  badge?: string;       // "Save 22%"
  promoBar?: string;    // static countdown text e.g. "24 : 25"
  learnMoreUrl?: string;
  compareAtPrice?: number; // omit -> no strike-through price
  price: number;
  priceUnit?: string;      // "/mo" for plan items
  variants?: Variant[];    // omit -> no color chip row
  locked?: boolean;        // true -> stepper disabled, qty fixed (e.g. required hub)
  seedQty?: number;        // initial quantity on load
}

export interface Step {
  id: string;
  title: string;
  icon: string; // lucide icon name
  categories: Category[]; // which product categories render under this step
}
