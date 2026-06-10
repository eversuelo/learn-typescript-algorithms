// ✅ Best Practice (part 2): built-in utility types.
// These are the standard library of type operators — Partial, Pick, Omit,
// Record, ReturnType — all deriving from the same source-of-truth `User`.

import type { User } from './type-operators.ts';

// --- Partial<T>: everything optional — perfect for PATCH updates -----------
// And combined with Omit, `id` is not even mentionable. No drift, by design.
type UserUpdate = Partial<Omit<User, 'id'>>;

// --- Pick<T, K>: the public "preview" shape, derived not copied -------------
type UserPreview = Pick<User, 'id' | 'name'>;

// --- Omit<T, K>: what the client sends when creating (server assigns id) ---
type NewUser = Omit<User, 'id' | 'lastLoginAt'>;

// --- Record<K, V>: an exhaustive map — add a role to User and this errors --
const roleLabels: Record<User['role'], string> = {
  admin: 'Administrator',
  editor: 'Editor',
  viewer: 'Read-only user',
};

// --- ReturnType<typeof fn>: derive the type from the function itself -------
function buildAuditEntry(user: User, action: string) {
  return {
    userId: user.id,
    action,
    at: new Date().toISOString(),
  };
}
type AuditEntry = ReturnType<typeof buildAuditEntry>;

// --- Putting it together ----------------------------------------------------

function createUser(input: NewUser): User {
  return { id: Math.floor(Math.random() * 1000), lastLoginAt: null, ...input };
}

function updateUser(user: User, patch: UserUpdate): User {
  return { ...user, ...patch };
}

function toPreview(user: User): UserPreview {
  return { id: user.id, name: user.name };
}

// --- Usage -----------------------------------------------------------------

const ada = createUser({
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'admin',
});
console.log('created:', toPreview(ada));

const renamed = updateUser(ada, { name: 'A. Lovelace' });
// updateUser(ada, { id: 999 }); // ❌ compile error: `id` is not patchable
console.log('renamed:', renamed.name);

console.log('role label:', roleLabels[renamed.role]);

const entry: AuditEntry = buildAuditEntry(renamed, 'rename');
console.log('audit:', entry);

export {};
