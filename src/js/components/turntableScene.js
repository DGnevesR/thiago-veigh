import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const RECORD_RADIUS = 0.1524;
const RECORD_THICKNESS = 0.0018;
const LABEL_RADIUS = 0.05;
const SPIN_SPEED = (33.333 / 60) * Math.PI * 2;
const GROOVE_START = 0.146;
const GROOVE_END = 0.062;

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t * t;
const lerp = (a, b, t) => a + (b - a) * t;

const makeGrooveTextures = () => {
  const size = 1024;
  const color = document.createElement("canvas");
  const rough = document.createElement("canvas");
  color.width = color.height = rough.width = rough.height = size;
  const c = color.getContext("2d");
  const r = rough.getContext("2d");
  const center = size / 2;
  c.fillStyle = "#0b0b0c";
  c.fillRect(0, 0, size, size);
  r.fillStyle = "#8a8a8a";
  r.fillRect(0, 0, size, size);
  const outer = center * 0.985;
  const inner = center * (LABEL_RADIUS / RECORD_RADIUS) * 1.08;
  const gaps = [0.82, 0.64, 0.47].map((f) => inner + (outer - inner) * f);
  for (let radius = inner; radius < outer; radius += 1.1) {
    const nearGap = gaps.some((gap) => Math.abs(radius - gap) < 3);
    const shade = nearGap ? 18 : 10 + Math.round(Math.random() * 6);
    c.strokeStyle = `rgb(${shade}, ${shade}, ${shade + 1})`;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(center, center, radius, 0, Math.PI * 2);
    c.stroke();
    const roughness = nearGap ? 40 : 95 + Math.round(Math.random() * 50);
    r.strokeStyle = `rgb(${roughness}, ${roughness}, ${roughness})`;
    r.beginPath();
    r.arc(center, center, radius, 0, Math.PI * 2);
    r.stroke();
  }
  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.anisotropy = 8;
  return { map, roughnessMap };
};

const tween = (duration, update, ease = easeInOut) =>
  new Promise((resolve) => {
    if (duration <= 0) {
      update(1);
      resolve();
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      update(ease(t));
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });

export const createTurntableScene = async (container, { modelUrl, reducedMotion = false }) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = "turntable__canvas";
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.01, 10);
  const target = new THREE.Vector3();
  const viewDirection = new THREE.Vector3(0.05, 0.62, 0.86).normalize();
  let viewDistance = 1;

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(0.6, 1.2, 0.7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = key.shadow.camera.bottom = -0.5;
  key.shadow.camera.right = key.shadow.camera.top = 0.5;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x5370ff, 1.4);
  rim.position.set(-0.8, 0.5, -0.8);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShadowMaterial({ opacity: 0.45 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const gltf = await new GLTFLoader().loadAsync(modelUrl);
  const model = gltf.scene;
  model.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    const name = node.material?.name;
    if (name === "Body") node.material = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0f, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.18 });
    if (name === "Deck") node.material = new THREE.MeshStandardMaterial({ color: 0x24252a, metalness: 0.85, roughness: 0.42 });
    if (name === "Felt") node.material = new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.95 });
  });
  scene.add(model);

  const platter = model.getObjectByName("Platter");
  const pivot = model.getObjectByName("TonearmPivot");
  const stylus = model.getObjectByName("Stylus");
  const recordSeat = model.getObjectByName("Record");
  const accentMeshes = [];
  const warmMeshes = [];
  model.traverse((node) => {
    if (node.isMesh && node.material?.name === "Accent") accentMeshes.push(node);
    if (node.isMesh && node.material?.name === "Warm") warmMeshes.push(node);
  });
  accentMeshes.forEach((mesh) => {
    mesh.material = mesh.material.clone();
    mesh.material.emissive = new THREE.Color(0x3d5cff);
  });
  warmMeshes.forEach((mesh) => {
    mesh.material = mesh.material.clone();
    mesh.material.emissive = new THREE.Color(0xffd08a);
    mesh.material.emissiveIntensity = 1.4;
  });

  const seat = recordSeat.getWorldPosition(new THREE.Vector3());
  recordSeat.visible = false;
  const platterCenter = platter.getWorldPosition(new THREE.Vector3());

  pivot.rotation.order = "YXZ";
  const pivotWorld = pivot.getWorldPosition(new THREE.Vector3());
  const stylusWorld = stylus.getWorldPosition(new THREE.Vector3());
  const arm = new THREE.Vector2(stylusWorld.x - pivotWorld.x, stylusWorld.z - pivotWorld.z);
  const angleFor = (radius) => {
    let best = 0;
    let bestError = Infinity;
    for (let angle = -1.2; angle <= 1.2; angle += 0.0005) {
      const x = arm.x * Math.cos(angle) + arm.y * Math.sin(angle);
      const z = -arm.x * Math.sin(angle) + arm.y * Math.cos(angle);
      const distance = Math.hypot(pivotWorld.x + x - platterCenter.x, pivotWorld.z + z - platterCenter.z);
      const error = Math.abs(distance - radius) + Math.abs(angle) * 0.01;
      if (error < bestError) {
        bestError = error;
        best = angle;
      }
    }
    return best;
  };
  const armStart = angleFor(GROOVE_START);
  const armEnd = angleFor(GROOVE_END);

  const grooves = makeGrooveTextures();
  const vinylMaterial = new THREE.MeshPhysicalMaterial({
    map: grooves.map,
    roughnessMap: grooves.roughnessMap,
    roughness: 0.55,
    metalness: 0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.45,
  });
  const edgeMaterial = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.4 });
  const holeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const textureLoader = new THREE.TextureLoader();
  const textureCache = new Map();
  const loadCover = (url) => {
    if (!textureCache.has(url)) {
      const texture = textureLoader.load(url);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      textureCache.set(url, texture);
    }
    return textureCache.get(url);
  };

  const makeRecord = (coverUrl) => {
    const group = new THREE.Group();
    const cover = loadCover(coverUrl);
    const labelMaterial = new THREE.MeshStandardMaterial({ map: cover, roughness: 0.55 });
    const faces = [
      { y: RECORD_THICKNESS / 2, rx: -Math.PI / 2 },
      { y: -RECORD_THICKNESS / 2, rx: Math.PI / 2 },
    ];
    faces.forEach(({ y, rx }) => {
      const vinyl = new THREE.Mesh(new THREE.CircleGeometry(RECORD_RADIUS, 160), vinylMaterial);
      vinyl.rotation.x = rx;
      vinyl.position.y = y;
      const label = new THREE.Mesh(new THREE.CircleGeometry(LABEL_RADIUS, 96), labelMaterial);
      label.rotation.x = rx;
      label.position.y = y + Math.sign(y) * 0.0002;
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.0038, 24), holeMaterial);
      hole.rotation.x = rx;
      hole.position.y = y + Math.sign(y) * 0.0003;
      group.add(vinyl, label, hole);
    });
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(RECORD_RADIUS, RECORD_RADIUS, RECORD_THICKNESS, 160, 1, true), edgeMaterial);
    group.add(edge);
    group.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    return group;
  };

  const makeSleeve = (coverUrl) => {
    const cover = loadCover(coverUrl);
    const dark = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.7 });
    const front = new THREE.MeshStandardMaterial({ map: cover, roughness: 0.6 });
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.315, 0.315, 0.004), [dark, dark, dark, dark, front, dark]);
    sleeve.castShadow = true;
    return sleeve;
  };

  const state = {
    record: null,
    spin: 0,
    angle: 0,
    armAngle: 0,
    armLift: 0,
    progress: 0,
    playing: false,
    pointer: new THREE.Vector2(),
    visible: true,
  };

  const placeOnPlatter = (record) => {
    record.position.copy(seat);
    record.rotation.set(0, state.angle, 0);
    scene.add(record);
  };

  const SLEEVE = 0.315;
  const TILT = 0.45;
  const PARK_OFFSET = 0.31;
  const park = new THREE.Vector3(seat.x - PARK_OFFSET, seat.y + 0.1, seat.z);

  const framePoints = (wide) => {
    const points = [];
    for (const x of [-0.24, 0.24]) for (const y of [0, 0.15]) for (const z of [-0.2, 0.2]) points.push(new THREE.Vector3(x, y, z));
    if (wide) {
      for (const dx of [0, SLEEVE / 2])
        for (const dz of [-SLEEVE / 2, SLEEVE / 2]) {
          points.push(new THREE.Vector3(park.x + dx, park.y + Math.sin(TILT) * -dz, park.z + Math.cos(TILT) * dz));
        }
    }
    return points;
  };

  const fitsAt = (points, distance, margin) => {
    camera.position.copy(target).addScaledVector(viewDirection, distance);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    return points.every((point) => {
      const projected = point.clone().project(camera);
      return Math.abs(projected.x) <= margin.x && Math.abs(projected.y) <= margin.y && projected.z < 1;
    });
  };

  const frame = () => {
    const wide = camera.aspect >= 1.15;
    const points = framePoints(wide);
    new THREE.Box3().setFromPoints(framePoints(false)).getCenter(target);
    const margin = wide ? { x: 0.94, y: 0.97 } : { x: 0.95, y: 0.8 };
    let low = 0.2;
    let high = 6;
    for (let i = 0; i < 28; i += 1) {
      const middle = (low + high) / 2;
      if (fitsAt(points, middle, margin)) high = middle;
      else low = middle;
    }
    viewDistance = high;
  };

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1 ? 38 : 26;
    camera.updateProjectionMatrix();
    frame();
  };
  new ResizeObserver(resize).observe(container);
  resize();

  container.addEventListener("pointermove", (event) => {
    const rect = container.getBoundingClientRect();
    state.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
  });
  container.addEventListener("pointerleave", () => state.pointer.set(0, 0));

  let last = performance.now();
  const look = new THREE.Vector2();
  const render = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.angle += state.spin * SPIN_SPEED * dt;
    platter.rotation.y = state.angle;
    if (state.record?.userData.seated) state.record.rotation.y = state.angle;

    const groove = state.playing ? lerp(armStart, armEnd, state.progress) : state.armAngle;
    if (state.playing) state.armAngle = groove;
    pivot.rotation.y = state.armAngle;
    pivot.rotation.x = -state.armLift;

    const glow = state.playing ? 2.2 : 0.15;
    accentMeshes.forEach((mesh) => {
      mesh.material.emissiveIntensity += (glow - mesh.material.emissiveIntensity) * 0.08;
    });

    if (!reducedMotion) look.lerp(state.pointer, 0.05);
    const direction = viewDirection.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), look.x * 0.05);
    direction.y += look.y * 0.025;
    camera.position.copy(target).addScaledVector(direction.normalize(), viewDistance);
    camera.lookAt(target);
    renderer.render(scene, camera);
    if (state.visible) requestAnimationFrame(render);
  };

  new IntersectionObserver(([entry]) => {
    const wasVisible = state.visible;
    state.visible = entry.isIntersecting;
    if (state.visible && !wasVisible) {
      last = performance.now();
      requestAnimationFrame(render);
    }
  }).observe(container);
  requestAnimationFrame(render);

  const time = (ms) => (reducedMotion ? 0 : ms);

  const armToRest = async () => {
    const from = state.armAngle;
    await tween(time(220), (t) => (state.armLift = lerp(0, 0.045, t)), easeOut);
    await tween(time(650), (t) => (state.armAngle = lerp(from, 0, t)));
    await tween(time(220), (t) => (state.armLift = lerp(0.045, 0, t)), easeIn);
  };

  const armToRecord = async () => {
    const from = state.armAngle;
    await tween(time(220), (t) => (state.armLift = lerp(0, 0.045, t)), easeOut);
    await tween(time(700), (t) => (state.armAngle = lerp(from, armStart, t)));
    await tween(time(320), (t) => (state.armLift = lerp(0.045, 0, t)), easeIn);
  };

  const spinTo = (value, ms) => {
    const from = state.spin;
    return tween(time(ms), (t) => (state.spin = lerp(from, value, t)));
  };

  const removeRecord = async () => {
    const record = state.record;
    if (!record) return;
    record.userData.seated = false;
    const start = record.position.clone();
    const spin = record.rotation.y;
    await tween(time(380), (t) => (record.position.y = start.y + 0.09 * t), easeOut);
    await tween(time(780), (t) => {
      record.position.set(lerp(start.x, 0.95, t), lerp(start.y + 0.09, start.y + 0.22, t), lerp(start.z, start.z - 0.12, t));
      record.rotation.set(0, spin, lerp(0, 0.35, t));
    }, easeIn);
    scene.remove(record);
    state.record = null;
  };

  const insertRecord = async (coverUrl) => {
    const carrier = new THREE.Group();
    const sleeve = makeSleeve(coverUrl);
    sleeve.rotation.x = -Math.PI / 2;
    const record = makeRecord(coverUrl);
    carrier.add(sleeve, record);
    const enter = new THREE.Vector3(-1.05, park.y + 0.08, park.z - 0.05);
    carrier.position.copy(enter);
    carrier.rotation.set(TILT, 0, -0.2);
    scene.add(carrier);

    await tween(time(820), (t) => {
      carrier.position.lerpVectors(enter, park, t);
      carrier.rotation.z = lerp(-0.2, 0, t);
    }, easeOut);

    await tween(time(720), (t) => (record.position.x = PARK_OFFSET * t));

    scene.attach(record);
    const from = record.position.clone();
    const spin = state.angle;
    await Promise.all([
      tween(time(620), (t) => {
        carrier.position.set(lerp(park.x, -1.05, t), lerp(park.y, park.y + 0.1, t), lerp(park.z, park.z - 0.05, t));
        carrier.rotation.z = lerp(0, 0.25, t);
      }, easeIn),
      tween(time(820), (t) => {
        const tilt = TILT * Math.pow(1 - t, 2);
        record.position.set(lerp(from.x, seat.x, t), lerp(from.y, seat.y, t), lerp(from.z, seat.z, t));
        record.rotation.set(tilt, lerp(0, spin, t), 0);
      }),
    ]);
    scene.remove(carrier);
    await tween(time(180), (t) => (record.position.y = seat.y + Math.sin(t * Math.PI) * 0.0025), easeOut);
    record.position.copy(seat);
    record.rotation.set(0, state.angle, 0);
    record.userData.seated = true;
    state.record = record;
  };

  return {
    setInitialRecord(coverUrl) {
      const record = makeRecord(coverUrl);
      record.userData.seated = true;
      placeOnPlatter(record);
      state.record = record;
    },
    async swap(coverUrl) {
      state.playing = false;
      await armToRest();
      await spinTo(0, 600);
      await removeRecord();
      await insertRecord(coverUrl);
    },
    async startPlayback() {
      await spinTo(1, 900);
      await armToRecord();
      state.progress = 0;
      state.playing = true;
    },
    async stopPlayback() {
      state.playing = false;
      await armToRest();
      await spinTo(0, 900);
    },
    setProgress(value) {
      state.progress = Math.min(1, Math.max(0, value));
    },
    get isPlaying() {
      return state.playing;
    },
  };
};
