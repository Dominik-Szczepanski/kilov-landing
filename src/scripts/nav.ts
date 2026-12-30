/** Marks the current section in the navigation. */
const links = [...document.querySelectorAll<HTMLAnchorElement>('.bar nav a')];
// Sections that belong to another section's link.
const parent: Record<string, string> = { 'na-silowni': 'trening', postepy: 'trening', legenda: 'pytania' };

const observer = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      const hash = `#${parent[target.id] ?? target.id}`;
      for (const link of links) {
        if (link.hash === hash) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    }
  },
  { rootMargin: '-40% 0px -55% 0px' },
);
document.querySelectorAll('main > section[id]').forEach((section) => observer.observe(section));

export {};
