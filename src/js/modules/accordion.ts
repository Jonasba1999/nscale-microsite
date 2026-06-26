import gsap from 'gsap';

export function accordion(): void {
  const accordions = document.querySelectorAll<HTMLElement>('[data-accordion]');

  if (!accordions.length) return;

  function open(item: Element, trigger: HTMLElement, expand: HTMLElement): void {
    item.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    gsap.to(expand, { height: 'auto', duration: 0.4, ease: 'power3.inOut' });
  }

  function close(item: Element, trigger: HTMLElement, expand: HTMLElement): void {
    item.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    gsap.to(expand, { height: 0, duration: 0.4, ease: 'power3.inOut' });
  }

  function closeOtherItems(activeItem: Element, accordion: Element): void {
    accordion.querySelectorAll('[data-accordion-item]').forEach((item) => {
      if (item === activeItem || !item.classList.contains('is-open')) return;
      const trigger = item.querySelector<HTMLElement>('[data-accordion-trigger]');
      const expand = item.querySelector<HTMLElement>('[data-accordion-expand]');
      if (trigger && expand) close(item, trigger, expand);
    });
  }

  function handleAccordion(
    item: Element,
    trigger: HTMLElement,
    expand: HTMLElement,
    isSingle: boolean,
    accordion: Element
  ): void {
    if (!item.classList.contains('is-open')) {
      if (isSingle) closeOtherItems(item, accordion);
      open(item, trigger, expand);
    } else {
      close(item, trigger, expand);
    }
  }

  accordions.forEach((accordion) => {
    const isSingle = accordion.dataset.accordion === 'single';
    const items = accordion.querySelectorAll('[data-accordion-item]');
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector<HTMLElement>('[data-accordion-trigger]');
      const expand = item.querySelector<HTMLElement>('[data-accordion-expand]');
      if (!trigger || !expand) return;

      const expandId = expand.id || `accordion-expand-${Math.random().toString(36).slice(2, 7)}`;
      expand.id = expandId;
      trigger.setAttribute('aria-controls', expandId);
      expand.setAttribute('role', 'region');

      if (!trigger.hasAttribute('tabindex') && trigger.tagName !== 'BUTTON') {
        trigger.setAttribute('tabindex', '0');
      }

      if (item.classList.contains('is-open')) {
        trigger.setAttribute('aria-expanded', 'true');
        gsap.set(expand, { height: 'auto' });
      } else {
        trigger.setAttribute('aria-expanded', 'false');
        gsap.set(expand, { height: 0 });
      }

      trigger.addEventListener('click', () => {
        handleAccordion(item, trigger, expand, isSingle, accordion);
      });

      trigger.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleAccordion(item, trigger, expand, isSingle, accordion);
        }
      });
    });

    // Open default item after all items are set up
    const defaultIndex = accordion.dataset.defaultIndex;
    if (defaultIndex !== undefined) {
      const defaultItem = items[parseInt(defaultIndex, 10)];
      if (defaultItem) {
        const trigger = defaultItem.querySelector<HTMLElement>('[data-accordion-trigger]');
        const expand = defaultItem.querySelector<HTMLElement>('[data-accordion-expand]');
        if (trigger && expand) {
          if (isSingle) closeOtherItems(defaultItem, accordion);
          open(defaultItem, trigger, expand);
        }
      }
    }
  });
}
