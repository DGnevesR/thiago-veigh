import { h } from "../dom.js";

const observer =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            target.classList.add("is-revealed");
            observer.unobserve(target);
          });
        },
        { rootMargin: "0px 0px -10% 0px" },
      )
    : null;

export const isPortrait = (media) => {
  const [width, height] = (media.ratio ?? "16 / 9").split("/").map(Number);
  return height > width;
};

export const renderPhoto = (media, className) => {
  const frame = h(
    "div",
    { class: "photo", style: `--ratio: ${media.ratio ?? "16 / 9"}; --position: ${media.position ?? "50% 50%"}` },
    h("img", { src: media.image, alt: media.alt, loading: "lazy", decoding: "async" }),
  );
  if (observer) observer.observe(frame);
  else frame.classList.add("is-revealed");

  return h("figure", { class: className }, frame, media.caption && h("figcaption", { class: "photo__caption", text: media.caption }));
};
