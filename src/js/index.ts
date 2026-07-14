import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { headerSpacer } from './modules/headerSpacers';
import { accordion } from './modules/accordion';
import { popup } from './modules/popup';
import { anchorScroll } from './modules/anchorScroll';
import { mobileMenu } from './modules/mobileMenu';
import { copyUrl } from './modules/copyUrl';
import { listSectionDisplay } from './modules/listSectionDisplay';
import { styleHubspotSubmitButtons } from './modules/customHubspotStyles';

declare global {
  interface Window {
    FinsweetAttributes: [string, (instances: any[]) => void][];
  }
}

gsap.registerPlugin(ScrollTrigger);

window.Webflow ||= [];
window.Webflow.push(() => {
  headerSpacer();
  accordion();
  popup();
  anchorScroll();
  mobileMenu();
  copyUrl();
  listSectionDisplay();
  styleHubspotSubmitButtons();
});
