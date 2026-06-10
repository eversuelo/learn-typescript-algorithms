// ✅ Best Practice (part 1): the core type operators.
// ONE source-of-truth type — everything else is DERIVED from it, so
// nothing can drift. Change `User` and every derived type updates itself.

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  lastLoginAt: Date | null;
}

// --- keyof: the union of property names, always complete -------------------
type UserField = keyof User; // 'id' | 'name' | 'email' | 'role' | 'lastLoginAt'

// --- typeof: derive a type FROM a runtime value (single source of truth) ---
const apiConfig = {
  baseUrl: 'https://api.example.com',
  timeoutMs: 5000,
  retries: 3,
} as const;

type ApiConfig = typeof apiConfig; // can never disagree with the value

// --- Indexed access T[K]: look up the type of one property -----------------
type UserId = User['id']; // number
type UserRole = User['role']; // 'admin' | 'editor' | 'viewer' — no duplication

// --- Mapped type: transform every property in one pass ---------------------
type Editable<T> = {
  -readonly [K in keyof T]: T[K]; // strip readonly from every key
};

// --- Mapped type with key remapping (`as`): derive getter names ------------
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};
type UserGetters = Getters<User>; // { getId: () => number; getName: () => string; ... }

// --- Conditional type + infer: unwrap a Promise -----------------------------
type Awaitedish<T> = T extends Promise<infer Inner> ? Inner : T;
type A = Awaitedish<Promise<User>>; // User
type B = Awaitedish<number>; // number

// --- Template literal types: derive event names from the field union -------
type UserEvent = `user:${'created' | 'updated' | 'deleted'}`;

function emit(event: UserEvent, payload: User): void {
  console.log(`[${event}]`, payload.name);
}

// A typed getter built on keyof + indexed access — typos are compile errors.
function getField<K extends UserField>(user: User, field: K): User[K] {
  return user[field];
}

// --- Usage -----------------------------------------------------------------

const ada: User = {
  id: 1,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'admin',
  lastLoginAt: null,
};

const field: UserField = 'lastLoginAt'; // ✅ derived union is always complete
console.log('field:', field);

const role: UserRole = getField(ada, 'role'); // exact type, no assertion
console.log('role:', role);
// getField(ada, 'nmae'); // ❌ compile error: typo caught at build time

const getters: UserGetters = {
  getId: () => ada.id,
  getName: () => ada.name,
  getEmail: () => ada.email,
  getRole: () => ada.role,
  getLastLoginAt: () => ada.lastLoginAt,
};
console.log('via getter:', getters.getName());

const config: ApiConfig = apiConfig; // derived via typeof — drift impossible
console.log(`config: ${config.baseUrl} (retries: ${config.retries})`);

emit('user:created', ada);
// emit('user:destroyed', ada); // ❌ compile error: not a valid UserEvent

export type { User, UserField };
