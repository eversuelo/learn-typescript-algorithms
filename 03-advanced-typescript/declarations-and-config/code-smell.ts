// ❌ Code Smell: nobody wrote a declaration file, so every call site
// re-invents the types of the untyped library — with `any` and scattered
// inline assertions that all drift independently.

// The untyped library, as it arrives in your codebase: a big `any` blob.
// (Locally simulated — in real life this is `import legacyLib from 'legacy-lib'`
// with no types shipped.)
const legacyLib: any = {
  fetchUser(id: number) {
    return { id, name: 'Ada Lovelace', email: 'ada@example.com' };
  },
  saveUser(_user: unknown) {
    return true;
  },
};

// Call site #1: asserts its own private idea of the shape.
function showUser(id: number): void {
  const user = legacyLib.fetchUser(id) as { id: number; name: string };
  console.log(`User: ${user.name}`);
}

// Call site #2: a DIFFERENT private idea of the same shape (drifted: it
// thinks `email` exists but `name` is `fullName` — compiles fine, `any`
// flows through the assertion unchecked).
function emailUser(id: number): void {
  const user = legacyLib.fetchUser(id) as { fullName: string; email: string };
  console.log(`Mailing ${user.fullName} at ${user.email}`); // fullName: undefined!
}

// Call site #3: gave up on shapes entirely — raw `any` all the way down,
// including a typo'd method name that the compiler can't catch.
function archiveUser(id: number): void {
  const user = legacyLib.fetchUser(id);
  const ok = legacyLib.svaeUser?.(user) ?? false; // typo: svaeUser — no error
  console.log(`Archived: ${ok}`);
}

// Meanwhile, the app's own config interface is duplicated across files
// instead of being declared once and merged/augmented where needed.
interface AppConfigCopy {
  appName: string;
  version: string;
  // each copy of this interface in the codebase has a different field set...
}

// --- Usage -----------------------------------------------------------------

showUser(1); // works by luck
emailUser(1); // "Mailing undefined at ada@example.com"
archiveUser(1); // "Archived: false" — the typo silently no-ops

const config: AppConfigCopy = { appName: 'demo', version: '1.0.0' };
console.log('config:', config);

export {};
