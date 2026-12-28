import { optimize } from 'svgo';
import { expect, it } from 'vitest';

// package.json forces svgo (used by Astro) onto css-select 7 and css-what 8 for security fixes.
// Those are major versions svgo was not released against, so prove its selector matching still works.
it('svgo still resolves CSS selectors with the overridden css-select', () => {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg"><style>g > .a:not([data-keep]){fill:red}</style>' +
    '<g><path class="a" d="M0 0h1v1z"/><path class="a" data-keep="1" d="M2 2h1v1z"/></g></svg>';
  const { data } = optimize(svg, {
    plugins: [{ name: 'inlineStyles', params: { onlyMatchedOnce: false } }],
  });
  const paths = data.match(/<path[^>]*>/g) ?? [];
  expect(paths).toHaveLength(2);
  expect(paths[0]).toMatch(/fill:\s*red/);
  expect(paths[1]).not.toMatch(/fill/);
});
