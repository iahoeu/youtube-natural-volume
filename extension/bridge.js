// The page world has no chrome.storage, so pass the settings on through the DOM.
// An exponent of 1 is YouTube's own linear behaviour, i.e. switched off.
async function publish() {
  const { enabled, exponent } = await chrome.storage.local.get(DEFAULTS);
  document.documentElement.dataset.naturalVolume = enabled ? exponent : 1;
  document.dispatchEvent(new Event('natural-volume-change'));
}

chrome.storage.onChanged.addListener(publish);
publish();
