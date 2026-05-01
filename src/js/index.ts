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

declare global {
  interface Window {
    FinsweetAttributes: [string, (instances: any[]) => void][];
  }
}

window.Webflow ||= [];
window.Webflow.push(() => {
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
});
