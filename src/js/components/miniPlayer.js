import { h } from "../dom.js";
import { icons } from "../icons.js";

export const renderMiniPlayer = (container, playerRoot, controls, { hero, listen, footer }) => {
  if (!controls) return;

  const cover = h("img", { class: "mini-player__cover", alt: "" });
  const label = h("p", { class: "mini-player__label caps", text: "Ouça agora" });
  const title = h("p", { class: "mini-player__title" });
  const open = h("a", { class: "mini-player__info", href: "#ouca" }, label, title);
  const toggle = h("button", { class: "icon-button mini-player__toggle", type: "button", "aria-label": "Tocar", html: icons.play });
  const next = h("button", { class: "icon-button", type: "button", "aria-label": "Próxima música", html: icons.next });
  container.append(cover, open, toggle, next);

  toggle.addEventListener("click", () => controls.toggle());
  next.addEventListener("click", () => controls.next());

  const update = (detail) => {
    cover.src = detail.track.cover;
    title.textContent = detail.track.title;
    label.textContent = detail.playing ? "Tocando agora" : "Ouça agora";
    toggle.innerHTML = detail.playing ? icons.pause : icons.play;
    toggle.setAttribute("aria-label", detail.playing ? "Pausar" : "Tocar");
    container.classList.toggle("is-playing", detail.playing);
  };
  update(controls.state());
  playerRoot.addEventListener("player:change", ({ detail }) => update(detail));

  let heroVisible = true;
  let listenVisible = false;
  let footerVisible = false;
  const sync = () => {
    const show = !heroVisible && !listenVisible && !footerVisible;
    container.hidden = false;
    container.classList.toggle("is-visible", show);
    container.inert = !show;
  };

  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    sync();
  }).observe(hero);
  new IntersectionObserver(([entry]) => {
    listenVisible = entry.isIntersecting;
    sync();
  }, { rootMargin: "-20% 0px -20% 0px" }).observe(listen);
  new IntersectionObserver(([entry]) => {
    footerVisible = entry.isIntersecting;
    sync();
  }).observe(footer);
};
