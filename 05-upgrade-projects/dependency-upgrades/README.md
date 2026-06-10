# Dependency Upgrades

> Dependencies rot at the speed of the ecosystem, not at the speed of your roadmap. The cheapest upgrade is the one you do this week; the most expensive is the one you postpone for two years.

**No code in this subtopic: this lesson is process, not syntax.** There is nothing a `.ts` example could show you here — the artifacts are `package.json`, `package-lock.json`, your CI config, and your PR habits.

---

## 📖 What & Why

Every dependency is a contract you signed on someone else's schedule. Upgrades stop being scary when they're **small, frequent, isolated, and verifiable** — and they become terrifying exactly when they're big, rare, batched, and untested. This lesson covers the mechanics (semver, lockfiles, `npm` commands) and the discipline (one upgrade per PR, changelog reading, `@types` alignment) that keep you on the cheap side of that line.

### What `^` and `~` really promise

Given `"express": "^4.18.2"` in `package.json`:

| Range | Means | Allows | Blocks |
|---|---|---|---|
| `^4.18.2` | "any compatible version" | `4.18.3`, `4.19.0`, `4.99.9` | `5.0.0` |
| `~4.18.2` | "patches only" | `4.18.3`, `4.18.9` | `4.19.0` |
| `4.18.2` | exact pin | nothing else | everything else |

Two caveats that bite in practice:

- **Semver is a *promise*, not a guarantee.** `^` trusts the maintainer's judgment of what's "breaking". Minor releases break people regularly (and pre-1.0, `^0.x.y` only allows patch-level changes — `0.x` minors are treated as breaking).
- **Ranges describe what *could* be installed; the lockfile records what *is*.** Your `package.json` says `^4.18.2`; whether you actually run `4.18.2` or `4.21.0` is decided by `package-lock.json`.

---

## 🗺️ Migration Playbook

1. **See what's behind:**

   ```bash
   npm outdated
   # Package      Current  Wanted  Latest
   # zod           3.22.4  3.23.8   4.0.5
   #               ^ have  ^ in-range max  ^ newest published
   ```

   `Wanted` = highest version your declared range allows. `Latest` = the `latest` dist-tag — reaching it past `Wanted` means a major bump.

2. **Take the safe batch first** — in-range updates (`Current → Wanted`):

   ```bash
   npm update            # respects your ^/~ ranges, rewrites the lockfile
   npm run check         # typecheck + tests — verify even "safe" bumps
   ```

   These can ship together in one PR: they're inside ranges you already declared you trust.

3. **Take majors one at a time — the one-upgrade-per-PR rule.** For each `Latest` beyond `Wanted`:

   ```bash
   npm install zod@4
   ```

   One major bump per PR. If CI breaks, you know *exactly* which dependency did it; `git revert` is surgical. A PR titled "upgrade 14 packages" that breaks staging is an afternoon of bisecting.

4. **Read the changelog before, not after.** Find the release notes / `CHANGELOG.md` / GitHub Releases page and read every entry between your `Current` and the target — specifically the **Breaking Changes** and **Migration** sections. Search your codebase for each removed/renamed API *before* installing. Many projects ship migration guides (and some, like ESLint or Next.js, ship [codemods](../codemods/)) — use them.

5. **Keep `@types/*` aligned with the runtime package.** For packages without bundled types, the DefinitelyTyped convention is: **the `@types` major.minor tracks the runtime major.minor** (the patch version does not — it's the typings' own revision counter):

   ```bash
   npm install express@5 @types/express@5    # bump BOTH, in the SAME PR
   ```

   Mismatched pairs produce the worst failure mode: code that typechecks against v4's shape and crashes on v5's runtime — or phantom compile errors for APIs that work fine.

6. **Lockfile discipline:**
   - **Commit `package-lock.json`. Always.** It's the only record of the exact dependency tree (including transitive deps) that passed your tests.
   - **CI and deploys use `npm ci`, never `npm install`.** `npm ci` installs *exactly* the lockfile (and fails loudly if lockfile and `package.json` disagree); `npm install` may quietly rewrite the lockfile and float you to newer in-range versions nobody tested.
   - Never hand-edit the lockfile; never resolve lockfile merge conflicts manually — re-run `npm install` to regenerate, then review the diff.

7. **Audit and schedule.** `npm audit` for known CVEs (patch promptly; majors forced by CVEs still get their own PR). Make upgrades a *recurring* chore — a weekly/biweekly slot or a bot (Renovate, Dependabot) configured to open one-package PRs — so step 1 never shows a wall of red again.

---

## 🚩 Before

The classic neglected project:

```jsonc
// package.json — ranges nobody has re-resolved in 18 months
"dependencies": { "express": "^4.16.0", "zod": "^3.0.0" }
// package-lock.json in .gitignore "because it causes merge conflicts"
// CI runs `npm install` — every build gets whatever published yesterday
// @types/express pinned at 4.16, runtime floated to 4.21
```

Symptoms: "works on my machine" dependency drift, un-reproducible builds, a paralyzing 40-line `npm outdated`, and upgrade PRs so big nobody reviews them.

## ✅ After

```jsonc
// package.json — ranges current, majors taken deliberately one PR at a time
"dependencies": { "express": "^5.1.0", "zod": "^4.0.5" }
// package-lock.json committed; CI: `npm ci`
// @types/* bumped in the same PR as its runtime package
// Renovate opens one-package PRs; `npm outdated` is usually empty
```

Symptoms: boring, small, green upgrade PRs. Boring is the goal.

---

## ⚠️ Pitfalls

- **Batching majors.** "Upgrade everything" PRs make failures unbisectable and reviews meaningless. One major per PR.
- **`npm install` in CI.** It can rewrite the lockfile and test a tree no human ever saw. `npm ci` or nothing.
- **Trusting semver blindly.** `^` minors do break people. The lockfile + tests are your safety net, not the version number's pinky promise. (And remember: TypeScript itself [doesn't follow semver](../ts-version-migration/) — pin it exactly.)
- **Forgetting `@types/*`.** Runtime at v5, typings at v4 = the compiler validates against an API that no longer exists.
- **Deleting/ignoring the lockfile to "fix" conflicts.** You just un-pinned every transitive dependency at once. Regenerate with `npm install` and review the diff instead.
- **Postponing until forced.** Upgrading via security incident means doing three majors at once, under pressure, with no changelog time. See [06-technical-debt](../../06-technical-debt/) — stale dependencies are debt accruing interest on someone else's schedule.

---

## ▶️ How to Run

No code to run in this subtopic — practice on this very repo instead:

```bash
npm outdated          # what drifted since this repo was set up?
npm update --dry-run  # what WOULD the safe batch change?
npm ci                # the reproducible install CI should use
```

---

## 📚 Further Reading

- [semver.org](https://semver.org/) — the actual specification
- npm docs — [`npm outdated`](https://docs.npmjs.com/cli/commands/npm-outdated), [`npm update`](https://docs.npmjs.com/cli/commands/npm-update), [`npm ci`](https://docs.npmjs.com/cli/commands/npm-ci), [`package-lock.json`](https://docs.npmjs.com/cli/configuring-npm/package-lock-json)
- DefinitelyTyped — [How do Definitely Typed package versions relate to library versions?](https://github.com/DefinitelyTyped/DefinitelyTyped#how-do-definitely-typed-package-versions-relate-to-versions-of-the-corresponding-library)
- [Renovate](https://docs.renovatebot.com/) / [Dependabot](https://docs.github.com/en/code-security/dependabot) — automating the one-package-PR cadence
