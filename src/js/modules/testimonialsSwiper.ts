import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';

export function testimonialsSwiper(): void {
  const sections = document.querySelectorAll('[data-testimonials-swiper]');
  if (!sections.length) return;

  sections.forEach((section) => {
    const swiperTarget = section.querySelector<HTMLElement>('[data-swiper-target]');
    if (!swiperTarget) return;

    const swiper = new Swiper(swiperTarget, {
      modules: [Navigation],
      slidesPerView: 1.1,
      speed: 500,
      spaceBetween: 16,
      breakpoints: {
        768: {
          slidesPerView: 2,
          spaceBetween: 40,
        },
      },

      navigation: {
        nextEl: section.querySelector<HTMLElement>('[data-swiper-next]'),
        prevEl: section.querySelector<HTMLElement>('[data-swiper-prev]'),
      },
    });
  });
}
