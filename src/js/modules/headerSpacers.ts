export function headerSpacer(): void {
  const header = document.querySelector('header');

  if (!header) return;

  function updateHeaderHeight(header: HTMLElement): void {
    document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
  }

  // Update on load and resize
  updateHeaderHeight(header);
  window.addEventListener('resize', () => {
    updateHeaderHeight(header);
  });
}
