import Swiper from 'swiper';
import gsap from 'gsap';
import { Navigation } from 'swiper/modules';

export function offeringSwiper(): void {
  const sections = document.querySelectorAll('[data-offering-swiper="true"]');
  if (!sections.length) return;

  const mm = gsap.matchMedia();

  sections.forEach((section) => {
    const swiperTarget = section.querySelector<HTMLElement>('[data-swiper-target]');
    if (!swiperTarget) return;

    let swiperInstance: Swiper | null = null;

    mm.add('(max-width: 767px)', () => {
      swiperInstance = new Swiper(swiperTarget, {
        modules: [Navigation],
        slidesPerView: 1.3,
        spaceBetween: 16,

        navigation: {
          nextEl: section.querySelector('[data-swiper-next]'),
          prevEl: section.querySelector('[data-swiper-prev]'),
        },
      });

      return () => {
        swiperInstance?.destroy(true, true);
        swiperInstance = null;
      };
    });
  });
}
