# 📖 Terminology

A concise glossary of design terms used throughout this repo. The SOLID principles constantly refer to these concepts, so keep this page handy.

---

## 🔗 Coupling

**Coupling** measures how much one module depends on the internal details of another. Tightly coupled code breaks in many places when one piece changes; loosely coupled code can evolve independently. SOLID (especially DIP and OCP) is largely about reducing coupling by depending on abstractions instead of concrete implementations.

> Example: `class UserService { private db = new MySQLDatabase(); }` is tightly coupled — `constructor(private db: Database)` is loosely coupled.

---

## 🧲 Cohesion

**Cohesion** measures how strongly the responsibilities inside a single module belong together. High cohesion means everything in a class serves one focused purpose; low cohesion means the class is a grab-bag of unrelated features. SRP is essentially the pursuit of high cohesion: one class, one reason to change.

> Example: `UserValidator` (only validates) is highly cohesive — a `UserManager` that validates, saves, emails, and logs is not.

---

## 🎭 Abstraction

An **abstraction** exposes *what* something does while hiding *how* it does it. In TypeScript this is usually an `interface` or `abstract class` that defines a contract, letting callers work with any implementation that honors it. Abstractions are the backbone of OCP and DIP: code that depends on a contract never needs to change when the implementation does.

> Example: `interface Database { save(data: object): void; }` — callers don't care if it's MySQL, Postgres, or an in-memory array.

---

## 🦎 Polymorphism

**Polymorphism** lets different types be used through the same interface, each providing its own behavior. Instead of `if/else` chains switching on a type, you call one method and the concrete object decides what happens. It is the mechanism that makes OCP and LSP work in practice.

> Example: `strategy.getDiscount()` returns 5, 15, or 30 depending on whether `strategy` is a `RegularDiscount`, `PremiumDiscount`, or `VipDiscount`.

---

## 💥 Side Effects

A **side effect** is any observable change a function makes to state outside its own scope — anything beyond computing and returning a value from its inputs. Side effects are not always avoidable (programs must eventually print, save, or send something), but functions full of hidden side effects are harder to test, reason about, and run concurrently. SRP pushes side effects to the edges of the system (repositories, loggers, clients) so core logic stays pure.

Common side effects:

| Side effect | Example |
|-------------|---------|
| Modifying a global or outer variable | `let count = 0; function inc() { count++; }` |
| Mutating an argument | `function addItem(cart: Item[]) { cart.push(item); }` |
| Printing to the console | `console.log('User persisted:', data)` |
| Writing to a file or database | `fs.writeFileSync(...)`, `db.save(user)` |
| Sending a network request | `fetch('https://api.example.com/users')` |
| Reading global state inside local scope | a function whose result depends on `process.env` |
| Concurrency / parallelism hazards | two async tasks mutating the same shared array |

> Example: `const isValid = (email: string) => regex.test(email)` has **no** side effects — `saveUser()` does.

---

## 🛡️ Invariant

An **invariant** is a condition that must always hold true for an object or system, no matter which operations are performed on it. Subclasses must preserve the invariants of their base type — this is the heart of LSP: if `Bird` promises "calling `move()` never throws," a `Penguin` subtype must keep that promise. Breaking an invariant breaks every caller that relied on it.

> Example: a `BankAccount` whose `balance >= 0` is an invariant — a subclass allowing negative balances violates it.

---

## 📦 Encapsulation

**Encapsulation** bundles data together with the methods that operate on it, and hides internal state behind a controlled public interface. Callers interact through methods, never by poking at internals, so the implementation can change without breaking anyone. It protects invariants and reduces coupling.

> Example: `class UserRepository { private storage: User[] = []; save(u: User) { ... } }` — outsiders call `save()`, they never touch `storage` directly.
