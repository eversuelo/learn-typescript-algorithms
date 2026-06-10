// Hand-written declaration file for the legacy JS module — the third
// interop tool (after allowJs and // @ts-check + JSDoc).
//
// Writing a .d.ts gives TypeScript consumers full types for a JS module
// you DON'T want to touch at all (not even to add JSDoc) — e.g. a frozen
// vendor file or a module owned by another team.
//
// In a real project you would name this file after the JS file
// (legacy-untyped.js + legacy-untyped.d.ts side by side) and TypeScript
// would pick it up automatically when you `import './legacy-untyped.js'`.
// Here the JS file is `legacy-untyped.example.js` and is excluded from
// the typecheck on purpose, so we declare a package-style ambient module
// instead (ambient declarations can't use relative names).

declare module 'legacy-untyped' {
  export interface CartItem {
    weight: number;
    /** Comes from a form — historically string OR number. Convert before math! */
    qty: number | string;
  }

  export interface Cart {
    items: CartItem[];
    shippingMethod: 'standard' | 'express';
    discountRate?: number;
  }

  export interface Destination {
    zone: 'domestic' | 'international';
  }

  /** Returns the cost in EUR. NOTE: the legacy code returns 'FREE' when 0! */
  export function calculateShipping(cart: Cart, destination: Destination): number | 'FREE';

  export function formatLabel(order: {
    address: { line1: string; line2?: string };
  }): string;
}
