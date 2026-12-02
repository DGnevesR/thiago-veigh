import { h, linkProps, pad, prefersReducedMotion } from "../dom.js";
import { icons } from "../icons.js";

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds)) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

const supportsWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
};

export const renderTurntablePlayer = (root, tracks, { start = 0, modelUrl, poster }) => {
  if (!tracks.length) return null;
  const count = tracks.length;
  const audio = new Audio();
  audio.preload = "none";
  let active = Math.min(Math.max(start, 0), count - 1);
  let wantsPlay = false;
  let scene = null;
  let busy = false;
  let queued = null;

  const posterImage = h("img", { class: "turntable__poster", src: poster, alt: "" });
  const loading = h("p", { class: "turntable__loading caps", text: "Montando o toca-discos…" });
  const stage = h("div", { class: "turntable", role: "img", "aria-label": "Toca-discos 3D com o disco da música selecionada" }, posterImage, loading);

  const status = h("p", { class: "now__status caps", "aria-live": "polite" });
  const title = h("h3", { class: "now__title" });
  const meta = h("p", { class: "now__meta" });
  const credits = h("p", { class: "now__credits" });
  const fill = h("span", { class: "now__fill" });
  const seek = h("input", { class: "now__seek-input", type: "range", min: "0", max: "100", step: "0.1", value: "0", "aria-label": "Posição da prévia" });
  const elapsed = h("span", { class: "now__time", text: "0:00" });
  const total = h("span", { class: "now__time", text: "0:30" });
  const previous = h("button", { class: "icon-button", type: "button", "aria-label": "Disco anterior", html: icons.previous });
  const toggle = h("button", { class: "icon-button icon-button--primary", type: "button", "aria-label": "Tocar", html: icons.play });
  const next = h("button", { class: "icon-button", type: "button", "aria-label": "Próximo disco", html: icons.next });
  const link = h("a", { class: "text-link now__link" }, h("span", { text: "Ouvir completa na Apple Music" }), h("span", { html: icons.arrowUpRight }));

  const crateButtons = tracks.map((track, index) =>
    h(
      "button",
      { class: "crate__record", type: "button", "aria-label": `Colocar ${track.title} no toca-discos`, onClick: () => goTo(index, true) },
      h("img", { src: track.cover, alt: "", loading: "lazy", decoding: "async" }),
      h("span", { class: "crate__rank", text: pad(track.rank ?? index + 1) }),
      h("span", { class: "crate__title", text: track.title }),
    ),
  );

  root.append(
    stage,
    h(
      "div",
      { class: "now container" },
      h("div", { class: "now__info" }, status, title, meta, credits),
      h("div", { class: "now__controls" }, previous, toggle, next),
      h("div", { class: "now__progress" }, elapsed, h("div", { class: "now__seek" }, h("span", { class: "now__line" }, fill), seek), total),
      link,
    ),
    h("div", { class: "crate container" }, h("p", { class: "crate__label caps", text: "Escolha um disco" }), h("ol", { class: "crate__list" }, crateButtons.map((button) => h("li", {}, button)))),
  );

  const announce = () => {
    root.dispatchEvent(new CustomEvent("player:change", { detail: { track: tracks[active], playing: !audio.paused } }));
  };

  const setPlaying = (playing) => {
    toggle.innerHTML = playing ? icons.pause : icons.play;
    toggle.setAttribute("aria-label", playing ? "Pausar" : "Tocar");
    root.classList.toggle("is-playing", playing);
    announce();
  };

  const describe = (track) => (track.rank ? `Nº ${track.rank} · ${track.streams} de streams no Spotify` : `Prévia de 30s · faixa completa ${track.duration}`);

  const showTrack = (index) => {
    const track = tracks[index];
    title.textContent = track.title;
    meta.textContent = [track.album, track.year].filter(Boolean).join(" · ");
    credits.textContent = track.featuring ? `Part. ${track.featuring}` : track.credits;
    status.textContent = describe(track);
    link.setAttribute("href", track.link);
    Object.entries(linkProps(track.link)).forEach(([key, value]) => link.setAttribute(key, value));
    fill.style.transform = "scaleX(0)";
    seek.value = "0";
    elapsed.textContent = "0:00";
    total.textContent = "0:30";
    crateButtons.forEach((button, position) => {
      if (position === index) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  };

  const play = async () => {
    wantsPlay = true;
    if (busy) return;
    if (scene && !scene.isPlaying) await scene.startPlayback();
    try {
      await audio.play();
      status.textContent = tracks[active].rank ? `Nº ${tracks[active].rank} · tocando prévia de 30s` : "Tocando prévia";
    } catch {
      status.textContent = "Toque no play para ouvir";
      setPlaying(false);
      if (scene) scene.stopPlayback();
    }
  };

  const pause = () => {
    wantsPlay = false;
    audio.pause();
    if (scene) scene.stopPlayback();
  };

  async function goTo(index, autoplay) {
    const target = ((index % count) + count) % count;
    if (busy) {
      queued = { index: target, autoplay };
      return;
    }
    if (target === active && scene) {
      if (autoplay && audio.paused) play();
      return;
    }
    busy = true;
    wantsPlay = autoplay || wantsPlay;
    audio.pause();
    active = target;
    showTrack(active);
    audio.src = tracks[active].preview;
    announce();
    if (scene) await scene.swap(tracks[active].cover);
    busy = false;
    if (queued) {
      const next = queued;
      queued = null;
      if (next.index !== active) return goTo(next.index, next.autoplay);
    }
    if (wantsPlay) play();
  }

  toggle.addEventListener("click", () => (audio.paused ? play() : pause()));
  previous.addEventListener("click", () => goTo(active - 1, true));
  next.addEventListener("click", () => goTo(active + 1, true));
  seek.addEventListener("input", () => {
    if (audio.duration) audio.currentTime = (Number(seek.value) / 100) * audio.duration;
  });
  audio.addEventListener("play", () => setPlaying(true));
  audio.addEventListener("pause", () => setPlaying(false));
  audio.addEventListener("loadedmetadata", () => {
    total.textContent = formatTime(audio.duration);
  });
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    const ratio = audio.currentTime / audio.duration;
    fill.style.transform = `scaleX(${ratio})`;
    seek.value = String(ratio * 100);
    elapsed.textContent = formatTime(audio.currentTime);
    if (scene) scene.setProgress(ratio);
  });
  audio.addEventListener("ended", () => goTo(active + 1, true));

  showTrack(active);
  audio.src = tracks[active].preview;

  if (supportsWebGL()) {
    import("./turntableScene.js")
      .then(({ createTurntableScene }) => createTurntableScene(stage, { modelUrl, reducedMotion: prefersReducedMotion() }))
      .then((created) => {
        scene = created;
        scene.setInitialRecord(tracks[active].cover);
        stage.classList.add("is-ready");
      })
      .catch(() => {
        loading.textContent = "";
      });
  } else {
    loading.textContent = "";
  }

  return {
    state: () => ({ track: tracks[active], playing: !audio.paused }),
    toggle: () => (audio.paused ? play() : pause()),
    next: () => goTo(active + 1, true),
  };
};
