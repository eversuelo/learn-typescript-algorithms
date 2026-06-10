// ❌ BEFORE: CommonJS consumer — synchronous `require`, no file extension,
// and no top-level await (CJS cannot await outside a function).
// (Named *.example.js so it is excluded from this repo's typecheck on purpose.)

"use strict";

// Extension-less specifier: Node guesses ./math.js via legacy resolution.
var math = require("./math.example");

var prices = [10, 20, 30, 40];

console.log("Sum of first two:", math.add(prices[0], prices[1]));
console.log("Average:", math.average(prices));

// Need async data at startup? CJS forces a wrapper:
function main() {
  return Promise.resolve(0.21).then(function (taxRate) {
    console.log("Average with tax:", math.average(prices) * (1 + taxRate));
  });
}

main();
