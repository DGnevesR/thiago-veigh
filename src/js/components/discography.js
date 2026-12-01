import { el, mediaOrPlaceholder } from "../dom.js";

export const renderDiscography = (container, releases) => {
  releases.forEach((release) => {
    const card = el("a", "release-card reveal");
    card.href = `#${release.phaseId}`;

    const cover = el("div", "release-card__cover");
    cover.append(mediaOrPlaceholder(release.cover, release.title, release.title));

    const body = el("div", "release-card__body");
    body.append(
      el("h3", "release-card__title", release.title),
      el("p", "release-card__meta", [release.type, release.year].filter(Boolean).join(" · ")),
    );

    card.append(cover, body);
    container.append(card);
  });
};
