import gsap from 'gsap';
import { toggleScroll } from './utils';

export function popup(): void {
  const triggers = document.querySelectorAll<HTMLElement>('[data-popup-trigger]');
  if (!triggers.length) return;

  function openPopup(popup: HTMLElement): void {
    toggleScroll(false);

    popup.style.display = 'flex';
    gsap.to(popup, {
      autoAlpha: 1,
      duration: 0.3,
      ease: 'power2.out',
    });
  }

  function closePopup(popup: HTMLElement): void {
    toggleScroll(true);

    gsap.to(popup, {
      autoAlpha: 0,
      duration: 0.2,
      onComplete: () => {
        popup.style.display = 'none';
      },
    });
  }

  triggers.forEach((trigger) => {
    const popupName = trigger.dataset.popupTrigger;
    const popup = document.querySelector<HTMLElement>(`[data-popup="${popupName}"]`);
    if (!popup) return;

    const closeTriggers = popup.querySelectorAll<HTMLElement>('[data-popup-close]');
    closeTriggers.forEach((closeTrigger) => {
      closeTrigger.addEventListener('click', () => closePopup(popup));
    });

    trigger.addEventListener('click', () => openPopup(popup));
  });
}
