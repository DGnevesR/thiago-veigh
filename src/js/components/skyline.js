import { h, prefersReducedMotion } from "../dom.js";

const createRandom = (seed) => {
  let value = seed % 2147483647 || 1;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
};

const generateBuildings = (random, count) =>
  Array.from({ length: count }, () => [2 + Math.floor(random() * 4), 3 + Math.floor(random() * 8)]);

export const lightUp = (skyline, { instant = false } = {}) => {
  const immediate = instant || prefersReducedMotion();
  skyline.querySelectorAll("[data-light]").forEach((windowEl) => {
    windowEl.style.transitionDelay = immediate ? "0ms" : `${Math.round(Math.random() * 1200)}ms`;
    windowEl.classList.add(windowEl.dataset.light === "accent" ? "is-accent" : "is-lit");
  });
};

export const createSkyline = ({ seed, buildings, count = 6, litRatio = 0.3, accentRatio = 0, className = "", lit = true }) => {
  const random = createRandom(seed);
  const plan = buildings ?? generateBuildings(random, count);
  const skyline = h("div", { class: `skyline ${className}`.trim(), "aria-hidden": "true" });

  plan.forEach(([columns, rows]) => {
    const building = h("div", { class: "building", style: `--columns: ${columns}` });
    for (let index = 0; index < columns * rows; index += 1) {
      const roll = random();
      const windowEl = h("span", { class: "building__window" });
      if (roll < accentRatio) windowEl.dataset.light = "accent";
      else if (roll < accentRatio + litRatio) windowEl.dataset.light = "lit";
      building.append(windowEl);
    }
    skyline.append(building);
  });

  if (lit) lightUp(skyline, { instant: true });
  return skyline;
};
