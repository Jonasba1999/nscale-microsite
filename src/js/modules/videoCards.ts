import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function videoCardsExpand(): void {
  const cards = document.querySelectorAll<HTMLElement>('[data-video-card]');
  if (!cards.length) return;

  cards.forEach((card) => {
    const collapsedContent = card.querySelector<HTMLElement>('[data-expand]');
    if (!collapsedContent) return;

    let mm = gsap.matchMedia();

    // add a media query. When it matches, the associated function will run
    mm.add('(min-width: 992px)', () => {
      // Set initial state
      gsap.set(collapsedContent, { height: 0, opacity: 0 });

      card.addEventListener('mouseenter', () => {
        gsap.to(collapsedContent, {
          height: 'auto',
          opacity: 1,
          duration: 0.3,
          ease: 'power3.out',
          overwrite: true,
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(collapsedContent, {
          height: 0,
          opacity: 0,
          duration: 0.3,
          ease: 'power3.out',
          overwrite: true,
        });
      });
    });
  });
}

export function videoCardsPlay(): void {
  const cards = document.querySelectorAll<HTMLElement>('[data-video-card]');
  if (!cards.length) return;

  let mm = gsap.matchMedia();

  mm.add('(max-width: 768px)', () => {
    cards.forEach((card) => {
      const video = card.querySelector('video');

      if (!video) return;

      ScrollTrigger.create({
        trigger: card,
        start: 'top 80%',
        end: 'bottom 20%',
        onEnter: () => video.play(),
        onLeave: () => video.pause(),
        onEnterBack: () => video.play(),
        onLeaveBack: () => video.pause(),
      });
    });
  });

  mm.add('(min-width: 769px)', () => {
    const handlers: { card: HTMLElement; play: () => void; pause: () => void }[] = [];

    cards.forEach((card) => {
      const video = card.querySelector('video');
      if (!video) return;
      const play = () => video.play();
      const pause = () => video.pause();
      card.addEventListener('mouseenter', play);
      card.addEventListener('mouseleave', pause);
      handlers.push({ card, play, pause });
    });

    return () => {
      handlers.forEach(({ card, play, pause }) => {
        card.removeEventListener('mouseenter', play);
        card.removeEventListener('mouseleave', pause);
      });
    };
  });
}
