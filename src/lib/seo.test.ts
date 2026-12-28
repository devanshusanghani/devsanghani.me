import { describe, expect, it } from 'vitest';
import { SITE, SOCIALS } from '../data/site';
import { absoluteUrl, blogPostingJsonLd, breadcrumbJsonLd, pageTitle, personJsonLd, serializeJsonLd, websiteJsonLd } from './seo';

describe('absoluteUrl', () => {
  it('builds absolute URLs on the site origin', () => {
    expect(absoluteUrl('/blog/')).toBe('https://devsanghani.me/blog/');
    expect(absoluteUrl('about/')).toBe('https://devsanghani.me/about/');
  });

  it('refuses URLs on another origin', () => {
    expect(() => absoluteUrl('https://evil.example/')).toThrow();
    expect(() => absoluteUrl('//evil.example/x')).toThrow();
  });
});

describe('pageTitle', () => {
  it('uses the full site title on the home page', () => {
    expect(pageTitle()).toBe(SITE.title);
  });
  it('suffixes other pages with the name', () => {
    expect(pageTitle('About')).toBe('About | Dev Sanghani');
  });
});

describe('JSON-LD', () => {
  it('ties the website to its author', () => {
    const site = websiteJsonLd();
    expect(site).toMatchObject({ '@type': 'WebSite', url: SITE.url, name: SITE.name });
    expect(site.author).toEqual({ '@id': personJsonLd()['@id'] });
  });

  it('describes the person with every social profile as sameAs', () => {
    const ld = personJsonLd();
    expect(ld['@type']).toBe('Person');
    expect(ld['name']).toBe(SITE.name);
    expect(ld['sameAs']).toEqual(SOCIALS.map((s) => s.href));
  });

  it('builds a BlogPosting with ISO dates and falls back to the publish date', () => {
    const published = new Date('2025-02-13T00:00:00Z');
    const ld = blogPostingJsonLd({ title: 'T', description: 'D', path: '/blog/t/', published, tags: ['a', 'b'] });
    expect(ld['datePublished']).toBe('2025-02-13T00:00:00.000Z');
    expect(ld['dateModified']).toBe(ld['datePublished']);
    expect(ld['url']).toBe('https://devsanghani.me/blog/t/');
    expect(ld['keywords']).toBe('a, b');
  });

  it('numbers breadcrumb items from 1', () => {
    const ld = breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Writing', path: '/blog/' },
    ]);
    expect(ld['itemListElement']).toMatchObject([{ position: 1 }, { position: 2, item: 'https://devsanghani.me/blog/' }]);
  });

  it('escapes "<" so content cannot close the script tag (XSS)', () => {
    const out = serializeJsonLd({ headline: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).headline).toBe('</script><script>alert(1)</script>');
  });
});
