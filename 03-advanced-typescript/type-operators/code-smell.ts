// ❌ Code Smell: hand-maintained duplicate types that drift apart.
// Every one of these types was copy-pasted from `User` at some point.
// They all compile — and they are all silently out of sync.

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  lastLoginAt: Date | null; // <- added last sprint...
}

// Copy #1: the "update" shape, hand-written with everything optional.
// Someone forgot to add `lastLoginAt` when User grew. It drifted.
interface UserUpdate {
  id?: number; // <- and `id` should never be updatable, but nobody noticed
  name?: string;
  email?: string;
  role?: 'admin' | 'editor' | 'viewer'; // <- union duplicated, will drift too
}

// Copy #2: a hand-typed union of the keys. Also missing `lastLoginAt`.
type UserField = 'id' | 'name' | 'email' | 'role';

// Copy #3: the public "preview" shape, copy-pasted field by field.
interface UserPreview {
  id: number;
  name: string;
}

// Copy #4: the API result is `any` because "the shape kept changing".
function fetchUser(id: number): any {
  return {
    id,
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'admin',
    lastLoginAt: null,
  };
}

// The config object and its hand-written twin — already inconsistent
// (`retries` is a string in the type, a number in the value).
const apiConfig = {
  baseUrl: 'https://api.example.com',
  timeoutMs: 5000,
  retries: 3,
};

interface ApiConfig {
  baseUrl: string;
  timeoutMs: number;
  retries: string; // <- drifted: the real value is a number
}

function describeConfig(config: ApiConfig): string {
  return `${config.baseUrl} (timeout ${config.timeoutMs}ms, retries: ${config.retries})`;
}

// --- Usage -----------------------------------------------------------------

const user = fetchUser(1); // user: any — the compiler checks nothing below
console.log(user.nmae); // typo! undefined at runtime, no compile error

const update: UserUpdate = { id: 999, name: 'A. Lovelace' }; // id is "updatable"?!
console.log('update:', update);

const field: UserField = 'role'; // 'lastLoginAt' is not assignable — it drifted
console.log('field:', field);

const preview: UserPreview = { id: 1, name: 'Ada Lovelace' };
console.log('preview:', preview);

// Forced to lie with an assertion to bridge the drifted twin type:
console.log(describeConfig(apiConfig as unknown as ApiConfig));

export {};
