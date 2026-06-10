// ✅ The Strictness Ratchet — one annotated example per flag.
// Every function below compiles under FULL strict mode. The comments show
// the looser code each flag would have rejected, and the bug class it kills.

// ───────────────────────────────────────────────────────────────────────────
// 1. noImplicitAny — kills "the compiler silently gave up on this value"
// ───────────────────────────────────────────────────────────────────────────
// Looser code (compiles with noImplicitAny: false):
//
//   function applyDiscount(price, percent) {        // both params: implicit any
//     return price - price * (percent / 100);
//   }
//   applyDiscount("100", "10");                     // accepted! NaN at runtime
//
// With noImplicitAny ON, the unannotated params are errors:
//   TS7006: Parameter 'price' implicitly has an 'any' type.
function applyDiscount(price: number, percent: number): number {
  return price - price * (percent / 100);
}

// ───────────────────────────────────────────────────────────────────────────
// 2. strictNullChecks — kills "cannot read properties of undefined"
// ───────────────────────────────────────────────────────────────────────────
// Looser code (compiles with strictNullChecks: false):
//
//   const found = users.find((u) => u === name);    // type: string (a lie!)
//   return found.toUpperCase();                     // 💥 TypeError when absent
//
// With strictNullChecks ON, `find` returns `string | undefined` and using it
// unchecked is an error:
//   TS18048: 'found' is possibly 'undefined'.
function shoutUserName(users: string[], name: string): string {
  const found = users.find((u) => u === name);
  if (found === undefined) {
    return "(no such user)";
  }
  return found.toUpperCase(); // narrowed to `string` — safe
}

// ───────────────────────────────────────────────────────────────────────────
// 3. strictFunctionTypes — kills unsound callback substitution
// ───────────────────────────────────────────────────────────────────────────
// Looser code (compiles with strictFunctionTypes: false):
//
//   type AnimalHandler = (animal: { name: string }) => void;
//   const dogHandler = (dog: { name: string; bark(): void }) => dog.bark();
//   const handle: AnimalHandler = dogHandler;       // accepted bivariantly!
//   handle({ name: "Cat" });                        // 💥 dog.bark is not a function
//
// With strictFunctionTypes ON, parameters are checked contravariantly:
//   TS2322: Type '(dog: { name: string; bark(): void }) => void' is not
//           assignable to type 'AnimalHandler'.
type AnimalHandler = (animal: { name: string }) => void;

// A handler may demand LESS than the signature offers — never more:
const greetAnimal: AnimalHandler = (animal) => {
  console.log(`Hello, ${animal.name}`);
};

// ───────────────────────────────────────────────────────────────────────────
// 4. noUncheckedIndexedAccess — kills "the index I trusted wasn't there"
//    (not part of `strict`! It's the final click of the ratchet.)
// ───────────────────────────────────────────────────────────────────────────
// Looser code (compiles even under plain `strict: true`):
//
//   const limits: Record<string, number> = { free: 10, pro: 100 };
//   const limit = limits[plan];                     // typed `number` — a lie
//   return limit * 2;                               // 💥 NaN for plan "trial"
//
// With noUncheckedIndexedAccess ON, `limits[plan]` is `number | undefined`:
//   TS18048: 'limit' is possibly 'undefined'.
function doubledLimit(plan: string): number {
  const limits: Record<string, number> = { free: 10, pro: 100 };
  const limit = limits[plan]; // written as if the flag were on:
  if (limit === undefined) {
    return 0; // explicit decision for unknown plans, not silent NaN
  }
  return limit * 2;
}

// --- usage ----------------------------------------------------------------

console.log("1. noImplicitAny           ->", applyDiscount(100, 10)); // 90
console.log("2. strictNullChecks        ->", shoutUserName(["ada", "linus"], "ada")); // ADA
console.log("   strictNullChecks (miss) ->", shoutUserName(["ada", "linus"], "grace")); // (no such user)
greetAnimal({ name: "Cat" }); // 3. strictFunctionTypes -> Hello, Cat (no bark() called!)
console.log("4. noUncheckedIndexedAccess->", doubledLimit("pro")); // 200
console.log("   noUncheckedIndexedAccess (miss) ->", doubledLimit("trial")); // 0

export {};
