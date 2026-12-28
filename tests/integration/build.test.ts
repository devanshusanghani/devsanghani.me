/**
 * Checks the built site in dist/ the way a crawler or an attacker would see it.
 * Run `npm run build` first (npm test does both).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { beforeAll, describe, expect, it } from 'vitest';

const DIST = join(process.cwd(), 'dist');
const ORIGIN = 'https://devsanghani.me';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const read = (p: string) => readFileSync(join(DIST, p), 'utf8');
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const metaContent = (html: string, key: string) => {
  const tag = html.match(new RegExp(`<meta[^>]+(?:name|property)="${key}"[^>]*>`))?.[0];
  return tag ? attr(tag, 'content') : undefined;
};

// Compares the parsed origin: a prefix check would accept //evil.example and https://devsanghani.me.evil.example.
const isOwnOrigin = (url: string) => new URL(url, ORIGIN).origin === ORIGIN;

let pages: { path: string; html: string }[] = [];

beforeAll(() => {
  if (!existsSync(DIST)) throw new Error('dist/ not found. Run `npm run build` first.');
  pages = walk(DIST)
    .filter((f) => f.endsWith('.html'))
    .map((f) => ({ path: '/' + relative(DIST, f).replace(/\\/g, '/'), html: readFileSync(f, 'utf8') }))
    // Astro's redirect stubs are tiny meta-refresh pages, checked separately.
    .filter((p) => !p.html.includes('http-equiv="refresh"'));
});

describe('every page', () => {
  it('found pages to check', () => {
    expect(pages.length).toBeGreaterThan(8);
  });

  it('declares a language, a title and exactly one h1', () => {
    for (const { path, html } of pages) {
      expect(html, path).toMatch(/<html lang="en"/);
      expect(html.match(/<title>[^<]{5,70}<\/title>/), path).not.toBeNull();
      expect(html.match(/<h1[\s>]/g)?.length, `${path} h1 count`).toBe(1);
    }
  });

  it('has a meta description of a sensible length', () => {
    for (const { path, html } of pages) {
      const d = metaContent(html, 'description');
      expect(d, path).toBeDefined();
      expect(d!.length, path).toBeGreaterThanOrEqual(20);
      expect(d!.length, path).toBeLessThanOrEqual(200);
    }
  });

  it('has an absolute https canonical URL on this origin and Open Graph tags', () => {
    for (const { path, html } of pages) {
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      expect(canonical?.startsWith(`${ORIGIN}/`), path).toBe(true);
      expect(metaContent(html, 'og:title'), path).toBeTruthy();
      expect(metaContent(html, 'og:image')?.startsWith(`${ORIGIN}/`), path).toBe(true);
    }
  });

  it('ships a strict Content-Security-Policy (OWASP A03/A05)', () => {
    for (const { path, html } of pages) {
      const tag = html.match(/<meta http-equiv="content-security-policy" content="([^"]+)"/i);
      expect(tag, `${path} has CSP`).not.toBeNull();
      const csp = tag![1]!;
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("base-uri 'self'");
      expect(csp, path).not.toMatch(/unsafe-inline|unsafe-eval|\*|data:[^;]*script/);
      // The CSP must come before any script or stylesheet it is meant to cover.
      const cspAt = html.indexOf('http-equiv="content-security-policy"');
      const firstAsset = html.search(/<script(?! type="application\/ld\+json")|<link rel="stylesheet"|<style/);
      expect(cspAt, path).toBeLessThan(firstAsset);
    }
  });

  it('has valid JSON-LD where present', () => {
    for (const { path, html } of pages) {
      for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        expect(() => JSON.parse(m[1]!), path).not.toThrow();
      }
    }
  });

  it('loads no third-party or insecure resources', () => {
    for (const { path, html } of pages) {
      for (const m of html.matchAll(/<(?:script|link|img|iframe|source)\b[^>]*>/gi)) {
        const tag = m[0];
        if (/rel="(canonical|alternate|me)"/.test(tag)) continue;
        const url = attr(tag, 'src') ?? attr(tag, 'href');
        if (!url) continue;
        expect(isOwnOrigin(url), `${path}: ${tag}`).toBe(true);
      }
    }
  });

  it('own-origin check rejects lookalike and protocol-relative URLs', () => {
    expect(['/a.js', `${ORIGIN}/a.js`].map(isOwnOrigin)).toEqual([true, true]);
    const foreign = ['//evil.example/a.js', `${ORIGIN}.evil.example/a.js`, 'http://devsanghani.me/a.js', 'data:text/javascript,1'];
    expect(foreign.map(isOwnOrigin)).toEqual([false, false, false, false]);
  });

  it('protects links that open a new tab (reverse tabnabbing)', () => {
    for (const { path, html } of pages) {
      for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
        expect(attr(m[0], 'rel'), `${path}: ${m[0]}`).toMatch(/noopener/);
      }
    }
  });

  it('gives every image alt text and dimensions (a11y, layout shift)', () => {
    for (const { path, html } of pages) {
      for (const m of html.matchAll(/<img\b[^>]*>/g)) {
        expect(attr(m[0], 'alt'), `${path}: ${m[0]}`).toBeTruthy();
        expect(attr(m[0], 'width'), `${path}: ${m[0]}`).toBeTruthy();
        expect(attr(m[0], 'height'), `${path}: ${m[0]}`).toBeTruthy();
      }
    }
  });

  it('only links to internal pages and files that exist', () => {
    const broken: string[] = [];
    for (const { path, html } of pages) {
      for (const m of html.matchAll(/\s(?:href|src)="(\/[^"#?]*)/g)) {
        const target = decodeURI(m[1]!);
        if (target.startsWith('//')) continue;
        const file = target.endsWith('/') ? join(DIST, target, 'index.html') : join(DIST, target);
        if (!existsSync(file)) broken.push(`${path} -> ${target}`);
      }
    }
    expect(broken).toEqual([]);
  });
});

describe('site files', () => {
  it('publishes a sitemap that lists every indexable page and no redirects or 404', () => {
    expect(existsSync(join(DIST, 'sitemap-index.xml'))).toBe(true);
    const sitemap = read('sitemap-0.xml');
    expect(sitemap).toContain(`<loc>${ORIGIN}/</loc>`);
    expect(sitemap).toContain(`<loc>${ORIGIN}/blog/ssh-key-authentication/</loc>`);
    expect(sitemap).not.toContain('404');
    expect(sitemap).not.toContain('/music/');
  });

  it('publishes robots.txt pointing at the sitemap', () => {
    expect(read('robots.txt')).toContain(`Sitemap: ${ORIGIN}/sitemap-index.xml`);
  });

  it('publishes an RSS feed with absolute post links', () => {
    const rss = read('rss.xml');
    expect(rss).toContain('<rss');
    expect(rss).toContain(`<link>${ORIGIN}/blog/ssh-key-authentication/</link>`);
  });

  it('ships security headers for the host (OWASP A05, NIST SP 800-53 SC-8)', () => {
    const headers = read('_headers');
    for (const h of [
      "frame-ancestors 'none'",
      'Strict-Transport-Security: max-age=',
      'X-Content-Type-Options: nosniff',
      'Referrer-Policy: strict-origin-when-cross-origin',
      'Permissions-Policy:',
      'Cross-Origin-Opener-Policy: same-origin',
    ]) {
      expect(headers).toContain(h);
    }
  });

  it('publishes a valid, unexpired security.txt (RFC 9116)', () => {
    const txt = read('.well-known/security.txt');
    expect(txt).toMatch(/^Contact: https:\/\//m);
    const expires = txt.match(/^Expires: (.+)$/m)?.[1];
    expect(new Date(expires!).getTime()).toBeGreaterThan(Date.now());
  });

  it('keeps old URLs alive with noindex redirects', () => {
    const stub = read('blog/2025/02/13/unified-ssh-key-based-authentication-setup-linux-windows-clients/index.html');
    expect(stub).toContain('url=/blog/ssh-key-authentication/');
    expect(stub).toContain('noindex');
  });

  it('does not leak source maps or environment files', () => {
    const leaked = walk(DIST).filter((f) => /\.map$|\.env|\.git\//.test(f));
    expect(leaked).toEqual([]);
  });
});

describe('built images', () => {
  // Astro's image service re-encodes photos; make sure nothing it writes carries metadata.
  it('carry no EXIF, XMP, IPTC, ICC, comments or text chunks', async () => {
    const { findMetadata, walkImages } = await import('../image-metadata');
    const leaks = walkImages(DIST)
      .map((f) => [relative(DIST, f), findMetadata(readFileSync(f), f)] as const)
      .filter(([, found]) => found.length);
    expect(leaks).toEqual([]);
  });
});

describe('resume downloads', () => {
  const dir = join(DIST, 'resume');
  const file = (ext: string) => readFileSync(join(dir, `Dev_Sanghani_Resume.${ext}`));
  // The public resume carries Dev's CSU email and nothing else: no other address, no phone number.
  const ALLOWED_EMAIL = 'dev.sanghani@colostate.edu';
  const EMAILS = /[\w.+-]+@[\w-]+\.[\w.-]*\w/g;
  const PHONE = /(\+\d{1,3}[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/;

  // Minimal zip reader: a .docx is a zip, and we only need one entry's text.
  function unzipEntry(zip: Buffer, name: string): string {
    const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    let p = zip.readUInt32LE(end + 16);
    for (let n = zip.readUInt16LE(end + 10); n > 0; n--) {
      const method = zip.readUInt16LE(p + 10), size = zip.readUInt32LE(p + 20);
      const nameLen = zip.readUInt16LE(p + 28), extra = zip.readUInt16LE(p + 30), comment = zip.readUInt16LE(p + 32);
      const local = zip.readUInt32LE(p + 42);
      if (zip.subarray(p + 46, p + 46 + nameLen).toString() === name) {
        const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
        const data = zip.subarray(start, start + size);
        return (method === 8 ? inflateRawSync(data) : data).toString('utf8');
      }
      p += 46 + nameLen + extra + comment;
    }
    throw new Error(`${name} not found in zip`);
  }

  it('ships the PDF, Word and LaTeX versions', () => {
    for (const ext of ['pdf', 'docx', 'tex']) expect(existsSync(join(dir, `Dev_Sanghani_Resume.${ext}`)), ext).toBe(true);
  });

  it('PDF is one page with no dates, producer or TeX banner', () => {
    const pdf = file('pdf').toString('latin1');
    expect(pdf.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
    expect(pdf).not.toMatch(/CreationDate|ModDate|PTEX\.Fullbanner/);
    expect(pdf).not.toMatch(/\/Producer\s*\([^)]/);
    expect(pdf).not.toMatch(/\/Creator\s*\([^)]/);
  });

  it('Word file carries no author or real dates', () => {
    const core = unzipEntry(file('docx'), 'docProps/core.xml');
    expect(core).not.toMatch(/<dc:creator>[^<]/);
    expect(core).not.toMatch(/<cp:lastModifiedBy>[^<]/);
    for (const [, year] of core.matchAll(/<dcterms:\w+[^>]*>(\d{4})/g)) expect(year).toBe('1970');
  });

  it('contains no phone number and no email besides the CSU one', () => {
    const texts = {
      tex: file('tex').toString('utf8'),
      // Page text is compressed, so check the PDF's link targets; the .tex above is the source of its text.
      pdf: (file('pdf').toString('latin1').match(/\/URI\s*\([^)]*\)/g) ?? []).join(' '),
      docx: unzipEntry(file('docx'), 'word/document.xml').replace(/<[^>]+>/g, ' '),
    };
    for (const [name, text] of Object.entries(texts)) {
      expect([...new Set(text.match(EMAILS) ?? [])], name).toEqual([ALLOWED_EMAIL]);
      expect(text, name).not.toMatch(PHONE);
    }
  });
});
