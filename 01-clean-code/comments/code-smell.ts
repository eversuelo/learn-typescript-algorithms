// ❌ Code Smell: noisy, redundant, and dead comments.
// Every comment below either restates the code, lies about it,
// or preserves code that version control already remembers.

// This class represents an invoice ← restates the class name
class Invoice {
  // the id of the invoice ← thanks, very helpful
  id: number;
  // the total of the invoice
  total: number;
  // the customer of the invoice
  customer: string;

  // constructor
  constructor(id: number, total: number, customer: string) {
    this.id = id; // set the id
    this.total = total; // set the total
    this.customer = customer; // set the customer
  }

  // adds tax to the total
  addTax(): void {
    // multiply total by 1.16 ← the comment is stale: the code says 1.21
    this.total = this.total * 1.21;
  }

  // ============================================
  // CHANGELOG (none of this belongs in a comment)
  // 2019-03-01  jdoe   created file
  // 2020-07-15  asmith fixed tax bug
  // 2023-01-20  jdoe   changed tax rate
  // ============================================

  // Old implementation — "keeping it just in case" (it has been 5 years)
  // addTax(): void {
  //   const t = this.total;
  //   const tax = t * 0.16;
  //   this.total = t + tax;
  // }

  // returns the description
  getDescription(): string {
    // build the string and return it
    return `Invoice #${this.id} for ${this.customer}: ${this.total.toFixed(2)}`;
  }
}

// Example usage
// create an invoice ← we can see that
const invoice = new Invoice(1, 100, 'Ada Lovelace');
// add the tax
invoice.addTax();
// print it
console.log(invoice.getDescription());

export {};
