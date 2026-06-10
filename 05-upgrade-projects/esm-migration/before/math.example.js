// ❌ BEFORE: CommonJS module — exports via mutation of `module.exports`.
// (Named *.example.js so it is excluded from this repo's typecheck on purpose.)

"use strict";

function add(a, b) {
  return a + b;
}

function average(numbers) {
  if (numbers.length === 0) {
    return 0;
  }
  var sum = numbers.reduce(function (acc, n) {
    return add(acc, n);
  }, 0);
  return sum / numbers.length;
}

// CommonJS export: assign to the magic mutable object.
module.exports = {
  add: add,
  average: average,
};
