export function copyPageUrl(): void {
  const copyTriggers = document.querySelectorAll<HTMLElement>('[data-copy-url="trigger"]');

  if (!copyTriggers.length) return;

  copyTriggers.forEach((trigger) => {
    const textEl = trigger.querySelector<HTMLElement>('[data-copy-url="text"]');

    const initialTextContent = textEl?.textContent;
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(window.location.href);

      if (initialTextContent) {
        textEl.textContent = 'Copied!';
        setTimeout(function () {
          textEl.textContent = initialTextContent;
        }, 2000);
      }
    });
  });
}
