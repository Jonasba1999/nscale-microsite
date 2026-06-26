export function anchorScroll(): void {
  const anchorLinks = document.querySelectorAll<HTMLElement>('[data-anchor-scroll]');

  if (!anchorLinks.length) return;

  anchorLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('data-anchor-scroll');

      if (!id) return;

      const target = document.getElementById(id);

      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}
