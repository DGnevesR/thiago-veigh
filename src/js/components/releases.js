import { h, pad } from "../dom.js";
import { icons } from "../icons.js";

const filters = [
  { id: "todos", label: "Todos", match: () => true },
  { id: "albuns", label: "Álbuns e mixtapes", match: (release) => ["Álbum", "Mixtape"].includes(release.type) },
  { id: "singles", label: "Singles", match: (release) => release.type === "Single" },
  { id: "faixas", label: "Faixas", match: (release) => release.type === "Faixa" },
];

export const renderReleases = (container, releases, phases) => {
  const chapterNumber = new Map(phases.map((phase) => [phase.id, phase.number]));

  const previewImage = h("img", { class: "discs__preview-image", alt: "", decoding: "async" });
  const previewTitle = h("p", { class: "discs__preview-title" });
  const previewMeta = h("p", { class: "discs__preview-meta caps" });
  const preview = h("figure", { class: "discs__preview", "aria-hidden": "true" }, h("div", { class: "discs__preview-frame" }, previewImage), h("figcaption", {}, previewTitle, previewMeta));

  const show = (release) => {
    if (release.cover) previewImage.src = release.cover;
    previewImage.hidden = !release.cover;
    previewTitle.textContent = release.title;
    previewMeta.textContent = [release.type, release.year].filter(Boolean).join(" · ");
  };

  const rows = releases.map((release, index) => {
    const chapter = chapterNumber.get(release.phaseId);
    const link = h(
      "a",
      { class: "discs__row", href: `#${release.phaseId}`, id: `disco-${release.id}` },
      h("span", { class: "discs__index", text: pad(index + 1) }),
      release.cover ? h("img", { class: "discs__thumb", src: release.cover, alt: "", loading: "lazy", decoding: "async" }) : h("span", { class: "discs__thumb" }),
      h(
        "span",
        { class: "discs__text" },
        h("span", { class: "discs__meta caps", text: [release.type, release.year, chapter && `Capítulo ${pad(chapter)}`].filter(Boolean).join(" · ") }),
        h("span", { class: "discs__title", text: release.title }),
      ),
      h("span", { class: "discs__arrow", html: icons.arrowUpRight }),
    );
    link.addEventListener("pointerenter", () => show(release));
    link.addEventListener("focus", () => show(release));
    return { release, item: h("li", {}, link) };
  });

  const list = h("ol", { class: "discs__list" }, rows.map((row) => row.item));

  const tabs = filters.map((filter) => {
    const button = h("button", { class: "discs__tab caps", type: "button", "aria-pressed": "false", text: filter.label });
    button.addEventListener("click", () => apply(filter.id));
    return { filter, button };
  });

  function apply(id) {
    let first = null;
    tabs.forEach(({ filter, button }) => button.setAttribute("aria-pressed", String(filter.id === id)));
    const active = filters.find((filter) => filter.id === id);
    rows.forEach(({ release, item }) => {
      const visible = active.match(release);
      item.hidden = !visible;
      if (visible && !first) first = release;
    });
    if (first) show(first);
  }

  container.append(
    h("div", { class: "discs__tabs", role: "group", "aria-label": "Filtrar discografia" }, tabs.map((tab) => tab.button)),
    h("div", { class: "discs__layout" }, list, preview),
  );
  apply("todos");
};
