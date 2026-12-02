import { phases } from "./data/phases.js";
import { releases, startTrack, tracks } from "./data/discography.js";
import { gallery, heroPortrait, timeline, linkGroups, manifesto, marquee, streamingLinks } from "./data/site.js";
import { renderMarquee } from "./components/marquee.js";
import { renderManifesto } from "./components/manifesto.js";
import { renderMiniPlayer } from "./components/miniPlayer.js";
import { createLightbox } from "./components/gallery.js";
import { renderTimeline } from "./components/timeline.js";
import { initHeader } from "./components/header.js";
import { fitWordmark, initHero } from "./components/hero.js";
import { renderFloorNav } from "./components/floorNav.js";
import { renderChapters } from "./components/chapters.js";
import { renderReleases } from "./components/releases.js";
import { renderPlatforms, renderFooterLinks } from "./components/links.js";
import { renderTurntablePlayer } from "./components/turntablePlayer.js";

const byId = (id) => document.getElementById(id);

initHero({ portraitSlot: byId("heroPortrait"), creditSlot: byId("heroCredit"), wordmark: byId("heroWordmark"), portrait: heroPortrait });
renderMarquee(byId("marquee"), byId("marqueeRows"), byId("marqueePhoto"), marquee);
renderManifesto(byId("manifesto"), manifesto);
renderFloorNav(byId("floorNav"), phases);
renderChapters(byId("chapters"), phases, releases);
renderTimeline(byId("galeria"), byId("timeline"), timeline);
const lightbox = createLightbox(gallery);
document.body.append(lightbox.dialog);
byId("openGallery").addEventListener("click", () => lightbox.open(0));
renderReleases(byId("releases"), releases, phases);
const player = renderTurntablePlayer(byId("turntablePlayer"), tracks, {
  start: Math.max(0, tracks.findIndex((track) => track.title === startTrack)),
  modelUrl: "assets/3d/turntable.glb",
  poster: "assets/3d/turntable-poster.jpg",
});
renderMiniPlayer(byId("miniPlayer"), byId("turntablePlayer"), player, { hero: byId("inicio"), listen: byId("ouca"), footer: byId("contato") });
renderPlatforms(byId("platforms"), streamingLinks);
renderFooterLinks(byId("footerLinks"), linkGroups);
initHeader(byId("siteHeader"));
fitWordmark(byId("footerMark"));
byId("year").textContent = new Date().getFullYear();
