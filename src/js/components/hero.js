import { initPortraitReveal } from "./portraitReveal.js";

const fitWordmark = (wordmark) => {
  const text = wordmark.querySelector(".hero__wordmark-text");
  let lastWidth = 0;

  const fit = (force = false) => {
    const available = wordmark.clientWidth;
    if (!force && available === lastWidth) return;
    lastWidth = available;
    wordmark.style.fontSize = "100px";
    const natural = text.offsetWidth;
    if (natural) wordmark.style.fontSize = `${(100 * available) / natural}px`;
  };

  fit(true);
  document.fonts?.ready.then(() => fit(true));
  let frame = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => fit());
  });
};

export const initHero = ({ portraitSlot, creditSlot, wordmark, portrait }) => {
  initPortraitReveal(portraitSlot, portrait);
  if (portrait.credit) creditSlot.textContent = `Foto: ${portrait.credit}`;
  fitWordmark(wordmark);
};
