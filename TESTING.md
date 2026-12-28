# Test rules

These rules are mandatory for every change, including Dependabot pull requests. CI enforces them,
and `deploy.yml` publishes the site only after every check has passed.

## Rules

1. **Everything passes before merge.** A red check is a problem to fix, never one to merge past.
2. **No test is switched off.** No `skip`, `only`, `todo`, `fixme` or expected failures. If a test is
   wrong, correct it and say why in the pull request. If the feature is gone, delete its test with it.
3. **No weakening to get to green.** Don't loosen an assertion, a threshold, an audit level or a
   timeout to make a failure go away. Find the cause.
4. **Flaky means failing.** A test that passes only on retry fails the run.
5. **Every bug fix adds a regression test** that fails without the fix.
6. **Every new page** goes into `PAGES` in `tests/e2e/site.spec.ts`, so it gets the browser, CSP,
   accessibility, mobile and page weight checks. Integration tests pick up new pages by themselves.
7. **Every helper in `src/lib`** keeps 100% statement, branch, function and line coverage.
8. **No known vulnerabilities** of moderate severity or higher. If no fixed release is available
   through the parent package, add an `overrides` entry with a test proving the parent still works.
9. **Installs are clean.** `npm ci` must succeed without `--force` or `--legacy-peer-deps`.

`tests/unit/test-policy.test.ts` fails if a test is disabled, a check is removed from CI, or the
deploy stops depending on CI. Rules 3, 5 and 6 need a reviewer's eye.

## What each kind of test covers

| Kind                | What must hold                                                                                      | Where                                                    |
| ------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Unit                | Helpers return the right result, edge cases included                                                | `src/**/*.test.ts`, `tests/unit/`                        |
| Integration         | Built pages have valid metadata, JSON-LD, sitemap, RSS and no broken internal links                 | `tests/integration/`                                     |
| Functionality       | Navigation, blog, tags, projects, redirects and the 404 page work in a real browser                 | `tests/e2e/`                                             |
| Usability           | WCAG 2.2 AA (axe), skip link by keyboard, no sideways scrolling on a phone                          | `tests/e2e/`                                             |
| Reliability         | No console errors, no failed requests, readable without JavaScript                                  | `tests/e2e/`                                             |
| Performance         | Each page transfers less than 1 MB; images have dimensions                                          | `tests/e2e/`, `tests/integration/`                       |
| Security            | Strict CSP that blocks injected scripts, security headers, own-origin assets only, `security.txt`   | `tests/integration/`, `tests/e2e/`                       |
| Privacy             | No metadata in images or the resume, no phone number, no source maps or environment files           | `src/data/photos.test.ts`, `tests/integration/`          |
| Supply chain        | `npm audit`, dependency review, CodeQL (GitHub default setup), dependency overrides still work      | CI, `tests/unit/dependencies.test.ts`                    |
| Regression          | Old URLs still redirect, and each fixed bug has a test beside the feature it broke                  | next to the feature                                      |
| Static              | TypeScript and Astro templates type-check under the strictest settings                              | `npm run check`                                          |

## Running them

`npm run test:all` runs everything except the audit (`npm audit --audit-level=moderate`), dependency
review and CodeQL. The first browser run needs `npx playwright install chromium`.
