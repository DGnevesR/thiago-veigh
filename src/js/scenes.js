const scenes = new Set();
let frame = 0;

const clamp01 = (value) => Math.min(1, Math.max(0, value));

export const pinnedProgress = (element) => {
  const rect = element.getBoundingClientRect();
  const travel = rect.height - window.innerHeight;
  return travel > 0 ? clamp01(-rect.top / travel) : rect.top < 0 ? 1 : 0;
};

export const passProgress = (element, start = 0.9, end = 0.3) => {
  const rect = element.getBoundingClientRect();
  const viewport = window.innerHeight;
  return clamp01((viewport * start - rect.top) / (viewport * (start - end) + rect.height * 0.5));
};

const run = () => {
  frame = 0;
  scenes.forEach((scene) => scene());
};

const request = () => {
  if (!frame) frame = requestAnimationFrame(run);
};

window.addEventListener("scroll", request, { passive: true });
window.addEventListener("resize", request);

export const addScene = (scene) => {
  scenes.add(scene);
  request();
  return () => scenes.delete(scene);
};
