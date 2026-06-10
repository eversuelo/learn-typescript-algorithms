// ❌ Code Smell: names that hide intent.
// Hungarian notation, cryptic abbreviations, unsearchable magic numbers,
// and an inconsistent vocabulary (get / fetch / retrieve for the same idea).

// Hungarian notation: the prefix repeats what the type system already knows
interface ODt {
  iId: number; // "i" for integer — TypeScript already enforces this
  strCstNm: string; // "string customer name"… you had to decode that, right?
  arrItms: Array<{ strNm: string; dblPrc: number; iQty: number }>;
  bPd: boolean; // paid? pending? processed? impossible to tell
}

// Abbreviated to the point of being unsearchable: try grepping for "t" or "d"
function calcT(o: ODt): number {
  let t = 0;
  for (const i of o.arrItms) {
    t += i.dblPrc * i.iQty;
  }
  if (t > 100) {
    t = t * 0.95; // magic number — what is 0.95? where else is it used?
  }
  return t;
}

// Inconsistent vocabulary: three verbs for the exact same concept.
// Readers now wonder whether fetch/get/retrieve behave differently.
function getOrd(id: number): ODt {
  return { iId: id, strCstNm: 'Ada Lovelace', arrItms: [], bPd: false };
}

function fetchOrdr(id: number): ODt {
  return getOrd(id);
}

function retrieveO(id: number): ODt {
  return getOrd(id);
}

// Example usage
const o1: ODt = {
  iId: 1,
  strCstNm: 'Grace Hopper',
  arrItms: [
    { strNm: 'Keyboard', dblPrc: 80, iQty: 1 },
    { strNm: 'Mouse', dblPrc: 30, iQty: 2 },
  ],
  bPd: false,
};

console.log('t =', calcT(o1)); // "t" tells the reader nothing
console.log('o =', retrieveO(2).iId, fetchOrdr(2).iId);

export {};
