const enabled = document.getElementById('enabled');
const exponent = document.getElementById('exponent');
const lang = chrome.i18n.getUILanguage();

document.documentElement.lang = lang;
document.title = chrome.i18n.getMessage('name');
for (const el of document.querySelectorAll('[data-i18n]')) {
  el.textContent = chrome.i18n.getMessage(el.dataset.i18n);
}

function render() {
  const n = Number(exponent.value);
  const decibels = Math.round(20 * n * Math.log10(2));
  document.getElementById('settings').disabled = !enabled.checked;
  document.getElementById('value').textContent = n.toLocaleString(lang);
  document.getElementById('hint').textContent = chrome.i18n.getMessage('hint', String(decibels));
}

function save() {
  render();
  chrome.storage.local.set({ enabled: enabled.checked, exponent: Number(exponent.value) });
}

chrome.storage.local.get(DEFAULTS).then((settings) => {
  enabled.checked = settings.enabled;
  exponent.value = settings.exponent;
  render();
  enabled.addEventListener('change', save);
  exponent.addEventListener('input', save);
});
