import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { headerSpacer } from './modules/headerSpacers';
import {
  careerPositionFilters,
  careerPositionCount,
  selectFiltersOptions,
} from './modules/careerFilters';

import { accordion } from './modules/accordion';
import {
  desktopMenu,
  servicesHoverBg,
  headerScrollBg,
  mobileMenu,
  dcMapHover,
  bannerClose,
} from './modules/nav';
import { modelsSwiper } from './modules/modelsSwiper';
import { popup } from './modules/popup';
import { vaultAppDownload } from './modules/vaultAppDownload';
import { offeringSwiper } from './modules/offeringSwiper';
import { testimonialsSwiper } from './modules/testimonialsSwiper';
import { featuredBlogsSwiper } from './modules/featuredBlogsSwiper';
import { teamSwiper } from './modules/teamSwiper';
import { useCaseTabs } from './modules/useCaseTabs';
import { copyPageUrl } from './modules/copyPageUrl';
import { videoCardsExpand, videoCardsPlay } from './modules/videoCards';

declare global {
  interface Window {
    FinsweetAttributes: [string, (instances: any[]) => void][];
  }
}

gsap.registerPlugin(ScrollTrigger);

window.Webflow ||= [];
window.Webflow.push(() => {
  headerSpacer();
  careerPositionFilters();
  careerPositionCount();
  selectFiltersOptions();
  accordion();
  desktopMenu();
  servicesHoverBg();
  headerScrollBg();
  mobileMenu();
  dcMapHover();
  bannerClose();
  modelsSwiper();
  popup();
  vaultAppDownload();
  offeringSwiper();
  testimonialsSwiper();
  featuredBlogsSwiper();
  teamSwiper();
  useCaseTabs();
  copyPageUrl();
  videoCardsExpand();
  videoCardsPlay();
});
