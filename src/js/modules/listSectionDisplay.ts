export function listSectionDisplay(): void {
  const listSection = document.querySelector<HTMLElement>('[data-list-section="list"]');

  const contactSection = document.querySelector<HTMLElement>('[data-list-section="contact"]');

  if (!listSection) return;

  const isEmpty = listSection.querySelectorAll('.w-dyn-item').length ? false : true;

  if (isEmpty) {
    listSection.style.display = 'none';

    if (contactSection) {
      contactSection.style.backgroundColor = 'var(--background--tertiary)';
    }
  }
}
