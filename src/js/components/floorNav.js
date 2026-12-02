import { h, pad, prefersReducedMotion } from "../dom.js";
import { subscribe } from "../state.js";

export const renderFloorNav = (container, phases) => {
  const list = h("ol", { class: "floor-nav__list" });
  const links = phases.map((phase) => {
    const link = h(
      "a",
      { class: "floor-nav__link", href: `#${phase.id}` },
      h("span", { class: "floor-nav__windows", "aria-hidden": "true" }, h("i"), h("i"), h("i")),
      h("span", { class: "floor-nav__number", text: pad(phase.number) }),
      h("span", { class: "floor-nav__label", text: phase.shortTitle }),
    );
    list.append(h("li", {}, link));
    return link;
  });

  container.append(
    h("p", { class: "floor-nav__cap caps", "aria-hidden": "true", text: "Mundo" }),
    list,
    h("p", { class: "floor-nav__cap floor-nav__cap--base caps", "aria-hidden": "true", text: "Itapevi" }),
  );

  subscribe(({ activePhaseId }) => {
    const activeIndex = phases.findIndex((phase) => phase.id === activePhaseId);
    links.forEach((link, index) => {
      link.classList.toggle("is-passed", index < activeIndex);
      if (index === activeIndex) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });

    const active = links[activeIndex];
    if (active && container.scrollWidth > container.clientWidth) {
      container.scrollTo({
        left: active.offsetLeft - container.clientWidth / 2 + active.offsetWidth / 2,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  });
};
