import { h, pad, prefersReducedMotion } from "../dom.js";
import { addScene, pinnedProgress } from "../scenes.js";

const clamp01 = (value) => Math.min(1, Math.max(0, value));

const renderEvent = (event, index, total) =>
  h(
    "li",
    { class: "chrono__event" },
    h(
      "figure",
      { class: "chrono__media" },
      h("div", { class: "chrono__frame" }, h("img", { src: event.image, alt: event.alt, loading: "lazy", decoding: "async", draggable: "false" })),
      event.credit && h("figcaption", { class: "chrono__credit", text: event.credit }),
    ),
    h(
      "div",
      { class: "chrono__body" },
      h("p", { class: "chrono__count caps", text: `${pad(index + 1)} / ${pad(total)}` }),
      h("p", { class: "chrono__date", text: event.date }),
      h("h3", { class: "chrono__title", text: event.title }),
      event.place && h("p", { class: "chrono__place caps", text: event.place }),
      h("p", { class: "chrono__text", text: event.text }),
    ),
    h("span", { class: "chrono__dot", "aria-hidden": "true" }),
  );

export const renderTimeline = (section, container, events) => {
  const track = h("ol", { class: "chrono__track" }, events.map((event, index) => renderEvent(event, index, events.length)));
  const rail = h("div", { class: "chrono__rail", "aria-hidden": "true" }, h("span", { class: "chrono__rail-fill" }));
  container.append(rail, track);

  const nodes = [...track.children];
  const fill = rail.firstElementChild;
  const pinned = window.matchMedia("(min-width: 48.01rem)");
  const reduced = prefersReducedMotion();
  let distance = 0;

  const measure = () => {
    const usePin = pinned.matches && !reduced;
    section.classList.toggle("is-pinned", usePin);
    if (!usePin) {
      section.style.height = "";
      track.style.transform = "";
      distance = 0;
      return;
    }
    distance = Math.max(0, track.scrollWidth - container.clientWidth);
    section.style.height = `${window.innerHeight + distance * 0.55}px`;
  };

  const focusOn = (center) => {
    nodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      const offset = Math.abs(rect.left + rect.width / 2 - center) / (rect.width * 0.9);
      const t = reduced ? 1 : clamp01(1 - offset);
      node.style.setProperty("--t", t.toFixed(3));
      node.classList.toggle("is-current", t > 0.6);
    });
  };

  measure();
  pinned.addEventListener("change", measure);
  window.addEventListener("resize", measure);
  track.querySelectorAll("img").forEach((img) => img.addEventListener("load", measure, { once: true }));

  addScene(() => {
    const viewport = container.getBoundingClientRect();
    if (distance) {
      const progress = pinnedProgress(section);
      track.style.transform = `translate3d(${-distance * progress}px, 0, 0)`;
      fill.style.transform = `scaleX(${progress})`;
    } else {
      const max = container.scrollWidth - container.clientWidth;
      fill.style.transform = `scaleX(${max > 0 ? container.scrollLeft / max : 0})`;
    }
    focusOn(viewport.left + viewport.width / 2);
  });

  container.addEventListener(
    "scroll",
    () => {
      const viewport = container.getBoundingClientRect();
      const max = container.scrollWidth - container.clientWidth;
      fill.style.transform = `scaleX(${max > 0 ? container.scrollLeft / max : 0})`;
      focusOn(viewport.left + viewport.width / 2);
    },
    { passive: true },
  );
};
