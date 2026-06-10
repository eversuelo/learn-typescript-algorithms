// ❌ BEFORE: legacy untyped JavaScript cart module.
// This file is intentionally named *.example.js — it is excluded from
// typechecking (see root tsconfig.json `exclude`) so it can stay broken
// as a teaching artifact. Real legacy files would be plain .js.

function addItem(cart, name, price) {
  cart.push({ name: name, price: price });
  return cart;
}

function cartTotal(cart) {
  var total = 0;
  for (var i = 0; i < cart.length; i++) {
    total = total + cart[i].price; // 🐛 HIDDEN BUG lives here (see below)
  }
  return total;
}

function formatTotal(total) {
  return "Total: $" + total;
}

// --- usage ---------------------------------------------------------------

var cart = [];

// This price came from an HTML form input. Form values are ALWAYS strings,
// but nothing in untyped JS tells us that. It looks like a number. It isn't.
var priceFromForm = "49.99";

addItem(cart, "Keyboard", priceFromForm);
addItem(cart, "Mouse", 19.99);

// Expected: "Total: $69.98"
// Actual:   "Total: $049.9919.99"   <- string concatenation, not addition!
// 0 + "49.99"        -> "049.99"      (number + string coerces to string)
// "049.99" + 19.99   -> "049.9919.99"
console.log(formatTotal(cartTotal(cart)));
