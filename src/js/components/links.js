import { h, linkProps } from "../dom.js";
import { icons } from "../icons.js";

export const renderPlatforms = (container, items) => {
  container.append(
    ...items.map((item) =>
      h(
        "li",
        {},
        h("a", { class: "platform-link", ...linkProps(item.href) }, h("span", { text: item.label }), h("span", { html: icons.arrowUpRight })),
      ),
    ),
  );
};

export const renderFooterLinks = (container, groups) => {
  container.append(
    ...groups.map((group) =>
      h(
        "div",
        { class: "footer-group" },
        h("h2", { class: "footer-group__title caps", text: group.title }),
        h(
          "ul",
          { class: "footer-group__list" },
          group.items.map((item) => h("li", {}, h("a", { class: "footer-group__link", ...linkProps(item.href), text: item.label }))),
        ),
      ),
    ),
  );
};
