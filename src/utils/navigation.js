export function navigateTo(url) {
  if (url === window.location.pathname + window.location.search + window.location.hash) {
    return;
  }
  window.history.pushState(null, "", url);
  window.dispatchEvent(new Event("popstate"));
  window.dispatchEvent(new Event("mmtt:navigate"));
}
