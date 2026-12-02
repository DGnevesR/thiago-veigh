import { h, pad } from "../dom.js";
import { icons } from "../icons.js";
import { setState, subscribe } from "../state.js";
import { isPortrait, renderPhoto } from "./photo.js";
import { createSkyline, lightUp } from "./skyline.js";

const renderMedia = (phase) => {
  if (phase.media.image) return renderPhoto(phase.media, "chapter__media");

  const skyline = createSkyline({
    seed: phase.number * 7919,
    count: 10,
    litRatio: 0.05 + (phase.number - 1) * 0.1,
    accentRatio: phase.number >= 3 ? 0.015 + (phase.number - 3) * 0.012 : 0,
    className: "skyline--chapter",
    lit: false,
  });
  return h("div", { class: "chapter__media" }, h("div", { class: "chapter__frame" }, skyline));
};

const renderFigure = (figure) =>
  figure &&
  h(
    "p",
    { class: "chapter__figure" },
    h("strong", { class: "chapter__figure-value", text: figure.value }),
    h("span", { class: "chapter__figure-label", text: figure.label }),
  );

const renderList = (title, items) =>
  h(
    "div",
    {},
    h("h4", { class: "chapter__list-title caps", text: title }),
    h("ul", { class: "detail-list" }, items),
  );

const renderDetails = (phase, related) =>
  h(
    "div",
    { class: "chapter__details" },
    renderList(
      "Marcos",
      phase.highlights.map((item) => h("li", {}, h("span", { class: "detail-list__item", text: item }))),
    ),
    related.length > 0 &&
      renderList(
        "Lançamentos",
        related.map((release) =>
          h(
            "li",
            {},
            h(
              "a",
              { class: "detail-list__link", href: `#disco-${release.id}` },
              h("span", { text: release.title }),
              h("span", { class: "detail-list__meta", text: release.type }),
            ),
          ),
        ),
      ),
  );

const renderMore = (phase) => {
  if (!phase.paragraphs.length) return [];
  const bodyId = `${phase.id}-texto`;
  const body = h("div", { class: "chapter__more", id: bodyId, hidden: true }, phase.paragraphs.map((text) => h("p", { text })));
  const label = h("span", { text: "Ler capítulo completo" });
  const toggle = h(
    "button",
    { class: "text-link chapter__toggle", type: "button", "aria-expanded": "false", "aria-controls": bodyId },
    label,
    h("span", { html: icons.plus }),
  );
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    body.hidden = !open;
    label.textContent = open ? "Recolher capítulo" : "Ler capítulo completo";
  });
  return [body, toggle];
};

const renderChapter = (phase, related) =>
  h(
    "article",
    { class: "chapter", id: phase.id, "aria-labelledby": `${phase.id}-title` },
    h(
      "div",
      { class: "chapter__index" },
      h("span", { class: "chapter__number", "aria-hidden": "true", text: pad(phase.number) }),
      h("span", { class: "chapter__period caps", text: phase.period }),
    ),
    h(
      "div",
      { class: "chapter__content" },
      h(
        "header",
        { class: "chapter__heading" },
        h(
          "h3",
          { class: "chapter__title", id: `${phase.id}-title` },
          h("span", { class: "visually-hidden", text: `Capítulo ${phase.number}: ` }),
          h("span", { class: "chapter__title-text", text: phase.title }),
        ),
        h("p", { class: "chapter__subtitle", text: phase.subtitle }),
      ),
      h("p", { class: "chapter__summary", text: phase.summary }),
      renderFigure(phase.figure),
      h(
        "div",
        { class: `chapter__spread${phase.media.image && isPortrait(phase.media) ? " chapter__spread--portrait" : ""}` },
        renderMedia(phase),
        renderDetails(phase, related),
      ),
      ...renderMore(phase),
    ),
  );

export const renderChapters = (container, phases, releases) => {
  const chapters = phases.map((phase) => renderChapter(phase, releases.filter((release) => release.phaseId === phase.id)));
  container.append(...chapters);

  const entrance = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        if (target.classList.contains("skyline")) lightUp(target);
        else target.closest(".chapter").classList.add("is-entered");
        entrance.unobserve(target);
      });
    },
    { rootMargin: "0px 0px -15% 0px" },
  );

  const tracker = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (isIntersecting) setState({ activePhaseId: target.id });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );

  chapters.forEach((chapter) => {
    entrance.observe(chapter.querySelector(".chapter__title"));
    const skyline = chapter.querySelector(".skyline");
    if (skyline) entrance.observe(skyline);
    tracker.observe(chapter);
  });

  subscribe(({ activePhaseId }) => {
    chapters.forEach((chapter) => chapter.classList.toggle("is-active", chapter.id === activePhaseId));
  });
};
