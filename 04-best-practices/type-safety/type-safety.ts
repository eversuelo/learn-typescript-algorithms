// ✅ Best Practice: `unknown` over `any` — parse, don't assume.
// 1. Data from the outside world (JSON, env vars, user input) is `unknown`.
// 2. A type guard *proves* the shape before the rest of the app touches it.
// 3. Branded types make UserId and OrderId incompatible even though both
//    are strings at runtime — mixing them is now a COMPILE error.

// --- Branded (nominal) types -------------------------------------------
declare const brand: unique symbol;
export type Brand<T, B extends string> = T & { readonly [brand]: B };

export type UserId = Brand<string, 'UserId'>;
export type OrderId = Brand<string, 'OrderId'>;

// The only doors into a branded type — keep validation here.
export const toUserId = (raw: string): UserId => raw as UserId;
export const toOrderId = (raw: string): OrderId => raw as OrderId;

// --- Parse, don't assume ------------------------------------------------
export interface User {
  readonly id: UserId;
  readonly name: string;
  readonly email: string;
}

// Hand-rolled type guard: narrows `unknown` to the validated shape.
export function isUserDto(
  value: unknown,
): value is { id: string; name: string; email: string } {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record['id'] === 'string' &&
    typeof record['name'] === 'string' &&
    typeof record['email'] === 'string'
  );
}

export function parseUser(json: string): User {
  const data: unknown = JSON.parse(json); // treat the boundary as unknown
  if (!isUserDto(data)) {
    throw new Error(`Invalid user payload: ${json}`);
  }
  // Inside this function we EARNED the type — now brand the id.
  return { id: toUserId(data.id), name: data.name, email: data.email };
}

// --- Branded IDs in action ----------------------------------------------
function getOrderTotal(orderId: OrderId): number {
  console.log(`Looking up order "${orderId}" in the orders table...`);
  return 99.5;
}

// --- Runnable usage ------------------------------------------------------
const rawApiResponse = `{
  "id": "usr_42",
  "name": "Ada Lovelace",
  "email": "ada@example.com"
}`;

const user = parseUser(rawApiResponse);
console.log('Parsed user:', user.name, `<${user.email}>`);

// user.adress;            // ❌ compile error: Property 'adress' does not exist
const orderId = toOrderId('ord_777');
console.log('Total:', getOrderTotal(orderId)); // ✅ 99.5

// getOrderTotal(user.id); // ❌ compile error: UserId is not assignable to OrderId

try {
  parseUser('{"id": 42, "name": "broken"}'); // wrong types → rejected at the boundary
} catch (error) {
  console.log('Rejected bad payload:', (error as Error).message);
}
