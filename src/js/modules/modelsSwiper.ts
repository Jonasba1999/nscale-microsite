import Swiper from 'swiper';
import { Grid, Navigation } from 'swiper/modules';

export function modelsSwiper(): void {
  const sections = document.querySelectorAll('[data-models-swiper]');
  if (!sections.length) return;

  sections.forEach((section) => {
    const swiperTarget = section.querySelector<HTMLElement>('[data-swiper-target]');
    if (!swiperTarget) return;

    const swiper = new Swiper(swiperTarget, {
      modules: [Grid, Navigation],
      slidesPerView: 1.6,
      spaceBetween: 16,
      grid: {
        rows: 2,
        fill: 'row',
      },
      breakpoints: {
        768: {
          spaceBetween: 24,
          slidesPerView: 4,
        },
      },
      navigation: {
        nextEl: section.querySelector('[data-swiper-next]'),
        prevEl: section.querySelector('[data-swiper-prev]'),
      },
    });
  });
}
