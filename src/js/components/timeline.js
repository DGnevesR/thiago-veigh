import { el, mediaOrPlaceholder } from "../dom.js";
import { getState, setState, subscribe } from "../state.js";

const buildCard = (phase) => {
  const card = el("article", "phase-card reveal");
  card.id = phase.id;
  card.dataset.phaseId = phase.id;

  card.append(
    el("p", "phase-card__period", `Fase ${phase.number} · ${phase.period}`),
    el("h3", "phase-card__title", phase.title),
    el("p", "phase-card__subtitle", phase.subtitle),
    el("p", null, phase.summary),
  );

  const tags = el("ul", "phase-card__tags");
  phase.highlights.forEach((tag) => tags.append(el("li", "phase-card__tag", tag)));
  card.append(tags);

  const details = el("div", "phase-card__details");
  const media = el("div", "phase-card__media");
  media.append(mediaOrPlaceholder(phase.media.image, phase.media.caption, phase.media.caption));
  details.append(media);
  phase.paragraphs.forEach((text) => details.append(el("p", null, text)));
  card.append(details);

  const toggle = el("button", "button phase-card__toggle", "Expandir capítulo");
  toggle.type = "button";
  toggle.addEventListener("click", () => {
    const isOpen = getState().openPhaseId === phase.id;
    setState({ openPhaseId: isOpen ? null : phase.id });
  });
  card.append(toggle);

  return { card, toggle };
};

export const renderTimeline = (container, phases) => {
  const progress = el("div", "timeline__progress");
  container.append(progress);

  const cards = phases.map((phase) => ({ phase, ...buildCard(phase) }));
  cards.forEach(({ card }) => container.append(card));

  subscribe(({ openPhaseId, activePhaseId }) => {
    cards.forEach(({ phase, card, toggle }) => {
      const isOpen = phase.id === openPhaseId;
      card.classList.toggle("is-open", isOpen);
      card.classList.toggle("is-active", phase.id === activePhaseId);
      toggle.textContent = isOpen ? "Recolher capítulo" : "Expandir capítulo";
    });
  });

  const updateProgress = () => {
    const rect = container.getBoundingClientRect();
    const viewport = window.innerHeight;
    const ratio = Math.min(1, Math.max(0, (viewport * 0.5 - rect.top) / rect.height));
    progress.style.height = `${ratio * 100}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setState({ activePhaseId: entry.target.dataset.phaseId });
      });
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );
  cards.forEach(({ card }) => observer.observe(card));
};
