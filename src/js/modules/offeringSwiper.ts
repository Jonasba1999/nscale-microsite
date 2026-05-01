declare const Swiper: new (el: HTMLElement, options: object) => unknown;

export function offeringSwiper(): void {
  const sections = document.querySelectorAll('[data-offering-swiper]');
  if (!sections.length) return;

  sections.forEach((section) => {
    const swiperTarget = section.querySelector<HTMLElement>('[data-swiper-target]');
    if (!swiperTarget) return;

    const swiper = new Swiper(swiperTarget, {
      slidesPerView: 1.3,
      spaceBetween: 16,

      navigation: {
        nextEl: section.querySelector('[data-swiper-next]'),
        prevEl: section.querySelector('[data-swiper-prev]'),
      },
    });
  });
}
