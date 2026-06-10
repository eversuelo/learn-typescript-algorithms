// ✅ AFTER: ES module consumer.
// - static `import` with an EXPLICIT extension (nodenext requires it;
//   this repo uses allowImportingTsExtensions, so we import the .ts directly)
// - named imports are statically analyzable (tree-shaking, rename refactors)
// - top-level await works — no main() wrapper needed

import { add, average } from "./math.ts";

const prices = [10, 20, 30, 40];

console.log("Sum of first two:", add(prices[0], prices[1]));
console.log("Average:", average(prices));

// Top-level await: only possible in ESM. In CommonJS this line is a
// SyntaxError outside an async function.
const taxRate = await Promise.resolve(0.21);
console.log("Average with tax:", average(prices) * (1 + taxRate));

export {};
