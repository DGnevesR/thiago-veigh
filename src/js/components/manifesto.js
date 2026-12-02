import { h, prefersReducedMotion } from "../dom.js";
import { addScene, passProgress } from "../scenes.js";

export const renderManifesto = (container, parts) => {
  const words = [];
  parts.forEach((part, index) => {
    part.text.split(" ").forEach((word) => {
      const span = h("span", { class: `manifesto__word${part.em ? " manifesto__word--em" : ""}`, text: word });
      words.push(span);
      container.append(span, " ");
    });
    if (index === 0) container.append(h("br"));
  });

  if (prefersReducedMotion()) {
    words.forEach((word) => word.classList.add("is-lit"));
    return;
  }

  addScene(() => {
    const progress = passProgress(container, 0.85, 0.25);
    const lit = Math.round(progress * words.length);
    words.forEach((word, index) => word.classList.toggle("is-lit", index < lit));
  });
};
