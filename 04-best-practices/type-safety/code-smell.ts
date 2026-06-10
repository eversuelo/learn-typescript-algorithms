// ❌ Code Smell: `any` everywhere + unchecked JSON.parse
// `any` switches the type checker OFF. Every value that touches it becomes
// unchecked, typos compile fine, and two different IDs (user vs order) are
// freely interchangeable because "they're both strings".

// Simulated API response (in real life: fetch().then(r => r.text()))
const rawApiResponse = `{
  "id": "usr_42",
  "name": "Ada Lovelace",
  "email": "ada@example.com"
}`;

// 🚩 Smell 1: JSON.parse returns `any` — we just *assume* the shape.
function parseUserSmell(json: string): any {
  return JSON.parse(json);
}

const user = parseUserSmell(rawApiResponse);

// 🚩 Smell 2: typos and wrong shapes compile without a single complaint.
console.log('City:', user.adress?.city); // "adress" typo → undefined at runtime
console.log('Shout:', user.nmae?.toUpperCase()); // another typo → undefined

// 🚩 Smell 3: structural ID mixing — UserId and OrderId are "just strings",
// so passing the wrong one compiles and silently fetches the wrong data.
function getOrderTotalSmell(orderId: string): number {
  console.log(`Looking up order "${orderId}" in the orders table...`);
  return orderId.startsWith('ord_') ? 99.5 : Number.NaN; // wrong table → NaN
}

const userId: string = user.id; // "usr_42"
const orderId: string = 'ord_777';

console.log('Total (correct id):', getOrderTotalSmell(orderId)); // 99.5
console.log('Total (oops, user id!):', getOrderTotalSmell(userId)); // NaN — compiled fine!

export {};
