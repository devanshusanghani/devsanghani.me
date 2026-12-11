// Fades sections in as they scroll into view. Skipped entirely for reduced-motion users.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduce && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  for (const el of document.querySelectorAll('[data-reveal]')) {
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.classList.add('reveal-pending');
      observer.observe(el);
    }
  }
}
