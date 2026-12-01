import { phases } from "./data/phases.js";
import { releases, tracks, links } from "./data/discography.js";
import { renderPhaseNav } from "./components/phaseNav.js";
import { renderTimeline } from "./components/timeline.js";
import { renderDiscography } from "./components/discography.js";
import { renderPlayer } from "./components/player.js";
import { renderFooter } from "./components/footer.js";

renderPhaseNav(document.getElementById("phaseNav"), phases);
renderTimeline(document.getElementById("timeline"), phases);
renderDiscography(document.getElementById("releaseGrid"), releases);
renderPlayer(document.getElementById("player-root"), tracks);
renderFooter(document.getElementById("footer"), links);

const progressBar = document.getElementById("scrollProgress");
window.addEventListener(
  "scroll",
  () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  },
  { passive: true },
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((node) => revealObserver.observe(node));
