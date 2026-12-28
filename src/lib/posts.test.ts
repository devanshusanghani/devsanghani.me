import { describe, expect, it } from 'vitest';
import { formatDate, formatMonth, publishedPosts, readingTime, slugify, tagCounts } from './posts';

const post = (id: string, date: string, extra: { draft?: boolean; tags?: string[] } = {}) => ({
  id,
  data: { pubDate: new Date(date), ...extra },
});

describe('publishedPosts', () => {
  const posts = [post('old', '2024-01-01'), post('draft', '2026-01-01', { draft: true }), post('new', '2025-06-01')];

  it('hides drafts and sorts newest first', () => {
    expect(publishedPosts(posts).map((p) => p.id)).toEqual(['new', 'old']);
  });

  it('can include drafts for local preview', () => {
    expect(publishedPosts(posts, true).map((p) => p.id)).toEqual(['draft', 'new', 'old']);
  });

  it('does not mutate the input', () => {
    publishedPosts(posts);
    expect(posts.map((p) => p.id)).toEqual(['old', 'draft', 'new']);
  });
});

describe('slugify', () => {
  it.each([
    ['SSH', 'ssh'],
    ['Machine learning', 'machine-learning'],
    ['NIST 800-171', 'nist-800-171'],
    ['  C/C++ & .NET ', 'c-c-net'],
    ['Café', 'cafe'],
    ['../../etc/passwd', 'etc-passwd'],
  ])('%s -> %s', (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe('tagCounts', () => {
  it('counts and orders tags', () => {
    const posts = [post('a', '2025-01-01', { tags: ['Linux', 'SSH'] }), post('b', '2025-01-02', { tags: ['Linux'] })];
    expect(tagCounts(posts)).toEqual([
      { tag: 'Linux', slug: 'linux', count: 2 },
      { tag: 'SSH', slug: 'ssh', count: 1 },
    ]);
  });
});

describe('tagCounts edge cases', () => {
  it('ignores untagged posts and breaks ties alphabetically', () => {
    const posts = [post('a', '2025-01-01', { tags: ['SSH', 'Linux'] }), post('b', '2025-01-02')];
    expect(tagCounts(posts).map((t) => t.tag)).toEqual(['Linux', 'SSH']);
  });
});

describe('readingTime', () => {
  it('is at least one minute', () => {
    expect(readingTime('')).toBe(1);
  });
  it('ignores code blocks', () => {
    const words = Array.from({ length: 440 }, () => 'word').join(' ');
    const code = '```\n' + Array.from({ length: 5000 }, () => 'x').join(' ') + '\n```';
    expect(readingTime(`${words}\n${code}`)).toBe(2);
  });
});

describe('dates', () => {
  it('formats dates in UTC so builds are timezone independent', () => {
    expect(formatDate(new Date('2025-02-13T00:00:00Z'))).toBe('Feb 13, 2025');
  });
  it('formats months and treats missing end as Present', () => {
    expect(formatMonth('2023-06')).toBe('Jun 2023');
    expect(formatMonth()).toBe('Present');
    expect(() => formatMonth('2023-13')).toThrow();
  });
});
