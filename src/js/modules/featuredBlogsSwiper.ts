import Swiper from 'swiper';
import gsap from 'gsap';

export function featuredBlogsSwiper(): void {
  const sections = document.querySelectorAll('[data-featured-blogs-swiper]');
  if (!sections.length) return;

  const mm = gsap.matchMedia();

  sections.forEach((section) => {
    const swiperTarget = section.querySelector<HTMLElement>('[data-swiper-target]');
    if (!swiperTarget) return;

    mm.add('(max-width: 767px)', () => {
      const swiper = new Swiper(swiperTarget, {
        slidesPerView: 1.3,
        spaceBetween: 12,
      });

      return () => {
        swiper.destroy(true, true);
      };
    });
  });
}
