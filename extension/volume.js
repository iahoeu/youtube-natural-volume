(() => {
  const native = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
  const requested = new WeakMap(); // the value YouTube asked for, per media element

  // Until bridge.js delivers the settings, use the default exponent.
  const exponent = () => Number(document.documentElement.dataset.naturalVolume) || 3;

  // The curve is computed from the slider only. YouTube multiplies the slider by
  // its loudness normalization, and that factor has to stay as it is.
  function apply(el) {
    const raw = requested.get(el);
    if (raw === undefined) return;
    const percent = el.closest('.html5-video-player')?.getVolume?.();
    const slider = Number.isFinite(percent) ? percent / 100 : raw;
    const target = Math.min(1, raw * slider ** (exponent() - 1));
    if (Math.abs(native.get.call(el) - target) > 1e-4) native.set.call(el, target);
  }

  Object.defineProperty(HTMLMediaElement.prototype, 'volume', {
    configurable: true,
    enumerable: native.enumerable,
    get() {
      return requested.has(this) ? requested.get(this) : native.get.call(this);
    },
    set(value) {
      const v = Number(value);
      if (!(v >= 0 && v <= 1)) {
        native.set.call(this, value); // let the browser throw its usual error
        return;
      }
      requested.set(this, v);
      apply(this);
      // The player may update its slider value only after setting the element.
      setTimeout(() => apply(this), 0);
    },
  });

  document.addEventListener('volumechange', (e) => apply(e.target), true);
  document.addEventListener('natural-volume-change', () => {
    document.querySelectorAll('video, audio').forEach(apply);
  });
})();
