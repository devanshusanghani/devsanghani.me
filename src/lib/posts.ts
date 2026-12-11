export interface PostLike {
  id: string;
  data: { pubDate: Date; draft?: boolean | undefined; tags?: string[] | undefined };
}

/** Published posts, newest first. Drafts only show in `astro dev`. */
export function publishedPosts<T extends PostLike>(posts: T[], includeDrafts = false): T[] {
  return posts
    .filter((p) => includeDrafts || !p.data.draft)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Unique tags with their post counts, most used first, then alphabetical. */
export function tagCounts(posts: PostLike[]): { tag: string; slug: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of posts) for (const t of p.data.tags ?? []) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, slug: slugify(tag), count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** Minutes to read at ~220 words per minute, ignoring code fences. Never less than 1. */
export function readingTime(markdown: string): number {
  const prose = markdown.replace(/```[\s\S]*?```/g, ' ');
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** "2023-06" -> "Jun 2023"; undefined -> "Present". */
export function formatMonth(value?: string): string {
  if (!value) return 'Present';
  const [y, m] = value.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) throw new Error(`formatMonth: bad value ${value}`);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
