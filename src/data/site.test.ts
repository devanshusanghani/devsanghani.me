import { describe, expect, it } from 'vitest';
import { CHALLENGES, EXPERIENCE, HOBBIES, NAV, PUBLICATIONS, SITE, SOCIALS } from './site';

// Guards the hand-edited data file: a typo here should fail CI, not ship.
describe('site data', () => {
  it('keeps the meta description within search snippet length', () => {
    expect(SITE.description.length).toBeGreaterThan(70);
    expect(SITE.description.length).toBeLessThanOrEqual(160);
    expect(SITE.title.length).toBeLessThanOrEqual(60);
  });

  it('only links out over https', () => {
    const links = [
      ...SOCIALS.map((s) => s.href),
      ...PUBLICATIONS.map((p) => p.url),
      ...HOBBIES.flatMap((h) => (h.link ? [h.link.href] : [])),
      ...CHALLENGES.flatMap((c) => (c.href ? [c.href] : [])),
    ];
    for (const href of links) expect(new URL(href).protocol, href).toBe('https:');
  });

  it('uses internal, trailing-slash nav links', () => {
    for (const item of NAV) expect(item.href).toMatch(/^\/[a-z-]+\/$/);
  });

  it('has valid, ordered experience dates', () => {
    for (const role of EXPERIENCE) {
      expect(role.start).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      if (role.end) expect(role.end >= role.start, role.org).toBe(true);
    }
    const starts = EXPERIENCE.map((r) => r.start);
    expect(starts).toEqual([...starts].sort().reverse());
  });
});
