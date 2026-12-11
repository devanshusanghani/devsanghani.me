# Security Policy

## Reporting a vulnerability

Please report security issues privately through
[GitHub Security Advisories](https://github.com/devanshusanghani/devsanghani.me/security/advisories/new)
rather than a public issue. I aim to acknowledge reports within 3 days and to fix confirmed issues
within 14 days. The same contact is published at `/.well-known/security.txt` (RFC 9116).

Only the latest version on `main` (what's live at https://devsanghani.me) is supported.

## How the site is hardened

This is a static site with no server code, no forms, no cookies, no database and no third-party
scripts, which removes most of the attack surface by design. What remains is covered below.

| Risk (OWASP Top 10 2021)                  | Control                                                                                                                                                        | Verified by                         |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| A01 Broken access control                 | No authenticated areas. Drafts are excluded from production builds.                                                                                            | unit tests (`publishedPosts`)       |
| A02 Cryptographic failures                | HTTPS only: `upgrade-insecure-requests`, HSTS, no `http://` resources                                                                                          | integration tests                   |
| A03 Injection / XSS                       | Astro escapes output by default. Strict hash-based CSP with no `unsafe-inline`/`unsafe-eval`. JSON-LD is serialised with `<` escaped. Content links must be `https://`. | unit + integration + e2e (CSP errors) |
| A04 Insecure design                       | Static output, no runtime inputs. Frontmatter is schema-validated at build time.                                                                              | build                               |
| A05 Security misconfiguration             | `_headers`: `frame-ancestors 'none'`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP/CORP. No source maps shipped.               | integration tests                   |
| A06 Vulnerable components                 | `npm audit` and Dependency Review fail CI on moderate+; Dependabot weekly; CodeQL code scanning (GitHub default setup).                                                         | CI                                  |
| A07 Identification & auth failures        | Not applicable (no accounts).                                                                                                                                 |                                     |
| A08 Software & data integrity             | Lockfile + `npm ci`; least-privilege workflow tokens (`contents: read`); `persist-credentials: false`; Pages deploy via OIDC.                                   | CI                                  |
| A09 Logging & monitoring                  | Host access logs (Cloudflare/GitHub). No client-side tracking.                                                                                                 |                                     |
| A10 SSRF                                  | Not applicable (no server-side requests).                                                                                                                      |                                     |

NIST alignment: the build pipeline follows the NIST SSDF (SP 800-218) practices for protecting the
software (PS: lockfile, least privilege, branch CI), producing well-secured software (PW: automated
testing, static analysis with CodeQL default setup, dependency scanning) and responding to vulnerabilities (RV:
this policy, `security.txt`, Dependabot). Transport protection follows SP 800-52r2 / SP 800-53 SC-8
via HTTPS-only delivery and HSTS. Accessibility is tested against WCAG 2.2 AA with axe.

### Known limits

- GitHub Pages cannot send custom headers, so the `_headers` protections only apply once the site
  is served from Cloudflare Pages (or set them with a Cloudflare Transform Rule). The `<meta>` CSP
  works on any host.
- HSTS is set without `includeSubDomains`/`preload` so subdomains used elsewhere are not forced to
  HTTPS. Add them once every subdomain serves valid HTTPS.
- GitHub Actions are pinned to major versions and kept current by Dependabot. Pin them to commit
  SHAs for stricter supply-chain control.
