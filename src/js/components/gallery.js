import { h } from "../dom.js";
import { icons } from "../icons.js";


export const createLightbox = (photos) => {
  let current = 0;
  const image = h("img", { class: "lightbox__image", alt: "" });
  const counter = h("p", { class: "lightbox__counter caps", "aria-live": "polite" });
  const close = h("button", { class: "icon-button lightbox__close", type: "button", "aria-label": "Fechar", html: icons.plus });
  const previous = h("button", { class: "icon-button lightbox__nav lightbox__nav--previous", type: "button", "aria-label": "Foto anterior", html: icons.previous });
  const next = h("button", { class: "icon-button lightbox__nav lightbox__nav--next", type: "button", "aria-label": "Próxima foto", html: icons.next });
  const dialog = h("dialog", { class: "lightbox", "aria-label": "Galeria de fotos" }, close, previous, image, next, counter);

  const show = (index) => {
    current = (index + photos.length) % photos.length;
    image.src = photos[current].image;
    image.alt = photos[current].alt;
    counter.textContent = `${current + 1} / ${photos.length}`;
  };

  close.addEventListener("click", () => dialog.close());
  previous.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  return {
    dialog,
    open: (index) => {
      show(index);
      dialog.showModal();
    },
  };
};
