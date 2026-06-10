// ✅ Factory — one place that knows HOW to build each variant.
// Callers ask for "a notifier for this channel" and get a ready object;
// construction details (templates, prefixes, future API keys) live here only.
// Idiomatic TS: a union type + a lookup map gives exhaustiveness for free —
// no abstract creator classes needed.

export type Channel = 'email' | 'sms' | 'push';

export interface Notifier {
  readonly channel: Channel;
  send(to: string, message: string): string;
}

// --- Concrete variants (could each live in their own file) ----------------
class EmailNotifier implements Notifier {
  readonly channel = 'email' as const;
  send(to: string, message: string): string {
    return `[email] to=${to} subject="Update" body="${message}"`;
  }
}

class SmsNotifier implements Notifier {
  readonly channel = 'sms' as const;
  send(to: string, message: string): string {
    return `[sms] to=${to} text="${message.slice(0, 160)}"`; // SMS limit lives HERE
  }
}

class PushNotifier implements Notifier {
  readonly channel = 'push' as const;
  send(to: string, message: string): string {
    return `[push] device=${to} payload={"alert":"${message}"}`;
  }
}

// --- The factory -----------------------------------------------------------
// `satisfies` makes the compiler verify the map covers EVERY channel:
// add 'whatsapp' to the union and this line errors until you handle it.
const notifierConstructors = {
  email: () => new EmailNotifier(),
  sms: () => new SmsNotifier(),
  push: () => new PushNotifier(),
} satisfies Record<Channel, () => Notifier>;

export function createNotifier(channel: Channel): Notifier {
  return notifierConstructors[channel]();
}

// --- Runnable usage --------------------------------------------------------
// Caller code depends only on `Notifier` — it never names a concrete class.
const userPreference: Channel = 'sms';
const notifier = createNotifier(userPreference);
console.log(notifier.send('+34-600-111-222', 'Your order ORD-77 has shipped!'));

for (const channel of ['email', 'push'] as const) {
  console.log(createNotifier(channel).send('ada@example.com', 'Welcome aboard'));
}
