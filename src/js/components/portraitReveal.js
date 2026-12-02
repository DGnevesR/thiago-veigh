import { prefersReducedMotion } from "../dom.js";

const COLORS = {
  facade: "#0a0a0c",
  off: "#1c1c21",
  dim: "#5d5a51",
  on: "#ebe4cc",
  accent: "#3d5cff",
};

const LIFE = 1100;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

const coverRect = (image, width, height, focusX, focusY) => {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  const x = Math.min(0, Math.max(width - drawWidth, width / 2 - drawWidth * focusX));
  const y = Math.min(0, Math.max(height - drawHeight, height * 0.3 - drawHeight * focusY));
  return [x, y, drawWidth, drawHeight];
};

const makeCanvas = (width, height) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const renderBase = (image, width, height, focus) => {
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = COLORS.facade;
  ctx.fillRect(0, 0, width, height);
  ctx.filter = "grayscale(1) brightness(0.72) contrast(1.15)";
  ctx.drawImage(image, ...coverRect(image, width, height, focus.x, focus.y));
  ctx.filter = "none";
  return canvas;
};

const renderWindows = (image, width, height, focus, cell) => {
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const sample = makeCanvas(cols, rows);
  const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
  const [x, y, w, h] = coverRect(image, width, height, focus.x, focus.y);
  sampleCtx.drawImage(image, x / cell, y / cell, w / cell, h / cell);
  const { data } = sampleCtx.getImageData(0, 0, cols, rows);

  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = COLORS.facade;
  ctx.fillRect(0, 0, width, height);

  const windowWidth = cell * 0.66;
  const windowHeight = cell * 0.8;
  const lights = [];
  for (let index = 0; index < data.length; index += 4) {
    lights.push((data[index] * 0.299 + data[index + 1] * 0.587 + data[index + 2] * 0.114) / 255);
  }
  const sorted = [...lights].sort((a, b) => a - b);
  const low = sorted[Math.floor(sorted.length * 0.08)];
  const high = sorted[Math.floor(sorted.length * 0.97)] || 1;
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const level = Math.min(1, Math.max(0, (lights[row * cols + col] - low) / (high - low)));
      const x = col * cell + (cell - windowWidth) / 2;
      const y = row * cell + (cell - windowHeight) / 2;
      ctx.fillStyle = COLORS.off;
      ctx.fillRect(x, y, windowWidth, windowHeight);
      if (level < 0.12) continue;
      ctx.globalAlpha = Math.pow(level, 0.8);
      ctx.fillStyle = level > 0.55 && random() < 0.06 ? COLORS.accent : COLORS.on;
      ctx.fillRect(x, y, windowWidth, windowHeight);
      ctx.globalAlpha = 1;
    }
  }
  return canvas;
};

export const initPortraitReveal = async (container, { image: src, focus = { x: 0.5, y: 0.3 } }) => {
  const canvas = document.createElement("canvas");
  canvas.className = "portrait-reveal__canvas";
  canvas.setAttribute("aria-hidden", "true");
  container.append(canvas);

  const image = await loadImage(src).catch(() => null);
  if (!image) return;

  const ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const maskCtx = mask.getContext("2d");
  const reduced = prefersReducedMotion();
  const trail = [];
  let base = null;
  let windows = null;
  let cellSize = 12;
  const grid = document.createElement("canvas");
  const gridCtx = grid.getContext("2d");
  let ratio = 1;
  let frame = 0;
  let visible = true;
  let pointerSeen = false;
  let autoStart = performance.now();

  const layout = () => {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(container.clientWidth * ratio);
    const height = Math.round(container.clientHeight * ratio);
    if (!width || !height) return;
    canvas.width = mask.width = width;
    canvas.height = mask.height = height;
    const cell = Math.round((container.clientWidth < 700 ? 9 : 12) * ratio);
    cellSize = cell;
    grid.width = Math.ceil(width / cell);
    grid.height = Math.ceil(height / cell);
    base = renderBase(image, width, height, focus);
    windows = renderWindows(image, width, height, focus, cell);
    draw(performance.now());
  };

  const pushPoint = (x, y, time) => {
    const last = trail[trail.length - 1];
    const spacing = cellSize * 1.5;
    if (last) {
      const distance = Math.hypot(x - last.x, y - last.y);
      const steps = Math.min(24, Math.floor(distance / spacing));
      for (let step = 1; step <= steps; step += 1) {
        const t = step / (steps + 1);
        trail.push({ x: last.x + (x - last.x) * t, y: last.y + (y - last.y) * t, time: last.time + (time - last.time) * t });
      }
    }
    trail.push({ x, y, time });
  };

  const addPoint = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    pushPoint((clientX - rect.left) * ratio, (clientY - rect.top) * ratio, performance.now());
    request();
  };

  const autoPoint = (now) => {
    const t = (now - autoStart) / 1000;
    const rect = canvas.getBoundingClientRect();
    const x = rect.width * (0.5 + Math.sin(t * 0.7) * 0.22);
    const y = rect.height * (0.38 + Math.sin(t * 1.1) * 0.12);
    pushPoint(x * ratio, y * ratio, now);
  };

  function draw(now) {
    frame = 0;
    if (!base) return;
    ctx.drawImage(base, 0, 0);

    while (trail.length && now - trail[0].time > LIFE) trail.shift();
    if (!trail.length) return;

    const radius = (Math.min(canvas.width, canvas.height) * 0.13) / cellSize;
    gridCtx.clearRect(0, 0, grid.width, grid.height);
    gridCtx.fillStyle = "#000";
    trail.forEach((point) => {
      const life = 1 - (now - point.time) / LIFE;
      const wobble = 1 + Math.sin(point.x * 0.013 + point.y * 0.011 + now / 260) * 0.16;
      gridCtx.beginPath();
      gridCtx.arc(point.x / cellSize, point.y / cellSize, Math.max(0, radius * Math.pow(life, 0.6) * wobble), 0, Math.PI * 2);
      gridCtx.fill();
    });
    maskCtx.globalCompositeOperation = "source-over";
    maskCtx.clearRect(0, 0, mask.width, mask.height);
    maskCtx.imageSmoothingEnabled = false;
    maskCtx.drawImage(grid, 0, 0, grid.width * cellSize, grid.height * cellSize);
    maskCtx.globalCompositeOperation = "source-in";
    maskCtx.drawImage(windows, 0, 0);
    ctx.drawImage(mask, 0, 0);
  }

  function tick(now) {
    if (!pointerSeen && !reduced && visible) autoPoint(now);
    draw(now);
    if (visible && (trail.length || (!pointerSeen && !reduced))) frame = requestAnimationFrame(tick);
  }

  function request() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }

  container.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") pointerSeen = true;
    addPoint(event.clientX, event.clientY);
  });
  container.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (touch) addPoint(touch.clientX, touch.clientY);
    },
    { passive: true },
  );
  container.addEventListener("pointerleave", () => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    pointerSeen = false;
    autoStart = performance.now();
    request();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
  }).observe(container);

  let lastSize = "";
  new ResizeObserver(() => {
    const size = `${container.clientWidth}x${container.clientHeight}`;
    if (size === lastSize) return;
    lastSize = size;
    layout();
  }).observe(container);

  container.classList.add("is-ready");
  request();
};
