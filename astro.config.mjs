// @ts-check
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';


export default defineConfig({
  site: 'https://devsanghani.me',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes('/404') })],
  vite: {
    // Never inline assets as data: URIs, so font-src/img-src can stay 'self'.
    build: { assetsInlineLimit: 0 },
  },
  markdown: {
    // Shiki emits inline styles, which a strict CSP blocks. Prism uses classes.
    syntaxHighlight: 'prism',
  },
  redirects: {
    // Old MkDocs Material URL of the first post (best guess of its slug).
    '/blog/2025/02/13/unified-ssh-key-based-authentication-setup-linux-windows-clients':
      '/blog/ssh-key-authentication/',
    '/work-experience': '/about/',
    '/music': '/life/',
  },
  security: {
    // Emits a <meta> CSP on every page with hashes for Astro's own scripts and styles.
    // Headers that a <meta> tag cannot carry (frame-ancestors, HSTS...) live in public/_headers.
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "frame-src 'none'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
        "manifest-src 'self'",
        'upgrade-insecure-requests',
      ],
    },
  },
});
