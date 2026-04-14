import {
  careerPositionFilters,
  careerPositionCount,
  selectFiltersOptions,
} from './modules/careerFilters';

import { accordion } from './modules/accordion';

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
});
