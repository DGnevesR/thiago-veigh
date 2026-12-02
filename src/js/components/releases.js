import { h, pad, prefersReducedMotion } from "../dom.js";

const filters = [
  { id: "todos", label: "Todos", match: () => true },
  { id: "albuns", label: "Álbuns e mixtapes", match: (release) => ["Álbum", "Mixtape"].includes(release.type) },
  { id: "singles", label: "Singles", match: (release) => release.type === "Single" },
  { id: "faixas", label: "Faixas", match: (release) => release.type === "Faixa" },
];

export const renderReleases = (container, releases, phases) => {
  const previewFrame = h("div", { class: "discs__preview-frame" });
  const previewTitle = h("p", { class: "discs__preview-title" });
  const previewMeta = h("p", { class: "discs__preview-meta caps" });
  const previewCaption = h("figcaption", { class: "discs__preview-caption" }, previewTitle, previewMeta);
  const preview = h("figure", { class: "discs__preview", "aria-live": "polite" }, previewFrame, previewCaption);

  let shownId = null;
  let flip = 0;

  const show = (release, animate = true) => {
    if (shownId === release.id) return;
    shownId = release.id;
    const incoming = release.cover
      ? h("img", { class: "discs__layer", src: release.cover, alt: `Capa de ${release.title}`, decoding: "async" })
      : h("div", { class: `discs__layer discs__layer--blank release__cover--${release.coverTone}` }, h("span", { text: release.title }));
    const outgoing = [...previewFrame.children];
    flip += 1;
    incoming.style.zIndex = String(flip);
    previewFrame.append(incoming);
    const reveal = () => {
      incoming.classList.add("is-in");
      outgoing.forEach((layer) => layer.classList.add("is-out"));
      setTimeout(() => outgoing.forEach((layer) => layer.remove()), 900);
    };
    if (animate && !prefersReducedMotion()) requestAnimationFrame(() => requestAnimationFrame(reveal));
    else {
      incoming.classList.add("is-in", "is-instant");
      outgoing.forEach((layer) => layer.remove());
    }
    previewCaption.classList.remove("is-swapping");
    void previewCaption.offsetWidth;
    previewCaption.classList.add("is-swapping");
    previewTitle.textContent = release.title;
    previewMeta.textContent = [release.type, release.year].filter(Boolean).join(" · ");
    rows.forEach(({ release: item, button }) => {
      if (item.id === release.id) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  };

  const rows = releases.map((release, index) => {
    const button = h(
      "button",
      { class: "discs__row", type: "button", id: `disco-${release.id}`, "aria-label": `Mostrar capa de ${release.title}` },
      h("span", { class: "discs__index", text: pad(index + 1) }),
      release.cover ? h("img", { class: "discs__thumb", src: release.cover, alt: "", loading: "lazy", decoding: "async" }) : h("span", { class: "discs__thumb" }),
      h(
        "span",
        { class: "discs__text" },
        h("span", { class: "discs__meta caps", text: [release.type, release.year].filter(Boolean).join(" · ") }),
        h("span", { class: "discs__title", text: release.title }),
      ),
      h("span", { class: "discs__marker", "aria-hidden": "true" }),
    );
    button.addEventListener("click", () => show(release));
    return { release, button, item: h("li", {}, button) };
  });

  const list = h("ol", { class: "discs__list" }, rows.map((row) => row.item));

  const tabs = filters.map((filter) => {
    const button = h("button", { class: "discs__tab caps", type: "button", "aria-pressed": "false", text: filter.label });
    button.addEventListener("click", () => apply(filter.id));
    return { filter, button };
  });

  function apply(id) {
    let first = null;
    const animate = shownId !== null;
    tabs.forEach(({ filter, button }) => button.setAttribute("aria-pressed", String(filter.id === id)));
    const active = filters.find((filter) => filter.id === id);
    rows.forEach(({ release, item }) => {
      const visible = active.match(release);
      item.hidden = !visible;
      if (visible && !first) first = release;
    });
    if (first) show(first, animate);
  }

  container.append(
    h("div", { class: "discs__tabs", role: "group", "aria-label": "Filtrar discografia" }, tabs.map((tab) => tab.button)),
    h("div", { class: "discs__layout" }, list, preview),
  );
  apply("todos");
};
