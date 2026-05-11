import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';

export function teamSwiper(): void {
  const sections = document.querySelectorAll('[data-team-swiper]');
  if (!sections.length) return;

  sections.forEach((section) => {
    const swiperTarget = section.querySelector<HTMLElement>('[data-swiper-target]');
    if (!swiperTarget) return;

    const swiper = new Swiper(swiperTarget, {
      modules: [Navigation],
      slidesPerView: 1.1,
      spaceBetween: 16,
      speed: 500,
      breakpoints: {
        768: {
          slidesPerView: 4.2,
          spaceBetween: 24,
        },
      },
      navigation: {
        nextEl: section.querySelector('[data-swiper-next]'),
        prevEl: section.querySelector('[data-swiper-prev]'),
      },
    });
  });
}
