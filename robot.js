// The AI robot sidekick (computer screens only).
// monarch.js decides if this screen gets the robot (wide screen + a mouse)
// and marks #monarch with data-robot="want". Phones keep Mini Monarch.
// three.js only downloads on those screens, after the page has loaded.
// It's a boxer bot: gloves, headgear and a title belt. Its head and eyes
// follow your cursor, it bounces in its guard, blinks, and throws a
// jab-cross when you click it or reach a new section.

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
  camera.position.set(0, 0.35, 8);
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
  const gloveMat = new THREE.MeshPhysicalMaterial({
    color: 0x0fb377, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.55
  });
  const padMat = new THREE.MeshPhysicalMaterial({
    color: 0x123a55, roughness: 0.45, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 0.8
  });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xcfe9e1, roughness: 0.18, metalness: 1, envMapIntensity: 1.2 });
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
  // championship belt
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.43, 0.17, 40), padMat);
  belt.position.y = -0.36;
  robot.add(belt);
  const plate = rbox(0.44, 0.27, 0.06, 0.07, plateMat, 3);
  plate.position.set(0, -0.36, 0.44);
  robot.add(plate);
  const gem = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), glow(MINT));
  gem.position.set(0, -0.36, 0.474);
  robot.add(gem);
  [-1, 1].forEach((s) => {
    const side = rbox(0.12, 0.19, 0.04, 0.04, plateMat, 2);
    side.position.set(s * 0.32, -0.36, 0.4);
    side.rotation.y = s * 0.5;
    robot.add(side);
  });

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

  // boxing headgear: top pad, brow pad and padded ear guards
  const topPad = rbox(1.2, 0.2, 0.86, 0.09, padMat, 4);
  topPad.position.set(0, 1.0, -0.02);
  headPivot.add(topPad);
  const brow = rbox(1.12, 0.12, 0.12, 0.05, padMat, 3);
  brow.position.set(0, 0.88, 0.44);
  headPivot.add(brow);
  [-1, 1].forEach((s) => {
    const strap = rbox(0.1, 0.8, 0.3, 0.04, padMat, 2);
    strap.position.set(s * 0.67, 0.62, 0);
    headPivot.add(strap);
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.16, 32), padMat);
    ear.rotation.z = Math.PI / 2;
    ear.position.set(s * 0.72, 0.46, 0.02);
    headPivot.add(ear);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 10, 32), earMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(s * 0.805, 0.46, 0.02);
    headPivot.add(ring);
  });

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.22, 12), gunmetal);
  stalk.position.y = 1.2;
  headPivot.add(stalk);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), tipMat);
  tip.position.y = 1.34;
  headPivot.add(tip);

  // arms: shoulder and elbow joints, boxing gloves on the end.
  // Index 0 (left of the screen) is the lead hand that jabs.
  const arms = [-1, 1].map((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.66, 0.24, 0);
    pivot.rotation.order = "YXZ"; // swing forward first, then turn in
    robot.add(pivot);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), gunmetal);
    pivot.add(shoulder);
    const upper = rbox(0.22, 0.4, 0.24, 0.1, ceramic, 3);
    upper.position.y = -0.2;
    pivot.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.4;
    pivot.add(elbow);
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), gunmetal);
    elbow.add(joint);
    const fore = rbox(0.2, 0.3, 0.22, 0.09, ceramic, 3);
    fore.position.y = -0.16;
    elbow.add(fore);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 28), ceramic);
    cuff.position.y = -0.34;
    elbow.add(cuff);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 8, 28), chestMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.3;
    elbow.add(band);
    const glove = new THREE.Group();
    glove.position.y = -0.53;
    elbow.add(glove);
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), gloveMat);
    fist.scale.set(1, 1.12, 1.05);
    glove.add(fist);
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), gloveMat);
    thumb.scale.set(1, 1.5, 1);
    thumb.position.set(-s * 0.15, 0.04, 0.08);
    glove.add(thumb);
    return { pivot, elbow, s };
  });
  // poses: [shoulder forward, shoulder turn-in, elbow bend]
  const GUARD = (s) => [-0.95, -s * 0.6, -1.85];
  // punches fly toward the page (left of the screen), where the visitor is reading
  const PUNCH = (s) => [-1.4, s < 0 ? -0.4 : -0.62, -0.05];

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
  let comboStart = -1, happyUntil = -1, scanStart = -1, nextBlink = 2, blinkStart = -1, doubleBlink = false;
  function throwCombo() { if (comboStart < 0) comboStart = clock; }
  window.addEventListener("monarch:poke", () => { throwCombo(); happyUntil = clock + 1.4; });
  window.addEventListener("monarch:combo", () => { throwCombo(); scanStart = clock; });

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

    // float, bouncing on its toes like a boxer
    const bob = Math.sin(t * 3.4) * 0.06;
    robot.position.set(cur.x, bob + cur.y, 0);
    shadow.scale.setScalar(1 - bob * 1.6);
    shadow.material.opacity = 0.85 - bob * 2;

    // guard stance, or a jab-cross combo
    let jab = 0, cross = 0;
    if (comboStart >= 0) {
      const c = t - comboStart;
      const hit = (start, len) => { const x = (c - start) / len; return x <= 0 || x >= 1 ? 0 : Math.sin(x * Math.PI); };
      jab = hit(0, 0.3);
      cross = hit(0.32, 0.36);
      if (c > 0.75) comboStart = -1;
    }
    arms.forEach((a, i) => {
      const g = GUARD(a.s), p = PUNCH(a.s);
      const k = i === 0 ? jab : cross;
      const sway = Math.sin(t * 3.4 + i * Math.PI) * 0.06;
      a.pivot.rotation.x = g[0] + (p[0] - g[0]) * k + sway;
      a.pivot.rotation.y = g[1] + (p[1] - g[1]) * k;
      a.pivot.rotation.z = a.s * 0.12;
      a.elbow.rotation.x = g[2] + (p[2] - g[2]) * k;
    });
    // twist the body into each punch
    robot.rotation.y += (cross - jab) * 0.28;
    const happy = t < happyUntil ? Math.min(1, (happyUntil - t) / 0.3) : 0;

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
