import { el } from "../dom.js";
import { subscribe } from "../state.js";

export const renderPhaseNav = (container, phases) => {
  const items = phases.map((phase) => {
    const link = el("a", "phase-nav__item", `${phase.number}. ${phase.period}`);
    link.href = `#${phase.id}`;
    container.append(link);
    return { phase, link };
  });

  subscribe(({ activePhaseId }) => {
    items.forEach(({ phase, link }) => {
      const isActive = phase.id === activePhaseId;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.scrollIntoView({ block: "nearest", inline: "center" });
    });
  });
};
