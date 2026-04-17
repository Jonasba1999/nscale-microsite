export function vaultAppDownload(): void {
  const UA = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(UA);
  const isAndroid = /Android/i.test(UA);

  const urls = {
    android: 'https://play.google.com/store/apps/details?id=com.vaultplatform.app&hl=en_GB',
    ios: 'https://apps.apple.com/gb/app/vault-platform/id1444463273',
  };

  const url = isIOS ? urls.ios : isAndroid ? urls.android : null;
  if (!url) return;

  document.querySelectorAll<HTMLElement>('[data-download-vault]').forEach((el) => {
    if (el.dataset.vaultDownloadBound) return;
    el.dataset.vaultDownloadBound = '1';

    el.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = url;
    });
  });
}
