import { toggleScroll } from './utils';
import gsap from 'gsap';

export function mobileMenu(): void {
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const hamburger = document.querySelector<HTMLElement>('[data-mobile-hamburger]');
  const closeTriggers = document.querySelectorAll<HTMLElement>('[data-mobile-menu-close]');

  if (!menu || !hamburger) return;

  function openMenu(): void {
    toggleScroll(false);
    gsap.to(menu, {
      height: 'auto',
      duration: 0.5,
      ease: 'power3.inOut',
    });
  }

  function closeMenu(): void {
    toggleScroll(true);
    gsap.to(menu, {
      height: 0,
      duration: 0.5,
      ease: 'power3.inOut',
    });
  }

  function toggleMenu(): void {
    hamburger!.classList.toggle('is-active');
    if (hamburger!.classList.contains('is-active')) {
      openMenu();
    } else {
      closeMenu();
    }
  }

  hamburger.addEventListener('click', toggleMenu);

  closeTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      hamburger!.classList.remove('is-active');
      closeMenu();
    });
  });
}
