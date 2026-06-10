// ✅ AFTER: ES module — static, named exports declared at the top level.
// Under `module: nodenext` + `"type": "module"` this is a true ESM file.

export function add(a: number, b: number): number {
  return a + b;
}

export function average(numbers: readonly number[]): number {
  if (numbers.length === 0) {
    return 0;
  }
  const sum = numbers.reduce((acc, n) => add(acc, n), 0);
  return sum / numbers.length;
}
