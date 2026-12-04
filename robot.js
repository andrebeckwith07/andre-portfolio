// The AI robot sidekick (computer screens only).
// monarch.js decides if this screen gets the robot (wide screen + a mouse)
// and marks #monarch with data-robot="want". Phones keep Mini Monarch.
// three.js only downloads on those screens, after the page has loaded.
// The robot's head and eyes follow your cursor, it floats, blinks,
// waves when you click it, and runs a quick scan when you reach a new section.

const root = document.getElementById("monarch");
const holder = document.getElementById("monarch-body");

function fail() {
  window.dispatchEvent(new CustomEvent("robot:fail"));
}

function whenIdle(fn) {
  const go = () => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 200));
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}

if (root && holder && root.dataset.robot === "want") {
  whenIdle(async () => {
    let THREE, RoundedBoxGeometry, RoomEnvironment;
    try {
      THREE = await import("three");
      ({ RoundedBoxGeometry } = await import("three/addons/geometries/RoundedBoxGeometry.js"));
      ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
    } catch (e) {
      fail();
      return;
    }
    if (root.dataset.robot !== "want") return; // gave up waiting, the boxer is showing
    try {
      build(THREE, RoundedBoxGeometry, RoomEnvironment);
    } catch (e) {
      fail();
    }
  });
}

function build(THREE, RoundedBoxGeometry, RoomEnvironment) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Renderer, scene, camera ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(27, 1 / 1.3, 0.1, 50);
  camera.position.set(0, 0.35, 7.4);
  camera.lookAt(0, 0.3, 0);

  // ---------- Colors and materials (site palette) ----------
  const MINT = new THREE.Color(0x44f0b0);
  const BLUE = new THREE.Color(0x5aa8ff);
  const ceramic = new THREE.MeshPhysicalMaterial({
    color: 0xe6f2ee, roughness: 0.3, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.22, envMapIntensity: 0.85
  });
  const gunmetal = new THREE.MeshStandardMaterial({ color: 0x15292d, roughness: 0.38, metalness: 0.65, envMapIntensity: 0.9 });
  const screen = new THREE.MeshPhysicalMaterial({
    color: 0x02090a, roughness: 0.12, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1
  });
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c.clone(), toneMapped: false });
  const eyeMat = glow(MINT);
  const smileMat = glow(MINT);
  const tipMat = glow(MINT);
  const chestMat = glow(MINT);
  const thrustMat = glow(MINT);
  const earMat = glow(BLUE);
  const scanMat = new THREE.MeshBasicMaterial({ color: MINT.clone(), transparent: true, opacity: 0, toneMapped: false });

  const rbox = (w, h, d, r, mat, seg = 4) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), mat);

  // ---------- Build the robot ----------
  const robot = new THREE.Group();
  scene.add(robot);

  // torso
  const torso = rbox(1.06, 0.92, 0.74, 0.26, ceramic, 5);
  robot.add(torso);
  const chest = rbox(0.58, 0.3, 0.05, 0.08, screen, 3);
  chest.position.set(0, 0.06, 0.37);
  robot.add(chest);
  const chestBar = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.05), chestMat);
  chestBar.position.set(0, 0.1, 0.398);
  robot.add(chestBar);
  const dots = [];
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), glow(i === 2 ? BLUE : MINT));
    d.position.set(-0.08 + i * 0.08, 0.0, 0.398);
    robot.add(d);
    dots.push(d);
  }
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.4, 0.08, 40), gunmetal);
  belt.position.y = -0.47;
  robot.add(belt);

  // neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.22, 24), gunmetal);
  neck.position.y = 0.55;
  robot.add(neck);

  // head (pivots at the neck so it can look around)
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.6;
  robot.add(headPivot);
  const head = rbox(1.32, 0.98, 0.96, 0.3, ceramic, 5);
  head.position.y = 0.5;
  headPivot.add(head);
  const face = rbox(1.06, 0.66, 0.06, 0.18, screen, 4);
  face.position.set(0, 0.49, 0.47);
  headPivot.add(face);

  const eyes = new THREE.Group();
  eyes.position.set(0, 0.53, 0.505);
  headPivot.add(eyes);
  const eyeGeo = new RoundedBoxGeometry(0.17, 0.25, 0.02, 3, 0.08);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.x = -0.21;
  eyeR.position.x = 0.21;
  eyes.add(eyeL, eyeR);

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 24, Math.PI), smileMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, 0.33, 0.505);
  headPivot.add(smile);

  const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.022), scanMat);
  scanBar.position.set(0, 0.49, 0.508);
  headPivot.add(scanBar);

  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 32), gunmetal);
    ear.rotation.z = Math.PI / 2;
    ear.position.set(s * 0.69, 0.5, 0);
    headPivot.add(ear);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 32), earMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(s * 0.752, 0.5, 0);
    headPivot.add(ring);
  });

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.3, 12), gunmetal);
  stalk.position.y = 1.13;
  headPivot.add(stalk);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), tipMat);
  tip.position.y = 1.31;
  headPivot.add(tip);

  // arms (pivot at the shoulder). Index 0 is on the left of the screen.
  const arms = [-1, 1].map((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.66, 0.24, 0);
    robot.add(pivot);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), gunmetal);
    pivot.add(shoulder);
    const upper = rbox(0.24, 0.58, 0.26, 0.11, ceramic, 3);
    upper.position.y = -0.33;
    pivot.add(upper);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.016, 8, 28), chestMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.5;
    pivot.add(band);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 16), gunmetal);
    hand.position.y = -0.72;
    pivot.add(hand);
    return { pivot, s, rest: s * 0.14 };
  });

  // hover thruster instead of legs
  const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.2, 32), gunmetal);
  thruster.position.y = -0.6;
  robot.add(thruster);
  const thrustRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.03, 10, 36), thrustMat);
  thrustRing.rotation.x = Math.PI / 2;
  thrustRing.position.y = -0.71;
  robot.add(thrustRing);

  // soft glow on the "floor" under the robot
  const sc = document.createElement("canvas");
  sc.width = sc.height = 128;
  const sctx = sc.getContext("2d");
  const grad = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(68,240,176,0.42)");
  grad.addColorStop(0.45, "rgba(68,240,176,0.12)");
  grad.addColorStop(1, "rgba(68,240,176,0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);
  shadowTex.colorSpace = THREE.SRGBColorSpace;
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.18;
  scene.add(shadow);

  // ---------- Lights ----------
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(-2.5, 3, 4);
  scene.add(key);
  const mintLight = new THREE.PointLight(0x44f0b0, 14, 9);
  mintLight.position.set(-2.4, -0.6, 2.2);
  scene.add(mintLight);
  const blueLight = new THREE.PointLight(0x5aa8ff, 18, 9);
  blueLight.position.set(2.6, 1.8, -1.2);
  scene.add(blueLight);
  scene.add(new THREE.AmbientLight(0xbfe8ff, 0.25));

  // ---------- Size ----------
  holder.appendChild(canvas);
  function resize() {
    const w = holder.clientWidth, h = holder.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (reduceMotion) render();
  }
  new ResizeObserver(resize).observe(holder);
  resize();

  // ---------- Cursor ----------
  let mx = 0, my = 0, hasMouse = false;
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY; hasMouse = true;
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => { hasMouse = false; });
  window.addEventListener("blur", () => { hasMouse = false; });

  // ---------- Reactions ----------
  let waveStart = -1, scanStart = -1, nextBlink = 2, blinkStart = -1, doubleBlink = false;
  window.addEventListener("monarch:poke", () => { waveStart = clock; scanStart = clock; });
  window.addEventListener("monarch:combo", () => { scanStart = clock; });

  const cur = { yaw: -0.3, pitch: 0.05, bodyYaw: -0.1, ex: -0.02, ey: 0, x: 0, y: 0 };
  let clock = 0, last = performance.now();
  const ease = (a, b, k) => a + (b - a) * k;

  function step(dt) {
    clock += dt;
    const t = clock;

    // where to look
    let tx, ty;
    if (hasMouse) {
      const r = canvas.getBoundingClientRect();
      const hx = r.left + r.width * 0.5, hy = r.top + r.height * 0.3;
      tx = Math.max(-1, Math.min(1, (mx - hx) / (window.innerWidth * 0.45)));
      ty = Math.max(-1, Math.min(1, (my - hy) / (window.innerHeight * 0.5)));
    } else {
      // idle: glance around the page
      tx = -0.45 + Math.sin(t * 0.5) * 0.3;
      ty = 0.1 + Math.sin(t * 0.37) * 0.15;
    }
    const k = 1 - Math.exp(-dt * 7);
    cur.yaw = ease(cur.yaw, tx * 0.75, k);
    cur.pitch = ease(cur.pitch, ty * 0.42, k);
    cur.bodyYaw = ease(cur.bodyYaw, tx * 0.3, k * 0.6);
    cur.ex = ease(cur.ex, tx * 0.07, k);
    cur.ey = ease(cur.ey, -ty * 0.045, k);
    cur.x = ease(cur.x, tx * 0.12, k * 0.5);
    cur.y = ease(cur.y, -ty * 0.05, k * 0.5);

    headPivot.rotation.y = cur.yaw;
    headPivot.rotation.x = cur.pitch;
    headPivot.rotation.z = -cur.yaw * 0.08;
    robot.rotation.y = cur.bodyYaw;
    robot.rotation.z = -cur.x * 0.35;
    eyes.position.x = cur.ex;
    eyes.position.y = 0.53 + cur.ey;

    // float
    const bob = Math.sin(t * 1.8) * 0.07;
    robot.position.set(cur.x, bob + cur.y, 0);
    shadow.scale.setScalar(1 - bob * 1.6);
    shadow.material.opacity = 0.85 - bob * 2;

    // arms sway, or wave after a click
    arms.forEach((a, i) => {
      a.pivot.rotation.z = a.rest + Math.sin(t * 1.8 + i * 1.3) * 0.05;
      a.pivot.rotation.x = Math.sin(t * 1.8 + i) * 0.06;
    });
    let happy = 0;
    if (waveStart >= 0) {
      const w = t - waveStart;
      if (w > 1.6) waveStart = -1;
      else {
        const up = Math.min(1, w / 0.25) * Math.min(1, (1.6 - w) / 0.3);
        const arm = arms[0];
        arm.pivot.rotation.z = arm.rest + up * (-2.5 + Math.sin(w * 14) * 0.32);
        happy = up;
      }
    }

    // blink (sometimes twice)
    if (t > nextBlink && blinkStart < 0) { blinkStart = t; }
    let open = 1;
    if (blinkStart >= 0) {
      const b = (t - blinkStart) / 0.14;
      open = b < 1 ? Math.abs(1 - 2 * b) : 1;
      if (b >= 1) {
        blinkStart = -1;
        if (!doubleBlink && Math.random() < 0.25) { doubleBlink = true; nextBlink = t + 0.12; }
        else { doubleBlink = false; nextBlink = t + 2.4 + Math.random() * 3.2; }
      }
    }
    const eyeY = Math.max(0.1, open) * (1 - happy * 0.55);
    eyeL.scale.y = eyeR.scale.y = eyeY;
    smile.scale.set(1 + happy * 0.5, 1 + happy * 0.9, 1);

    // glowing bits pulse
    const pulse = 0.75 + Math.sin(t * 3) * 0.25;
    tipMat.color.copy(MINT).multiplyScalar(0.6 + pulse * 0.7);
    thrustMat.color.copy(MINT).multiplyScalar(0.7 + Math.sin(t * 9) * 0.15 + pulse * 0.2);
    chestBar.scale.x = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2));
    dots.forEach((d, i) => { d.visible = Math.sin(t * 2.6 - i * 1.1) > -0.3; });

    // scan line across the face screen
    if (scanStart >= 0) {
      const s = (t - scanStart) / 0.7;
      if (s >= 1) { scanStart = -1; scanMat.opacity = 0; }
      else {
        scanBar.position.y = 0.76 - s * 0.54;
        scanMat.opacity = Math.sin(s * Math.PI) * 0.9;
        eyeMat.color.copy(MINT).multiplyScalar(1 + Math.sin(s * Math.PI) * 0.6);
      }
    } else {
      eyeMat.color.copy(MINT);
    }
  }

  function render() { renderer.render(scene, camera); }

  // Ready: show it
  if (reduceMotion) {
    step(0);
    render();
  } else {
    // only draw while it can be seen
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!root.classList.contains("hidden")) {
        step(dt);
        render();
      }
      requestAnimationFrame(frame);
    }
    step(0);
    render();
    requestAnimationFrame(frame);
  }
  window.dispatchEvent(new CustomEvent("robot:ready"));
}
