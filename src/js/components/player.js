import { el } from "../dom.js";

export const renderPlayer = (container, tracks) => {
  let index = 0;
  const audio = new Audio();

  const title = el("h3", "player__title");
  const album = el("p", "player__album");
  const bar = el("div", "player__bar");
  const fill = el("div", "player__bar-fill");
  bar.append(fill);
  const controls = el("div", "player__controls");
  const previous = el("button", "button player__button", "Anterior");
  const toggle = el("button", "button button--primary player__button", "Play");
  const next = el("button", "button player__button", "Próxima");
  [previous, toggle, next].forEach((button) => (button.type = "button"));
  controls.append(previous, toggle, next);
  const note = el("p", "player__note", "Amostras de áudio entram em assets/audio e src/js/data/discography.js.");
  container.append(title, album, bar, controls, note);

  const load = (position) => {
    index = (position + tracks.length) % tracks.length;
    const track = tracks[index];
    title.textContent = track.title;
    album.textContent = track.album;
    fill.style.width = "0";
    audio.src = track.src ?? "";
    toggle.textContent = "Play";
  };

  const play = () => {
    if (!audio.src) return;
    audio.play();
    toggle.textContent = "Pause";
  };

  toggle.addEventListener("click", () => {
    if (audio.paused) play();
    else {
      audio.pause();
      toggle.textContent = "Play";
    }
  });
  previous.addEventListener("click", () => { load(index - 1); play(); });
  next.addEventListener("click", () => { load(index + 1); play(); });
  audio.addEventListener("timeupdate", () => {
    if (audio.duration) fill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
  });
  audio.addEventListener("ended", () => { load(index + 1); play(); });

  load(0);
};
