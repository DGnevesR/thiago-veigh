import { el } from "../dom.js";

const labels = [
  ["spotify", "Spotify"],
  ["appleMusic", "Apple Music"],
  ["youtube", "YouTube"],
  ["instagram", "Instagram"],
];

export const renderFooter = (container, links) => {
  const list = el("ul", "footer__links");
  labels.forEach(([key, label]) => {
    const item = el("li");
    const anchor = el("a", "footer__link", label);
    anchor.href = links[key];
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    item.append(anchor);
    list.append(item);
  });
  container.append(list, el("p", null, `© ${new Date().getFullYear()} Supernova Entertainment. Todos os direitos reservados.`));
};
