# devsanghani.me

Personal website and blog of Dev Sanghani, built with [Astro](https://astro.build).
Static HTML, no tracking, no third-party scripts, a strict Content Security Policy, and tests for everything.

## Quick start

```bash
nvm use            # Node 22.23.4+ (Astro 7 requirement)
npm ci
npm run dev        # http://localhost:4321
```

## Writing a blog post

```bash
npm run new:post -- "My post title"
```

That creates `src/content/blog/my-post-title.md` as a draft. Write in Markdown (or `.mdx` if you
want components), check it with `npm run dev`, set `draft: false`, commit and push. That's it.

Frontmatter is validated when the site builds, so a missing description or a bad date fails the
build instead of shipping a broken page:

| Field         | Required | Notes                                             |
| ------------- | -------- | ------------------------------------------------- |
| `title`       | yes      | Keep under ~50 characters for search results      |
| `description` | yes      | 50 to 200 characters; used by Google and previews |
| `pubDate`     | yes      | `YYYY-MM-DD`                                      |
| `updatedDate` | no       | Shown on the post and in structured data          |
| `tags`        | no       | Each tag gets its own page                        |
| `draft`       | no       | `true` hides the post outside `npm run dev`       |

## Editing everything else

| What                                                    | Where                         |
| ------------------------------------------------------- | ----------------------------- |
| Name, bio, socials, experience, education, hobbies      | `src/data/site.ts`            |
| Projects                                                | `src/content/projects/*.md`   |
| Pages                                                   | `src/pages/`                  |
| Colours, fonts, spacing                                 | `src/styles/global.css`       |
| Headshot (then run `node scripts/make-images.mjs`)      | `src/assets/profile.jpg`      |
| Security headers                                        | `public/_headers`             |
| Content Security Policy                                 | `astro.config.mjs`            |

## Tests

**Every check below is mandatory.** The rules, and what each kind of test must cover, are in
[TESTING.md](TESTING.md). CI enforces them, and nothing deploys unless all of them pass.

| Command                    | What it checks                                                                            |
| -------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run check`            | TypeScript and Astro templates                                                            |
| `npm run test:unit`        | Helpers in `src/lib` at 100% coverage, image metadata, dependency overrides, test rules     |
| `npm test`                 | Unit tests, a production build, then integration tests over every built page              |
| `npm run test:e2e`         | Playwright on desktop and mobile: navigation, 404, redirects, CSP errors, axe WCAG 2.2 AA |
| `npm run test:all`         | All of the above                                                                          |

The integration tests read `dist/` like a crawler would: one `h1`, title and description lengths,
canonical URLs, valid JSON-LD, CSP present and strict, no third-party or insecure resources,
`rel="noopener"` on new-tab links, alt text, no broken internal links, sitemap, RSS, robots.txt,
security headers and `security.txt`.

## Security

See [SECURITY.md](SECURITY.md) for how to report a vulnerability and how the site maps to the
OWASP Top 10 and NIST guidance.

## Deployment

CI runs on every pull request. Pushing to `main` runs the same checks and, only if they all pass,
deploys that tested build to GitHub Pages via `.github/workflows/deploy.yml`.

**Recommended: Cloudflare Pages.** GitHub Pages ignores `public/_headers`, so HSTS,
`frame-ancestors`, `Permissions-Policy` and the other response headers only apply on a host that
reads it. In the Cloudflare dashboard: Workers & Pages → Create → Pages → connect this repo,
build command `npm run build`, output directory `dist`, then add `devsanghani.me` as a custom
domain and delete `deploy.yml`.

## Notes

- `package.json` overrides `css-select` to 7.x and `css-what` to 8.x to clear advisories in Astro's
  SVG optimiser (`svgo`); css-select 7 brings the fixed `domutils` 4.1+. Drop both once `svgo` ships
  with them. `tests/unit/dependencies.test.ts` proves the override works.
- TypeScript stays on 6.x until `@astrojs/check` supports 7. `npm ci` refuses the mix, and
  `.github/dependabot.yml` stops Dependabot from proposing it.
- Code highlighting uses Prism because Shiki's inline styles can't run under a strict CSP.
