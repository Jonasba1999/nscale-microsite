export function toggleScroll(enabled: boolean): void {
  document.body.classList.toggle('scroll-disabled', !enabled);
}
