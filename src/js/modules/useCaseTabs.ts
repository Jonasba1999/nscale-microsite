import gsap from 'gsap';

interface TabElement {
  trigger: HTMLElement;
  tabContent: HTMLElement;
}

type TabsMap = Record<string, TabElement>;

export function useCaseTabs(): void {
  const sections = document.querySelectorAll<HTMLElement>('[data-use-case-tabs]');

  if (!sections.length) return;

  sections.forEach((section) => {
    const triggers = section.querySelectorAll<HTMLElement>('[data-tab-trigger]');

    if (!triggers.length) return;

    const mm = gsap.matchMedia();

    mm.add('(max-width: 767px)', () => {
      let activeName: string | null = null;
      const tabsMap = getTabsMap(section, triggers);

      const handlers = new Map<HTMLElement, () => void>();

      triggers.forEach((trigger) => {
        const handler = () => {
          const name = trigger.dataset.tabTrigger;
          if (!name || activeName === name) return;

          toggleTab(name, tabsMap, activeName);
          activeName = name;
        };

        handlers.set(trigger, handler);
        trigger.addEventListener('click', handler);
      });

      // Init first active tab
      const firstTab = Object.keys(tabsMap)[0];
      if (firstTab) {
        toggleTab(firstTab, tabsMap, activeName);
        activeName = firstTab;
      }

      // Cleanup when leaving the breakpoint
      return () => {
        handlers.forEach((handler, trigger) => {
          trigger.removeEventListener('click', handler);
          trigger.classList.remove('is-active');
        });

        Object.values(tabsMap).forEach(({ tabContent }) => {
          gsap.killTweensOf(tabContent);
          gsap.set(tabContent, { clearProps: 'all' });
        });
      };
    });
  });
}

function getTabsMap(section: HTMLElement, triggers: NodeListOf<HTMLElement>): TabsMap {
  const tabsMap: TabsMap = {};

  triggers.forEach((trigger) => {
    const name = trigger.dataset.tabTrigger;
    if (!name) return;

    const tabContent = section.querySelector<HTMLElement>(`[data-tab="${name}"]`);
    if (!tabContent) return;

    gsap.set(tabContent, {
      autoAlpha: 0,
      position: 'absolute',
      y: 32,
    });

    tabsMap[name] = { trigger, tabContent };
  });

  return tabsMap;
}

function toggleTab(name: string, tabsMap: TabsMap, activeName: string | null): void {
  if (activeName) {
    gsap.killTweensOf(tabsMap[activeName].tabContent);
    gsap.set(tabsMap[activeName].tabContent, { autoAlpha: 0, position: 'absolute', y: 32 });
    tabsMap[activeName].trigger.classList.remove('is-active');
  }

  const { tabContent, trigger } = tabsMap[name];
  gsap.killTweensOf(tabContent);
  gsap.set(tabContent, { position: 'relative' });
  gsap.to(tabContent, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' });
  trigger.classList.add('is-active');
}
