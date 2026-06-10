// ✅ Best Practice: declare types ONCE — in a .d.ts for untyped libraries,
// via interface merging for extensible app types, and via module
// augmentation when a library's declarations are missing something.
//
// NOTE: the 'legacy-lib' parts of this file are TYPECHECK-ONLY — the
// package doesn't exist on disk, only its ambient declaration in
// ./legacy-lib.d.ts. We use `import type`, which is fully erased at
// runtime (verbatimModuleSyntax makes that explicit), so this file still
// RUNS — Node never tries to load 'legacy-lib'.

import type { LegacyOptions, LegacyUser } from 'legacy-lib';

// --- 1. Declaration merging: two declarations, ONE interface ----------------
// Useful for extensible types: plugins/feature modules each contribute
// fields to a shared interface instead of forking it.
interface AppConfig {
  appName: string;
}

interface AppConfig {
  version: string; // merged into the same AppConfig
}

const config: AppConfig = {
  appName: 'declarations-demo',
  version: '1.0.0', // both fields required — the compiler sees ONE interface
};

// --- 2. Module augmentation: patch a library's types from the outside -------
// legacy-lib.d.ts forgot `retries`. Instead of forking the whole file (a
// copy that drifts), we augment the module: this merges INTO the original
// LegacyOptions everywhere it is used.
declare module 'legacy-lib' {
  interface LegacyOptions {
    retries?: number;
  }
}

const options: LegacyOptions = {
  baseUrl: 'https://legacy.example.com',
  timeoutMs: 5000,
  retries: 3, // ✅ accepted thanks to the augmentation above
};

// --- 3. Consuming the declared types ----------------------------------------
// Thanks to legacy-lib.d.ts there is exactly ONE definition of LegacyUser.
// Compare with code-smell.ts, where every call site asserted its own
// (drifting) idea of the shape.
function formatUser(user: LegacyUser): string {
  return `${user.name} <${user.email}>`;
}

// A local stand-in with the SAME declared type, so the demo can run.
// In a real project you would call the actual library:
//   import { fetchUser } from 'legacy-lib';
const sampleUser: LegacyUser = {
  id: 1,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
};

// --- Usage -----------------------------------------------------------------

console.log('config:', config);
console.log('options:', options);
console.log('user:', formatUser(sampleUser));
// formatUser({ id: 1, fullName: 'Ada' }); // ❌ compile error: one source of truth

export {};
