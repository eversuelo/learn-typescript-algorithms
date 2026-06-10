// Hand-written declaration file for a fake untyped npm package 'legacy-lib'.
//
// A .d.ts file contains ONLY type information — no runtime code is ever
// generated from it. `declare module '...'` creates an "ambient module":
// it tells the compiler "when someone imports 'legacy-lib', these are the
// types", even though the package itself ships zero type information.
//
// (Ambient module declarations must use a package-style name — relative
// names like './legacy-lib.js' are not allowed here.)

declare module 'legacy-lib' {
  export interface LegacyOptions {
    baseUrl: string;
    timeoutMs?: number;
  }

  export interface LegacyUser {
    id: number;
    name: string;
    email: string;
  }

  export function fetchUser(id: number, options?: LegacyOptions): LegacyUser;
  export function saveUser(user: LegacyUser, options?: LegacyOptions): boolean;
}
