export function copyUrl(): void {
  const copyTriggers = document.querySelectorAll<HTMLElement>('[data-copy-url="trigger"]');

  if (!copyTriggers.length) return;

  copyTriggers.forEach((trigger) => {
    const textEl = trigger.querySelector('[data-copy-url="text"]');
    if (!textEl) return;
    const initialTextContent = textEl.textContent;

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(window.location.href);
      textEl.textContent = 'Copied!';
      setTimeout(function () {
        textEl.textContent = initialTextContent;
      }, 2000);
    });
  });
}
