import {
  careerPositionFilters,
  careerPositionCount,
  selectFiltersOptions,
} from './modules/careerFilters';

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
});
