export function styleHubspotSubmitButtons(): void {
  const wrappers = document.querySelectorAll<HTMLElement>('[data-style-hubspot]');

  wrappers.forEach((wrapper) => {
    // In case it's somehow already there
    const existingButton = wrapper.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (existingButton) {
      existingButton.classList.add('button');
      return;
    }

    // Watch for the button being added dynamically
    const observer = new MutationObserver((_mutations, obs) => {
      const button = wrapper.querySelector<HTMLButtonElement>('button[type="submit"]');
      if (button) {
        button.classList.add('button');
        obs.disconnect();
      }
    });

    observer.observe(wrapper, { childList: true, subtree: true });
  });
}
