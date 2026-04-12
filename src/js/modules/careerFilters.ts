export function careerPositionFilters(): void {
  const positions = document.querySelectorAll<HTMLElement>('[data-position]');

  if (!positions.length) return;

  window.FinsweetAttributes ||= [];
  window.FinsweetAttributes.push([
    'list',
    (listInstances) => {
      const listInstance = listInstances[0];

      listInstance.addHook('filter', (items: any) => {
        const filters = listInstance.filters.value.groups?.[0]?.conditions ?? [];

        const locationFilter =
          filters.find((filter: any) => filter.fieldKey === 'location')?.value ?? '';

        const searchFilter =
          filters.find((filter: any) => filter.fieldKey === 'title')?.value ?? '';

        positions.forEach((position) => {
          const locationString =
            position.querySelector('[fs-list-field="location"]')?.textContent.trim() ?? '';

          const titleString =
            position.querySelector('[fs-list-field="title"]')?.textContent.trim() ?? '';

          const locationsArray = locationString.split(';');

          const matchesLocation =
            !locationFilter ||
            locationsArray.some((location) => location.trim() === locationFilter);

          const matchesSearch =
            !searchFilter || titleString.toLowerCase().includes(searchFilter.toLowerCase());

          if (matchesLocation && matchesSearch) {
            position.classList.remove('hidden');
            position.dataset.position = 'visible';
          } else {
            position.classList.add('hidden');
            position.dataset.position = 'hidden';
          }
        });

        return items.filter((item: any) => {
          const visiblePositions = item.element.querySelectorAll(
            '[data-position="visible"]'
          ).length;
          return visiblePositions > 0;
        });
      });

      listInstance.addHook('afterRender', () => {
        careerPositionCount();
      });
    },
  ]);
}

export function careerPositionCount(): void {
  const departments = document.querySelectorAll<HTMLElement>('[data-greenhouse-department]');

  if (!departments.length) return;

  departments.forEach((department) => {
    const countEl = department.querySelector<HTMLElement>('[data-count-el]');

    if (!countEl) return;

    const count = department.querySelectorAll<HTMLElement>('[data-position="visible"]').length;

    countEl.textContent = String(count);
  });
}

export function selectFiltersOptions(): void {
  const departmentFilter = document.querySelector<HTMLSelectElement>(
    '[data-career-filter="department"]'
  );
  const locationFilter = document.querySelector<HTMLSelectElement>(
    '[data-career-filter="location"]'
  );

  function addOption(selectField: HTMLSelectElement, value: string): void {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;

    selectField.appendChild(option);
  }

  // Add department options
  if (departmentFilter) {
    const departments = document.querySelectorAll<HTMLElement>('[data-career-department]');

    if (!departments.length) return;

    const departmentOptions: string[] = [];

    departments.forEach((department) => {
      departmentOptions.push(department.textContent);
    });

    // Add options
    departmentOptions.forEach((value) => {
      addOption(departmentFilter, value);
    });
  }

  // Add location options
  if (locationFilter) {
    const locations = document.querySelectorAll<HTMLElement>('[data-career-location]');

    if (!locations.length) return;

    const locationOptions: string[] = [];

    locations.forEach((location) => {
      const locationValues = location.textContent.split(';');

      locationValues.forEach((value) => {
        if (value.trim()) locationOptions.push(value.trim());
      });
    });

    const uniqueLocationOptions = [...new Set(locationOptions)];

    // Add options
    uniqueLocationOptions.sort().forEach((value) => {
      addOption(locationFilter, value);
    });
  }
}
