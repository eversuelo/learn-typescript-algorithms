// ✅ A runnable codemod: var → let/const, built on ts-morph.
//
// Rule: every `var` becomes `const` if the binding is never reassigned,
// otherwise `let`. This is the same transform you'd run over a legacy
// codebase — here it runs against an IN-MEMORY file system so the demo
// is self-contained and can't touch your disk.

import {
  Node,
  Project,
  SyntaxKind,
  VariableDeclarationKind,
  type VariableDeclaration,
} from "ts-morph";

// --- 1. the legacy sample we are going to transform ------------------------

const LEGACY_SOURCE = `var taxRate = 0.21;
var prices = [10, 20, 30];
var total = 0;

for (var i = 0; i < prices.length; i++) {
  total += prices[i];
}

var grandTotal = total * (1 + taxRate);
var message = "Grand total: " + grandTotal.toFixed(2);
message = message.toUpperCase();
console.log(message);
`;

// --- 2. the codemod ---------------------------------------------------------

/** True if the variable is ever written to after its declaration. */
function isReassigned(declaration: VariableDeclaration): boolean {
  const nameNode = declaration.getNameNode();

  // Destructured `var {a} = ...`? Be conservative: keep it mutable (let).
  if (!Node.isIdentifier(nameNode)) {
    return true;
  }

  return nameNode.findReferencesAsNodes().some((reference) => {
    const parent = reference.getParent();

    // x = ..., x += ..., x -= ..., etc.
    if (
      Node.isBinaryExpression(parent) &&
      parent.getLeft() === reference &&
      parent.getOperatorToken().getKind() >= SyntaxKind.FirstAssignment &&
      parent.getOperatorToken().getKind() <= SyntaxKind.LastAssignment
    ) {
      return true;
    }

    // x++ / x-- / ++x / --x  (but NOT reads like -x or !x)
    if (Node.isPostfixUnaryExpression(parent) || Node.isPrefixUnaryExpression(parent)) {
      const operator = parent.getOperatorToken();
      return (
        operator === SyntaxKind.PlusPlusToken ||
        operator === SyntaxKind.MinusMinusToken
      );
    }

    return false;
  });
}

function varToConstOrLet(code: string): { output: string; constCount: number; letCount: number } {
  // In-memory FS: the Project never reads or writes your real disk.
  const project = new Project({ useInMemoryFileSystem: true });
  const sourceFile = project.createSourceFile("legacy.ts", code);

  let constCount = 0;
  let letCount = 0;

  // VariableDeclarationList covers BOTH plain statements (`var x = 1;`)
  // and for-loop initializers (`for (var i = 0; ...)`).
  for (const list of sourceFile.getDescendantsOfKind(SyntaxKind.VariableDeclarationList)) {
    if (list.getDeclarationKind() !== VariableDeclarationKind.Var) {
      continue;
    }

    const reassigned = list.getDeclarations().some(isReassigned);
    if (reassigned) {
      list.setDeclarationKind(VariableDeclarationKind.Let);
      letCount++;
    } else {
      list.setDeclarationKind(VariableDeclarationKind.Const);
      constCount++;
    }
  }

  return { output: sourceFile.getFullText(), constCount, letCount };
}

// --- 3. runnable usage: show the transform ----------------------------------

console.log("=== 🚩 BEFORE (legacy var soup) ===\n");
console.log(LEGACY_SOURCE);

const { output, constCount, letCount } = varToConstOrLet(LEGACY_SOURCE);

console.log("=== ✅ AFTER (var → let/const) ===\n");
console.log(output);

console.log("=== 📊 Summary ===");
console.log(`var → const : ${constCount} (never reassigned)`);
console.log(`var → let   : ${letCount} (reassigned somewhere)`);

export {};
