import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { toggleScroll } from './utils';

type LocationData = {
  x: number;
  y: number;
  scale: number;
  label: string;
  color: string;
};

export function desktopMenu(): void {
  const navLinks = document.querySelectorAll<HTMLElement>('[data-menu-link="trigger"]');
  if (!navLinks.length) return;

  navLinks.forEach((link) => {
    const menu = link.querySelector('[data-dropdown]');
    if (!menu) return;

    function openMenu(): void {
      gsap.to(menu, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out', overwrite: true });
    }

    function closeMenu(): void {
      gsap.to(menu, { y: 32, autoAlpha: 0, duration: 0.2, ease: 'power3.out', overwrite: true });
    }

    const dropdownLinks = menu.querySelectorAll('a');

    // Set initial state
    gsap.set(menu, { autoAlpha: 0, y: 32 });

    // Event listeners
    link.addEventListener('mouseenter', openMenu);
    link.addEventListener('mouseleave', closeMenu);

    dropdownLinks.forEach((dropdownLink) => {
      dropdownLink.addEventListener('click', closeMenu);
    });
  });
}

export function servicesHoverBg(): void {
  const navServices = document.querySelectorAll<HTMLElement>('[data-menu-service]');
  if (!navServices.length) return;

  const servicesBlock = document.querySelector('[data-menu-services-block]');
  if (!servicesBlock) return;

  navServices.forEach((service) => {
    const bgColor = service.dataset.menuService;

    service.addEventListener('mouseenter', () => {
      gsap.to(servicesBlock, {
        backgroundColor: bgColor,
        duration: 0.3,
        ease: 'power3.out',
        overwrite: true,
      });
    });

    service.addEventListener('mouseleave', () => {
      gsap.to(servicesBlock, {
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        duration: 0.3,
        ease: 'power3.out',
        overwrite: true,
      });
    });
  });
}

export function headerScrollBg(): void {
  const header = document.querySelector('[data-header-scroll]');
  const border = document.querySelector('.header_dashed-border');

  if (!header) return;

  gsap.set(header, { backgroundColor: 'rgba(22, 22, 24, 0)' });

  ScrollTrigger.create({
    start: 'top -1',
    onEnter: () => {
      gsap.to(header, {
        backgroundColor: 'rgba(22, 22, 24, 1)',
        duration: 0.3,
        ease: 'power2.out',
      });
      if (border) gsap.to(border, { opacity: 0, duration: 0.3, ease: 'power2.out' });
    },
    onLeaveBack: () => {
      gsap.to(header, {
        backgroundColor: 'rgba(22, 22, 24, 0)',
        duration: 0.3,
        ease: 'power2.out',
      });
      if (border) gsap.to(border, { opacity: 1, duration: 0.3, ease: 'power2.out' });
    },
  });
}

export function mobileMenu(): void {
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const hamburger = document.querySelector<HTMLElement>('[data-mobile-hamburger]');
  const closeTriggers = document.querySelectorAll('[data-mobile-menu-close]');

  if (!menu || !hamburger) return;

  // Set initial state
  gsap.set(menu, { autoAlpha: 0, y: -24 });

  function openMenu(): void {
    toggleScroll(false);
    gsap.to(menu!, { display: 'block', autoAlpha: 1, duration: 0.4, y: 0, ease: 'power3.out' });
  }

  function closeMenu(): void {
    toggleScroll(true);
    gsap.to(menu!, { display: 'none', autoAlpha: 0, y: -24, duration: 0.2, ease: 'power3.out' });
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

export function dcMapHover(): void {
  const wrap = document.querySelector('[data-nav-dc-map]');
  if (!wrap) return;
  const map = wrap.querySelector('[data-map-el]');
  if (!map) return;
  const mapLabel = document.querySelector('[data-map-label="wrap"]');
  const mapLabelContent = document.querySelector('[data-map-label="content"]');

  let leaveTimer: ReturnType<typeof setTimeout>;
  let naturalMapW = 0;
  let naturalMapH = 0;
  let naturalMapLeft = 0;
  let naturalMapTop = 0;
  let measured = false;

  const locations: Record<string, LocationData> = {
    glomfjord: { x: 77, y: 14.3, scale: 5, label: 'Glomfjord', color: '#3B82F6' },
    narvik: { x: 82, y: 10.5, scale: 5, label: 'Narvik', color: '#3B82F6' },
    loughton: { x: 72.5, y: 41.5, scale: 4, label: 'Loughton', color: '#3B82F6' },
    texas: { x: 21.2, y: 65.5, scale: 3, label: 'Texas', color: '#3B82F6' },

    sines: { x: 68.1, y: 59, scale: 4, label: 'Sines', color: '#EC4899' },
    keflavik: { x: 61, y: 21.5, scale: 5, label: 'Keflavik', color: '#EC4899' },
    stavanger: { x: 76.7, y: 27.7, scale: 4, label: 'Stavanger', color: '#EC4899' },
    oslo: { x: 78.8, y: 29, scale: 4, label: 'Oslo', color: '#EC4899' },
    borealis: { x: 62, y: 16.8, scale: 4, label: 'Blönduós', color: '#EC4899' },
    slough: { x: 68.8, y: 42, scale: 4, label: 'Slough', color: '#EC4899' },
    northCarolina: { x: 31.5, y: 63, scale: 3, label: 'North Carolina', color: '#EC4899' },

    westVirginia: { x: 30.5, y: 60.5, scale: 3, label: 'West Virginia', color: '#34D399' },
  };

  gsap.set(map, { transformOrigin: '0% 0%' });
  gsap.set(mapLabel, { scale: 0 });

  function measureMap(): void {
    if (measured) return;
    const rect = map!.getBoundingClientRect();
    naturalMapW = rect.width;
    naturalMapH = rect.height;
    naturalMapLeft = rect.left;
    naturalMapTop = rect.top;
    measured = true;
  }

  function getTranslate(location: LocationData): { x: number; y: number } {
    const container = map!.parentElement!.getBoundingClientRect();
    const focusX = (location.x / 100) * naturalMapW;
    const focusY = (location.y / 100) * naturalMapH;
    const x = container.width / 2 - (naturalMapLeft - container.left) - focusX * location.scale;
    const y = container.height / 2 - (naturalMapTop - container.top) - focusY * location.scale;
    return { x, y };
  }

  document.querySelectorAll<HTMLElement>('[data-dc-location]').forEach((link) => {
    link.addEventListener('mouseenter', () => {
      const location = locations[link.dataset.dcLocation ?? ''];
      if (!location) return;

      if (mapLabelContent) mapLabelContent.textContent = location.label;
      measureMap();
      clearTimeout(leaveTimer);

      const { x, y } = getTranslate(location);

      gsap.to(map, {
        scale: location.scale,
        x,
        y,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: true,
        force3D: false,
      });
      gsap.to(mapLabel, {
        scale: 1,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: true,
        borderColor: location.color,
      });
    });

    link.addEventListener('mouseleave', () => {
      leaveTimer = setTimeout(() => {
        gsap.to(map, { scale: 1, x: 0, y: 0, duration: 0.3, ease: 'power3.out', overwrite: true });
      }, 60);

      gsap.to(mapLabel, { scale: 0, duration: 0.3, ease: 'power3.out', overwrite: true });
    });
  });

  window.addEventListener('resize', () => {
    measured = false;
  });
}

export function bannerClose(): void {
  const banner = document.querySelector<HTMLElement>('[data-header-banner]');
  if (!banner) return;

  const closedAt = localStorage.getItem('bannerClosedAt');
  const oneWeek = 7 * 24 * 60 * 60 * 1000;

  if (closedAt && Date.now() - Number(closedAt) < oneWeek) {
    banner.style.display = 'none';
    return;
  }

  const closeBtn = banner.querySelector('[data-close-btn]');
  if (!closeBtn) return;

  function closeBanner(e: Event): void {
    e.stopPropagation();
    e.preventDefault();
    banner!.style.display = 'none';
    localStorage.setItem('bannerClosedAt', String(Date.now()));
  }

  closeBtn.addEventListener('click', closeBanner, { capture: true });
}
