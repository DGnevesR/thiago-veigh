import { h, prefersReducedMotion } from "../dom.js";
import { addScene, pinnedProgress } from "../scenes.js";

export const renderMarquee = (section, rowsSlot, photoSlot, { rows, photo }) => {
  const lines = rows.map((row) => {
    const text = Array.from({ length: 4 }, () => row.text).join("  ·  ");
    const line = h("p", { class: `marquee__row${row.serif ? " marquee__row--serif" : ""}`, text: `${text}  ·  ` });
    rowsSlot.append(line);
    return { line, direction: row.direction };
  });

  const image = h("img", { src: photo.image, alt: photo.alt, decoding: "async" });
  photoSlot.append(image);

  if (prefersReducedMotion()) return;

  addScene(() => {
    const progress = pinnedProgress(section);
    lines.forEach(({ line, direction }) => {
      const travel = line.scrollWidth * 0.25;
      const x = direction < 0 ? -travel * progress : -travel * (1 - progress);
      line.style.transform = `translate3d(${x}px, 0, 0)`;
    });
    const scale = 0.42 + 0.58 * Math.min(1, progress * 1.25);
    photoSlot.style.transform = `scale(${scale})`;
    photoSlot.style.setProperty("--shade", String(Math.max(0, 0.45 - progress)));
  });
};
