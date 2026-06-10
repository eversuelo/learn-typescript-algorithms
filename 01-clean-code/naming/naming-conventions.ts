(() => {

    /*
      Exercise: Naming Conventions
      
      Goal:
      This exercise contrasts bad naming conventions (cryptic abbreviations, redundant prefixes, 
      or language-specific names) with clean, self-descriptive naming conventions.
      
      Instructions:
      1. Analyze the class and interface examples to see how removing redundant patterns improves clarity.
      2. Complete the tasks under "Todo: Task" by refactoring the poorly-named variables to use 
         meaningful, self-explanatory English names based on their descriptions.
    */

    // --- Example 1: Files ---

    // Bad
    const fs = [
        { id: 1, f: false },
        { id: 2, f: false },
        { id: 3, f: true },
        { id: 4, f: false },
        { id: 5, f: false },
        { id: 7, f: true },
    ];
    // Cryptic and misspelled Spanish name ('arhivos')
    const arhivos = fs.map(f => f.f);

    // Better
    const filesToEvaluate = [
        { id: 1, toDelete: false },
        { id: 2, toDelete: false },
        { id: 3, toDelete: true },
        { id: 4, toDelete: false },
        { id: 5, toDelete: false },
        { id: 7, toDelete: true },
    ];
    const filesToDelete = filesToEvaluate.map(file => file.toDelete);


    // --- Example 2: Classes & Interfaces ---

    // Bad
    class AbstractUser { };
    class UserMixin { };
    class UserImplementation { };
    interface IUser { };

    // Better
    class User { };
    interface User { };


    // --- Task: Variables ---

    // Bad
    const ddmmyyyy = new Date(); // Today
    const d: number = 23;        // Elapsed time in days
    const dir = 33;              // Number of files in directory
    const nombre = 'Fernando';   // First name (Spanish)
    const apellido = 'Herrera';  // Last name (Spanish)
    const dsm = 12;              // Days since modification
    const max = 6;               // Max classes per student

    // Better
    const today = new Date();
    const elapsedDays: number = 23;
    const numberOfFilesInDirectory = 33;
    const firstName = 'Fernando';
    const lastName = 'Herrera';
    const daysSinceModification = 12;
    const maxClassesPerStudent = 6;


    // Demo: the good names read like a sentence — no decoding required
    console.log('Files to delete:', filesToDelete);
    console.log(`Today is ${today.toDateString()} — ${elapsedDays} elapsed days, ${daysSinceModification} since last modification.`);
    console.log(`${firstName} ${lastName} manages ${numberOfFilesInDirectory} files and allows ${maxClassesPerStudent} classes per student.`);

})();

export {};
