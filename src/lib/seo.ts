import { AFFILIATIONS, SITE, SOCIALS } from '../data/site';

/** Absolute URL on this site. Rejects other origins so canonical/OG tags can't point elsewhere. */
export function absoluteUrl(path: string, base: string = SITE.url): string {
  const url = new URL(path, base);
  if (url.origin !== new URL(base).origin) {
    throw new Error(`absoluteUrl: ${path} is not on ${base}`);
  }
  return url.href;
}

/** Keeps titles readable in search results: "Page | Dev Sanghani", home uses the full site title. */
export function pageTitle(title?: string): string {
  if (!title || title === SITE.title) return SITE.title;
  return `${title} | ${SITE.name}`;
}

type JsonLd = Record<string, unknown>;

export function personJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE.url}/#person`,
    name: SITE.name,
    alternateName: SITE.fullName,
    url: SITE.url,
    image: absoluteUrl('/profile.jpg'),
    jobTitle: SITE.jobTitle,
    description: SITE.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.location.city,
      addressRegion: SITE.location.region,
      addressCountry: SITE.location.country,
    },
    affiliation: AFFILIATIONS.map((a) => ({ '@type': 'CollegeOrUniversity', name: a.name, url: a.url })),
    knowsAbout: ['Cybersecurity', 'Vehicle cybersecurity', 'Embedded systems security', 'Machine learning', 'Systems engineering'],
    sameAs: SOCIALS.map((s) => s.href),
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    url: SITE.url,
    name: SITE.name,
    description: SITE.description,
    inLanguage: 'en',
    author: { '@id': `${SITE.url}/#person` },
  };
}

export interface PostLd {
  title: string;
  description: string;
  path: string;
  published: Date;
  updated?: Date | undefined;
  tags?: string[];
}

export function blogPostingJsonLd(post: PostLd): JsonLd {
  const url = absoluteUrl(post.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    datePublished: post.published.toISOString(),
    dateModified: (post.updated ?? post.published).toISOString(),
    author: { '@id': `${SITE.url}/#person`, '@type': 'Person', name: SITE.name, url: SITE.url },
    image: absoluteUrl(SITE.image),
    keywords: post.tags?.join(', '),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Serialises JSON-LD for a <script> tag. Escapes "<" so content (e.g. a post title
 * containing "</script>") can never break out of the tag.
 */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
