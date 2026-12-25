/**
 * =====================================================================
 *  3D CANDLELIT TABLE & BUTTERFLY CUTSCENE (Three.js)
 *  - Procedural 3D birthday cake with real flickering candle light
 *  - Procedural 3D recreation of her real-life bouquet (powder-blue wrap,
 *    red & powder-blue roses, blush lilies, sapphire mist, baby's breath)
 *  - 3D wax-sealed envelope
 *  - Her custom butterfly (wings textured from the customizer design)
 *  - Cinematic camera: dark room -> faint light -> reveal -> orbit cake ->
 *    land on bouquet
 * =====================================================================
 */
window.SCENE_3D = (function () {
  let THREE = null;

  let initialized = false;
  let host, promptEl, renderer, scene, camera, clock;
  let envelopeCb = null;
  let envelopeLabel = "For Babi";

  // Lights
  let ambient, hemi, candleLight, keySpot, moonLight;

  // Objects
  const candles = [];
  let envelopeGroup, envGlow, cakeTopText, envelopeTopMat;
  const perchRoots = [];
  let landing = null;

  // Butterfly
  let bfGroup, bfInner, wingL, wingR, bfBodyMat, bfLight, wingTex;
  let flapMode = "resting";
  let bfPrevPos, qFlight, qTmp, mTmp, vTmp, vTmp2, UP;

  // Particles
  let motes, dust, dustData;

  // Camera
  let camPos, camLook, camTargetPos, camTargetLook;
  let CANDLE_C, CAM0, CAM1, CAM2, CAM_FINAL, LOOK_FINAL;
  const pointer = { x: 0, y: 0, downX: 0, downY: 0 };

  const st = {
    time: 0,
    reveal: 0,
    revealTarget: 0,
    mode: "idle", // idle | cutscene | flutter
    cut: null,
    flutter: null,
    envelopeReady: false,
    envelopePrompt: false,
    blowing: false,
    out: false,
    outT: 0
  };

  /* ------------------------------------------------------------------
     HELPERS
     ------------------------------------------------------------------ */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const smooth = (a, b, u) => {
    const t = clamp((u - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function rng(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function makeCanvas(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    return c;
  }

  function texFrom(canvas) {
    const t = new THREE.CanvasTexture(canvas);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  function glowCanvas(inner, outer) {
    return makeCanvas(128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, inner);
      gr.addColorStop(0.35, outer);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
  }

  const matCache = {};
  function stdMat(key, opts) {
    if (!matCache[key]) matCache[key] = new THREE.MeshStandardMaterial(opts);
    return matCache[key];
  }

  /* ------------------------------------------------------------------
     ROOM & TABLE
     ------------------------------------------------------------------ */
  function buildRoom() {
    const woodCanvas = makeCanvas(1024, 512, (g, w, h) => {
      g.fillStyle = "#3a2925";
      g.fillRect(0, 0, w, h);
      const r = rng(11);
      for (let p = 0; p < 5; p++) {
        const y0 = (p * h) / 5;
        g.fillStyle = `rgba(${40 + r() * 20},${26 + r() * 12},${22 + r() * 10},0.35)`;
        g.fillRect(0, y0, w, h / 5);
        g.fillStyle = "rgba(10,6,6,0.55)";
        g.fillRect(0, y0, w, 2);
      }
      for (let i = 0; i < 260; i++) {
        const y = r() * h;
        g.strokeStyle = `rgba(${r() > 0.5 ? "90,64,54" : "20,12,10"},${0.08 + r() * 0.14})`;
        g.lineWidth = 0.6 + r() * 1.6;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * (2 + r() * 3));
        g.stroke();
      }
    });
    const woodTex = texFrom(woodCanvas);
    woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
    woodTex.repeat.set(2, 2);

    const table = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, metalness: 0.02 })
    );
    table.rotation.x = -Math.PI / 2;
    table.position.z = 0.5;
    table.receiveShadow = true;
    scene.add(table);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 16),
      new THREE.MeshStandardMaterial({ color: "#2a1f25", roughness: 1 })
    );
    wall.position.set(0, 6, -4.5);
    scene.add(wall);
  }

  /* ------------------------------------------------------------------
     CAKE
     ------------------------------------------------------------------ */
  function buildCake() {
    const cake = new THREE.Group();
    cake.position.set(-1.35, 0, 0);
    scene.add(cake);

    const ceramic = stdMat("ceramic", { color: "#efe6dc", roughness: 0.35, metalness: 0.0 });
    const stand = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(0.55, 0),
          new THREE.Vector2(0.56, 0.03),
          new THREE.Vector2(0.24, 0.08),
          new THREE.Vector2(0.13, 0.2),
          new THREE.Vector2(0.15, 0.32),
          new THREE.Vector2(0.32, 0.36),
          new THREE.Vector2(0.001, 0.37)
        ],
        48
      ),
      ceramic
    );
    stand.castShadow = true;
    stand.receiveShadow = true;
    cake.add(stand);

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.0, 0.04, 64), ceramic);
    plate.position.y = 0.38;
    plate.castShadow = true;
    plate.receiveShadow = true;
    cake.add(plate);

    const BOT = 0.4;
    const H = 0.55;
    const TOP = BOT + H;
    const R = 0.8;

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 72),
      [
        stdMat("cakeSide", { color: "#eaa9b7", roughness: 0.78 }),
        stdMat("cakeTop", { color: "#fbe7ec", roughness: 0.7 }),
        stdMat("cakeSide", {})
      ]
    );
    body.position.y = BOT + H / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    cake.add(body);

    const cream = stdMat("cream", { color: "#fdf6ee", roughness: 0.55 });
    const sphere = new THREE.SphereGeometry(1, 14, 10);

    // Top rim pearls
    const pearls = new THREE.InstancedMesh(sphere, cream, 36);
    const d = new THREE.Object3D();
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      d.position.set(Math.cos(a) * (R - 0.03), TOP + 0.015, Math.sin(a) * (R - 0.03));
      d.scale.setScalar(0.045);
      d.updateMatrix();
      pearls.setMatrixAt(i, d.matrix);
    }
    pearls.castShadow = true;
    cake.add(pearls);

    // Bottom shell border
    const shells = new THREE.InstancedMesh(sphere, cream, 30);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      d.position.set(Math.cos(a) * (R + 0.01), BOT + 0.035, Math.sin(a) * (R + 0.01));
      d.rotation.set(0, -a, 0);
      d.scale.set(0.05, 0.035, 0.075);
      d.updateMatrix();
      shells.setMatrixAt(i, d.matrix);
    }
    cake.add(shells);

    // Scalloped buttercream swags
    const pts = [];
    const SW = 7;
    for (let i = 0; i < 168; i++) {
      const a = (i / 168) * Math.PI * 2;
      const y = TOP - 0.1 - 0.1 * Math.abs(Math.sin((a * SW) / 2));
      pts.push(new THREE.Vector3(Math.cos(a) * (R + 0.012), y, Math.sin(a) * (R + 0.012)));
    }
    const swag = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 300, 0.017, 8, true),
      cream
    );
    cake.add(swag);

    const budMat = stdMat("bud", { color: "#e1869a", roughness: 0.5 });
    for (let k = 0; k < SW; k++) {
      const a = (k / SW) * Math.PI * 2;
      const bud = new THREE.Mesh(sphere, budMat);
      bud.scale.setScalar(0.036);
      bud.position.set(Math.cos(a) * (R + 0.03), TOP - 0.1, Math.sin(a) * (R + 0.03));
      cake.add(bud);
    }

    // "babi" written in icing on top
    const textCanvas = () =>
      makeCanvas(512, 512, (g, w) => {
        g.clearRect(0, 0, w, w);
        g.fillStyle = "#a64655";
        g.font = "600 120px Caveat, cursive";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("babi", w / 2, w / 2 + 70);
      });
    const textTex = texFrom(textCanvas());
    cakeTopText = new THREE.Mesh(
      new THREE.CircleGeometry(0.72, 48),
      new THREE.MeshStandardMaterial({
        map: textTex,
        transparent: true,
        roughness: 0.6,
        polygonOffset: true,
        polygonOffsetFactor: -2
      })
    );
    cakeTopText.rotation.x = -Math.PI / 2;
    cakeTopText.position.y = TOP + 0.002;
    cake.add(cakeTopText);
    if (document.fonts && document.fonts.load) {
      document.fonts.load("600 120px Caveat").then(() => {
        cakeTopText.material.map.image = textCanvas();
        cakeTopText.material.map.needsUpdate = true;
      });
    }

    // Number candles ("2" and "1" for her 21st birthday)
    const glowTex = texFrom(glowCanvas("rgba(255,236,190,1)", "rgba(255,170,80,0.35)"));
    const smokeTex = texFrom(glowCanvas("rgba(220,210,214,0.9)", "rgba(200,190,195,0.3)"));
    const flameProfile = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      flameProfile.push(new THREE.Vector2(Math.pow(Math.sin(Math.PI * t), 0.9) * 0.026 * (1 - t * 0.35) + 0.0005, t * 0.095));
    }
    const flameGeo = new THREE.LatheGeometry(flameProfile, 16);
    const flameOuterMat = new THREE.MeshBasicMaterial({ color: "#ffa33a", transparent: true, opacity: 0.92, toneMapped: false });
    const flameInnerMat = new THREE.MeshBasicMaterial({ color: "#fff3c8", toneMapped: false });

    function makeDigitShape(digit) {
      const s = new THREE.Shape();
      if (digit === "2") {
        s.moveTo(-0.11, 0.0);
        s.lineTo(0.11, 0.0);
        s.lineTo(0.11, 0.064);
        s.lineTo(-0.022, 0.064);
        s.bezierCurveTo(0.055, 0.135, 0.112, 0.188, 0.112, 0.252);
        s.bezierCurveTo(0.112, 0.312, 0.062, 0.346, 0.0, 0.346);
        s.bezierCurveTo(-0.064, 0.346, -0.106, 0.308, -0.112, 0.246);
        s.lineTo(-0.048, 0.24);
        s.bezierCurveTo(-0.044, 0.274, -0.024, 0.288, 0.002, 0.288);
        s.bezierCurveTo(0.032, 0.288, 0.048, 0.272, 0.048, 0.246);
        s.bezierCurveTo(0.048, 0.204, 0.002, 0.158, -0.11, 0.06);
        s.closePath();
      } else {
        s.moveTo(-0.082, 0.0);
        s.lineTo(0.086, 0.0);
        s.lineTo(0.086, 0.06);
        s.lineTo(0.036, 0.06);
        s.lineTo(0.036, 0.344);
        s.lineTo(-0.018, 0.344);
        s.lineTo(-0.086, 0.278);
        s.lineTo(-0.054, 0.232);
        s.lineTo(-0.028, 0.256);
        s.lineTo(-0.028, 0.06);
        s.lineTo(-0.082, 0.06);
        s.closePath();
      }
      return s;
    }

    const PICK_H = 0.055;
    const NUM_H = 0.346;
    const CH = PICK_H + NUM_H;
    const extrudeOpts = {
      depth: 0.046,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.011,
      bevelSegments: 5,
      curveSegments: 20
    };

    const digits = [
      { digit: "2", x: -0.155, z: -0.08, col: "#f7d3db", wickX: 0.002, rotY: 0.14 },
      { digit: "1", x: 0.145, z: -0.08, col: "#fff6ec", wickX: 0.008, rotY: 0.06 }
    ];

    digits.forEach((cfg, idx) => {
      const g = new THREE.Group();
      g.position.set(cfg.x, TOP, cfg.z);
      g.rotation.y = cfg.rotY;
      cake.add(g);

      // Tiny cream cake pick supporting the number candle
      const pick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, PICK_H + 0.02, 10),
        stdMat("candlePick", { color: "#f6eee4", roughness: 0.6 })
      );
      pick.position.y = PICK_H / 2;
      g.add(pick);

      // Extruded rounded wax number
      const numGeo = new THREE.ExtrudeGeometry(makeDigitShape(cfg.digit), extrudeOpts);
      numGeo.translate(0, 0, -extrudeOpts.depth / 2);
      const numMesh = new THREE.Mesh(
        numGeo,
        stdMat("numCandle" + idx, { color: cfg.col, roughness: 0.36, metalness: 0.04 })
      );
      numMesh.position.y = PICK_H;
      numMesh.castShadow = true;
      numMesh.receiveShadow = true;
      g.add(numMesh);

      const wickTop = CH + 0.012;
      const wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0035, 0.0035, 0.032, 6),
        stdMat("wick", { color: "#2b2224", roughness: 0.9 })
      );
      wick.position.set(cfg.wickX, wickTop + 0.014, 0);
      g.add(wick);

      const flame = new THREE.Group();
      flame.position.set(cfg.wickX, wickTop + 0.02, 0);
      const outer = new THREE.Mesh(flameGeo, flameOuterMat);
      const inner = new THREE.Mesh(flameGeo, flameInnerMat);
      inner.scale.set(0.55, 0.62, 0.55);
      flame.add(outer, inner);
      g.add(flame);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, color: "#ffbf72", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      glow.scale.setScalar(0.48);
      glow.position.set(cfg.wickX, wickTop + 0.065, 0);
      g.add(glow);

      const smoke = [];
      for (let s = 0; s < 6; s++) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: smokeTex, color: "#cbc0c4", transparent: true, opacity: 0, depthWrite: false })
        );
        sp.position.set(cfg.wickX, wickTop + 0.03, 0);
        sp.scale.setScalar(0.05);
        g.add(sp);
        smoke.push({ sp, delay: s * 0.28 + Math.random() * 0.1, drift: (Math.random() - 0.5) * 0.12 });
      }

      candles.push({ flame, glow, smoke, phase: idx * 1.9, baseY: wickTop + 0.02, wickX: cfg.wickX });
    });

    CANDLE_C = new THREE.Vector3(-1.35, TOP + CH + 0.08, -0.08);

    candleLight = new THREE.PointLight("#ffad62", 0.6, 2, 1.5);
    candleLight.position.copy(CANDLE_C).add(new THREE.Vector3(0, 0.12, 0));
    scene.add(candleLight);
  }

  /* ------------------------------------------------------------------
     BOUQUET (recreation of the real one)
     ------------------------------------------------------------------ */
  const roseGeos = [];
  function rosePetalGeo(L) {
    if (roseGeos[L]) return roseGeos[L];
    const w = 0.05 + L * 0.026;
    const h = 0.06 + L * 0.026;
    const g = new THREE.PlaneGeometry(w, h, 5, 6);
    g.translate(0, h / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const t = y / h;
      const nx = x / (w / 2);
      const wf = 0.55 + 0.45 * Math.sin((Math.min(1, t * 1.2) * Math.PI) / 2);
      p.setX(i, x * wf);
      p.setZ(i, -nx * nx * w * 0.42 + Math.pow(t, 3) * h * 0.38);
    }
    g.computeVertexNormals();
    roseGeos[L] = g;
    return g;
  }

  function makeRose(hex, scale, seed) {
    const r = rng(seed);
    const g = new THREE.Group();
    const base = new THREE.Color(hex);
    const layers = [3, 5, 6, 7, 8];
    layers.forEach((n, L) => {
      const geo = rosePetalGeo(L);
      const mat = stdMat("rose" + hex + L, {
        color: base.clone().multiplyScalar(0.7 + L * 0.075),
        roughness: 0.62,
        side: THREE.DoubleSide
      });
      for (let j = 0; j < n; j++) {
        const piv = new THREE.Object3D();
        piv.rotation.y = (j / n) * Math.PI * 2 + L * 0.7 + r() * 0.25;
        const m = new THREE.Mesh(geo, mat);
        m.position.z = 0.006 + L * 0.013;
        m.rotation.x = 0.12 + L * 0.29 + r() * 0.08;
        m.castShadow = true;
        piv.add(m);
        g.add(piv);
      }
    });
    const bud = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 12, 10),
      stdMat("roseBud" + hex, { color: base.clone().multiplyScalar(0.55), roughness: 0.6 })
    );
    bud.scale.set(1, 1.3, 1);
    bud.position.y = 0.02;
    g.add(bud);
    g.scale.setScalar(scale);
    return g;
  }

  let lilyGeo = null;
  const lilyTexCache = {};
  function lilyPetalGeo() {
    if (lilyGeo) return lilyGeo;
    const w = 0.1;
    const h = 0.3;
    const g = new THREE.PlaneGeometry(w, h, 4, 12);
    g.translate(0, h / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const t = y / h;
      const nx = x / (w / 2);
      const wf = Math.pow(Math.sin(Math.PI * Math.min(t * 0.92 + 0.08, 1)), 0.75);
      p.setX(i, x * wf);
      p.setZ(i, -Math.abs(nx) * wf * 0.02 + t * t * 0.09);
    }
    g.computeVertexNormals();
    lilyGeo = g;
    return g;
  }

  function lilyTexture(pal) {
    const key = pal.stripe;
    if (lilyTexCache[key]) return lilyTexCache[key];
    const c = makeCanvas(128, 512, (g, w, h) => {
      g.fillStyle = pal.edge;
      g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, h, 0, 0);
      gr.addColorStop(0, pal.base);
      gr.addColorStop(0.25, pal.stripe);
      gr.addColorStop(0.8, pal.stripe);
      gr.addColorStop(1, pal.edge);
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(w / 2, h * 0.55, w * 0.3, h * 0.47, 0, 0, Math.PI * 2);
      g.fill();
      const r = rng(7);
      g.fillStyle = pal.speck;
      for (let i = 0; i < 46; i++) {
        const y = h * (0.5 + r() * 0.38);
        const x = w / 2 + (r() - 0.5) * w * 0.5;
        g.globalAlpha = 0.5 + r() * 0.5;
        g.beginPath();
        g.arc(x, y, 1.5 + r() * 2.5, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    });
    lilyTexCache[key] = texFrom(c);
    return lilyTexCache[key];
  }

  function makeLily(pal, scale) {
    const g = new THREE.Group();
    const geo = lilyPetalGeo();
    const mat = stdMat("lily" + pal.stripe, { map: lilyTexture(pal), roughness: 0.55, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const piv = new THREE.Object3D();
      piv.rotation.y = (i * Math.PI) / 3;
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = i % 2 ? 0.95 : 1.15;
      m.position.z = 0.004;
      if (i % 2) m.scale.setScalar(0.92);
      m.castShadow = true;
      piv.add(m);
      g.add(piv);
    }
    const filMat = stdMat("filament", { color: "#e8e4bd", roughness: 0.6 });
    const antherMat = stdMat("anther", { color: "#a44b2c", roughness: 0.8 });
    const filGeo = new THREE.CylinderGeometry(0.0025, 0.0025, 0.13, 4);
    filGeo.translate(0, 0.065, 0);
    for (let i = 0; i < 6; i++) {
      const piv = new THREE.Object3D();
      piv.rotation.y = (i * Math.PI) / 3 + Math.PI / 6;
      const f = new THREE.Mesh(filGeo, filMat);
      f.rotation.x = 0.4;
      const a = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), antherMat);
      a.scale.set(1.8, 0.6, 0.8);
      a.position.y = 0.13;
      f.add(a);
      piv.add(f);
      g.add(piv);
    }
    const throat = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), stdMat("throat", { color: "#c9d39a", roughness: 0.6 }));
    g.add(throat);
    g.scale.setScalar(scale);
    return g;
  }

  function buildBouquet() {
    const bq = new THREE.Group();
    bq.position.set(1.3, 0.72, 0.05);
    bq.rotation.set(1.08, -0.55, 0, "YXZ");
    scene.add(bq);

    // --- Powder-blue paper wrap: overlapping pointed sheets ---
    const blues = ["#a9cde2", "#9cc4dc", "#b7d7ea", "#8fb8d1", "#a3c9df", "#b1d3e6", "#97bfd8", "#aacfe3"];
    const K = 8;
    const r = rng(5);
    for (let k = 0; k < K; k++) {
      const len = ((Math.PI * 2) / K) * 1.65;
      const start = (k * Math.PI * 2) / K + r() * 0.15;
      const rTop = 0.78 + (k % 2) * 0.06;
      const hgt = 1.6;
      const geo = new THREE.CylinderGeometry(rTop, 0.06, hgt, 18, 8, true, start, len);
      const center = start + len / 2;
      const peak = (0.5 + r() * 0.3) * (1 - 0.85 * Math.max(0, Math.cos(center)));
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const t = (pos.getY(i) + hgt / 2) / hgt;
        const u = uv.getX(i);
        const flare = 1 + t * t * 0.25;
        pos.setX(i, pos.getX(i) * flare);
        pos.setZ(i, pos.getZ(i) * flare);
        pos.setY(i, pos.getY(i) + Math.pow(t, 3) * peak * Math.pow(1 - Math.abs(2 * u - 1), 1.3));
      }
      geo.computeVertexNormals();
      const sheet = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: blues[k], roughness: 0.82, side: THREE.DoubleSide })
      );
      sheet.position.y = 0.1 - hgt / 2;
      sheet.scale.setScalar(1 + (k % 2) * 0.03);
      sheet.castShadow = true;
      sheet.receiveShadow = true;
      bq.add(sheet);
    }

    // Ribbon band + bow
    const ribbonMat = stdMat("ribbon", { color: "#c4dcea", roughness: 0.35, metalness: 0.05 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.022, 10, 48), ribbonMat);
    band.rotation.x = Math.PI / 2;
    band.scale.set(1, 1, 1.8);
    band.position.y = -1.0;
    bq.add(band);
    [-1, 1].forEach((s) => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 24), ribbonMat);
      loop.position.set(s * 0.08, -1.0, -0.36);
      loop.rotation.set(0, 0, s * 0.5);
      loop.scale.set(1.3, 0.75, 0.6);
      bq.add(loop);
    });

    // --- Flowers ---
    const R_ = "#b82230";
    const B_ = "#afcad9";
    const P_ = "#e98e9d";
    const blush = { edge: "#fce6e0", stripe: "#ee9a93", base: "#e3e0b0", speck: "#9e4548" };
    const peach = { edge: "#fde3d8", stripe: "#f2a48e", base: "#e3e0b0", speck: "#9b4a45" };

    const place = (obj, x, z, seed) => {
      const rr = x * x + z * z;
      const y = 0.16 + 0.14 * (1 - rr / 0.55);
      obj.position.set(x, y, z);
      const n = new THREE.Vector3(x * 0.7, 1, z * 0.7).normalize();
      const qTilt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      const qSpin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (seed * 1.37) % (Math.PI * 2));
      obj.quaternion.copy(qTilt).multiply(qSpin);
      obj.userData.perch = true;
      bq.add(obj);
      perchRoots.push(obj);
      return obj;
    };

    // Lilies first so the landing lily is known
    const landingLily = place(makeLily(blush, 0.62), -0.1, -0.34, 3);
    place(makeLily(peach, 0.6), 0.27, -0.4, 5);
    place(makeLily(blush, 0.58), -0.17, 0.14, 7);
    place(makeLily(peach, 0.56), 0.2, 0.22, 9);

    place(makeRose(R_, 0.78, 11), -0.38, -0.2, 11);
    place(makeRose(R_, 0.86, 13), -0.42, 0.3, 13);
    place(makeRose(R_, 0.76, 17), 0.48, 0.1, 17);
    place(makeRose(R_, 0.72, 19), 0.3, 0.45, 19);
    place(makeRose(B_, 0.95, 23), 0.04, 0.0, 23);
    place(makeRose(B_, 0.78, 29), 0.34, -0.15, 29);
    place(makeRose(B_, 0.82, 31), -0.02, 0.46, 31);
    place(makeRose(P_, 0.66, 37), -0.52, 0.02, 37);
    place(makeRose(P_, 0.62, 41), 0.52, 0.4, 41);

    // Baby's breath
    const sph = new THREE.SphereGeometry(1, 8, 6);
    const breath = new THREE.InstancedMesh(
      sph,
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, emissive: "#2a2626" }),
      280
    );
    const d = new THREE.Object3D();
    const r2 = rng(99);
    for (let i = 0; i < 280; i++) {
      const a = r2() * Math.PI * 2;
      const rad = Math.sqrt(r2()) * 0.7;
      const x = Math.cos(a) * rad;
      const z = Math.sin(a) * rad;
      const y = 0.16 + 0.14 * (1 - (x * x + z * z) / 0.55) + 0.05 + r2() * 0.08;
      d.position.set(x, y, z);
      d.scale.setScalar(0.011 + r2() * 0.01);
      d.updateMatrix();
      breath.setMatrixAt(i, d.matrix);
    }
    breath.instanceMatrix.needsUpdate = true;
    bq.add(breath);

    // Sapphire mist down the left side
    const mist = new THREE.InstancedMesh(sph, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 }), 460);
    const mistCols = ["#2d4782", "#4363ab", "#6887ca", "#a9bfe8", "#3a57a0"].map((c) => new THREE.Color(c));
    for (let i = 0; i < 460; i++) {
      const phi = (r2() - 0.5) * 2.3;
      const rad = 0.5 + r2() * 0.34;
      const x = -Math.cos(phi) * rad;
      const z = Math.sin(phi) * rad;
      const y = 0.05 + r2() * 0.3 + (0.84 - rad) * 0.25;
      d.position.set(x, y, z);
      d.scale.setScalar(0.013 + r2() * 0.014);
      d.updateMatrix();
      mist.setMatrixAt(i, d.matrix);
      mist.setColorAt(i, mistCols[i % mistCols.length]);
    }
    mist.instanceMatrix.needsUpdate = true;
    if (mist.instanceColor) mist.instanceColor.needsUpdate = true;
    bq.add(mist);

    // A few green leaves at the rim
    const leafGeo = new THREE.PlaneGeometry(0.06, 0.24, 2, 6);
    leafGeo.translate(0, 0.12, 0);
    const lp = leafGeo.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const t = lp.getY(i) / 0.24;
      lp.setX(i, lp.getX(i) * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05)));
      lp.setZ(i, t * t * 0.05);
    }
    leafGeo.computeVertexNormals();
    const leafMat = stdMat("leaf", { color: "#5c7a57", roughness: 0.7, side: THREE.DoubleSide });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(Math.cos(a) * 0.6, 0.08, Math.sin(a) * 0.6);
      leaf.rotation.set(0, -a + Math.PI / 2, 0);
      leaf.rotateX(0.9);
      bq.add(leaf);
    }

    bq.updateMatrixWorld(true);
    landing = perchInfo(landingLily);
  }

  function perchInfo(obj) {
    obj.updateMatrixWorld(true);
    const pos = new THREE.Vector3();
    const q = new THREE.Quaternion();
    obj.getWorldPosition(pos);
    obj.getWorldQuaternion(q);
    const n = new THREE.Vector3(0, 1, 0).applyQuaternion(q).normalize();
    return { pos: pos.clone().addScaledVector(n, 0.04), normal: n };
  }

  /* ------------------------------------------------------------------
     ENVELOPE
     ------------------------------------------------------------------ */
  function envelopeCanvas() {
    return makeCanvas(512, 336, (g, w, h) => {
      g.fillStyle = "#f3eae2";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#cbbab0";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, h);
      g.lineTo(w / 2, h * 0.48);
      g.lineTo(w, h);
      g.stroke();
      g.fillStyle = "#f8f0e9";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w / 2, h * 0.58);
      g.lineTo(w, 0);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = "#463c3f";
      g.font = "500 46px Caveat, cursive";
      g.fillText(envelopeLabel, 30, h - 30);
    });
  }

  function buildEnvelope() {
    envelopeGroup = new THREE.Group();
    envelopeGroup.position.set(0.15, 0, 1.55);
    envelopeGroup.rotation.y = 0.14;
    scene.add(envelopeGroup);

    const W = 0.95;
    const D = 0.62;
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, D), stdMat("paper", { color: "#efe5dc", roughness: 0.85 }));
    body.position.y = 0.01;
    body.castShadow = true;
    body.receiveShadow = true;
    envelopeGroup.add(body);

    envelopeTopMat = new THREE.MeshStandardMaterial({ map: texFrom(envelopeCanvas()), roughness: 0.85 });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(W, D), envelopeTopMat);
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.0205;
    envelopeGroup.add(top);
    if (document.fonts && document.fonts.load) {
      document.fonts.load("500 46px Caveat").then(() => {
        envelopeTopMat.map.image = envelopeCanvas();
        envelopeTopMat.map.needsUpdate = true;
      });
    }

    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.018, 32), stdMat("wax", { color: "#a64655", roughness: 0.35, metalness: 0.05 }));
    seal.position.set(0, 0.029, -D / 2 + D * 0.58);
    seal.castShadow = true;
    envelopeGroup.add(seal);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 28), stdMat("waxRing", { color: "#c86877", roughness: 0.4 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.copy(seal.position).add(new THREE.Vector3(0, 0.01, 0));
    envelopeGroup.add(ring);

    envGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.1),
      new THREE.MeshBasicMaterial({
        map: texFrom(glowCanvas("rgba(255,226,190,0.9)", "rgba(255,200,150,0.25)")),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    envGlow.rotation.x = -Math.PI / 2;
    envGlow.position.y = 0.004;
    envelopeGroup.add(envGlow);
  }

  /* ------------------------------------------------------------------
     BUTTERFLY
     ------------------------------------------------------------------ */
  function buildButterfly() {
    bfGroup = new THREE.Group();
    bfInner = new THREE.Group();
    bfGroup.add(bfInner);
    scene.add(bfGroup);

    const W = 0.27;
    const H = (W * 128) / 152;
    const wingMat = new THREE.MeshStandardMaterial({
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.5,
      emissive: "#ffffff",
      emissiveIntensity: 0.32
    });

    const mkWing = (left) => {
      const g = new THREE.PlaneGeometry(W / 2, H, 1, 1);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (left ? 0 : 0.5));
      g.translate(left ? -W / 4 : W / 4, 0, 0);
      g.rotateX(-Math.PI / 2);
      g.translate(0, 0, 0.078 * H);
      const m = new THREE.Mesh(g, wingMat);
      m.castShadow = true;
      return m;
    };
    wingL = mkWing(true);
    wingR = mkWing(false);
    wingL.visible = wingR.visible = false;
    bfInner.add(wingL, wingR);

    bfBodyMat = new THREE.MeshStandardMaterial({ color: "#6f2b3c", roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.07, 4, 8), bfBodyMat);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.01;
    bfInner.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), bfBodyMat);
    head.position.z = -0.035;
    bfInner.add(head);
    [-1, 1].forEach((s) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.004, 0.004, -0.042),
        new THREE.Vector3(s * 0.02, 0.02, -0.07),
        new THREE.Vector3(s * 0.035, 0.022, -0.095)
      ]);
      const ant = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.0015, 4), bfBodyMat);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.004, 6, 5), bfBodyMat);
      tip.position.set(s * 0.035, 0.022, -0.095);
      bfInner.add(ant, tip);
    });

    bfLight = new THREE.PointLight("#ffd8e2", 0.5, 1.1, 2);
    bfGroup.add(bfLight);
    bfGroup.visible = false;
  }

  // Rasterizes the custom SVG wings onto an offscreen canvas for 100% reliable WebGL texture upload
  function buildWingTextureFromState(bfState, idPrefix, onReady) {
    const BFLY = window.BUTTERFLY_STUDIO;
    let svg = BFLY.buildButterflySVG(bfState, { idPrefix: idPrefix || "bf3d-", flapState: "is-gentle" });
    svg = svg.replace(/<g class="bf-body">[\s\S]*?<\/g>/, "");
    svg = svg.replace("<svg viewBox", '<svg width="760" height="640" viewBox');
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 760;
      c.height = 640;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 760, 640);
      ctx.drawImage(img, 0, 0, 760, 640);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      onReady(tex);
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function setButterfly(bfState) {
    if (!initialized) return;
    const BFLY = window.BUTTERFLY_STUDIO;
    buildWingTextureFromState(bfState, "bf3d-", (tex) => {
      if (wingTex) wingTex.dispose();
      wingTex = tex;
      wingL.material.map = tex;
      wingL.material.emissiveMap = tex;
      wingL.material.needsUpdate = true;
      wingL.visible = wingR.visible = true;
    });
    const accent = BFLY.getAccent(bfState.accent);
    bfBodyMat.color.set(accent.color);
  }

  function restQuat(p, n) {
    const f = UP.clone().addScaledVector(n, -n.dot(UP));
    if (f.lengthSq() < 1e-4) f.set(0, 0, -1);
    f.normalize();
    mTmp.lookAt(p, vTmp2.copy(p).add(f), n);
    return new THREE.Quaternion().setFromRotationMatrix(mTmp);
  }

  function moveButterfly(pos, dt, landBlend, restQ) {
    vTmp.subVectors(pos, bfPrevPos);
    if (vTmp.lengthSq() > 1e-9) {
      mTmp.lookAt(pos, vTmp2.copy(pos).add(vTmp), UP);
      qFlight.setFromRotationMatrix(mTmp);
    }
    qTmp.copy(qFlight);
    if (landBlend > 0 && restQ) qTmp.slerp(restQ, landBlend);
    bfGroup.quaternion.slerp(qTmp, 1 - Math.exp(-dt * 9));
    bfGroup.position.copy(pos);
    bfPrevPos.copy(pos);
  }

  /* ------------------------------------------------------------------
     PARTICLES
     ------------------------------------------------------------------ */
  function buildParticles() {
    const glowTex = texFrom(glowCanvas("rgba(255,255,255,1)", "rgba(255,255,255,0.3)"));

    const N = 160;
    const mp = new Float32Array(N * 3);
    const r = rng(3);
    for (let i = 0; i < N; i++) {
      mp[i * 3] = -1.35 + (r() - 0.5) * 5;
      mp[i * 3 + 1] = 0.2 + r() * 2.4;
      mp[i * 3 + 2] = (r() - 0.5) * 4;
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute("position", new THREE.BufferAttribute(mp, 3));
    motes = new THREE.Points(
      mg,
      new THREE.PointsMaterial({
        size: 0.03,
        map: glowTex,
        color: "#ffd9a6",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    scene.add(motes);

    const D = 120;
    dustData = { pos: new Float32Array(D * 3), col: new Float32Array(D * 3), life: new Float32Array(D), vel: new Float32Array(D * 3), next: 0 };
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(dustData.pos, 3));
    dg.setAttribute("color", new THREE.BufferAttribute(dustData.col, 3));
    dust = new THREE.Points(
      dg,
      new THREE.PointsMaterial({
        size: 0.028,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    dust.frustumCulled = false;
    scene.add(dust);
  }

  function emitDust(p) {
    const i = dustData.next;
    dustData.next = (i + 1) % dustData.life.length;
    dustData.pos[i * 3] = p.x + (Math.random() - 0.5) * 0.04;
    dustData.pos[i * 3 + 1] = p.y + (Math.random() - 0.5) * 0.03;
    dustData.pos[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.04;
    dustData.vel[i * 3] = (Math.random() - 0.5) * 0.05;
    dustData.vel[i * 3 + 1] = -0.06 - Math.random() * 0.05;
    dustData.vel[i * 3 + 2] = (Math.random() - 0.5) * 0.05;
    dustData.life[i] = 1;
  }

  function updateParticles(dt) {
    const mp = motes.geometry.attributes.position;
    for (let i = 0; i < mp.count; i++) {
      mp.setY(i, mp.getY(i) + Math.sin(st.time * 0.4 + i) * 0.0006 + 0.0012);
      if (mp.getY(i) > 2.8) mp.setY(i, 0.2);
    }
    mp.needsUpdate = true;

    for (let i = 0; i < dustData.life.length; i++) {
      if (dustData.life[i] <= 0) {
        dustData.col[i * 3] = dustData.col[i * 3 + 1] = dustData.col[i * 3 + 2] = 0;
        continue;
      }
      dustData.life[i] -= dt / 1.3;
      for (let k = 0; k < 3; k++) dustData.pos[i * 3 + k] += dustData.vel[i * 3 + k] * dt;
      const l = Math.max(0, dustData.life[i]);
      dustData.col[i * 3] = 1.0 * l;
      dustData.col[i * 3 + 1] = 0.84 * l;
      dustData.col[i * 3 + 2] = 0.5 * l;
    }
    dust.geometry.attributes.position.needsUpdate = true;
    dust.geometry.attributes.color.needsUpdate = true;
  }

  /* ------------------------------------------------------------------
     CUTSCENE
     ------------------------------------------------------------------ */
  const D1 = 3.6;
  const D2 = 3.8;
  const D3 = 2.9;

  function playCutscene(onDone) {
    if (!initialized) return;
    // Reset table state
    st.out = false;
    st.outT = 0;
    st.blowing = false;
    st.envelopeReady = false;
    st.envelopePrompt = false;
    st.reveal = 0;
    st.revealTarget = 0;
    candles.forEach((c) => {
      c.flame.visible = true;
      c.flame.scale.set(1, 1, 1);
      c.flame.rotation.set(0, 0, 0);
      c.glow.visible = true;
      c.smoke.forEach((s) => (s.sp.material.opacity = 0));
    });

    const C = CANDLE_C;
    const a0 = (Math.PI * 3) / 4;
    const orbitStart = new THREE.Vector3(C.x + Math.cos(a0) * 1.05, C.y + 0.02, C.z + Math.sin(a0) * 1.05);
    const aEnd = a0 - Math.PI * 2 * 1.1;
    const orbitEnd = new THREE.Vector3(C.x + Math.cos(aEnd) * 1.05, C.y + 0.02, C.z + Math.sin(aEnd) * 1.05);

    const curve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.8, 2.0, 3.0),
      new THREE.Vector3(-5.2, 2.4, 1.8),
      new THREE.Vector3(-4.0, 1.6, 2.2),
      new THREE.Vector3(-3.0, 2.0, 1.3),
      orbitStart
    ]);
    const restQ = restQuat(landing.pos, landing.normal);
    const approach = landing.pos.clone().addScaledVector(landing.normal, 0.45).add(new THREE.Vector3(-0.2, 0.2, 0.25));
    const curve3 = new THREE.CatmullRomCurve3([orbitEnd, new THREE.Vector3(-0.4, 1.85, 1.1), approach, landing.pos.clone()]);

    st.cut = { t: 0, curve1, curve3, a0, restQ, onDone };
    st.mode = "cutscene";
    flapMode = "flying";

    bfGroup.visible = true;
    const p0 = curve1.getPointAt(0);
    bfGroup.position.copy(p0);
    bfPrevPos.copy(p0);

    camPos.copy(CAM0);
    camLook.copy(C);
    camTargetPos.copy(CAM0);
    camTargetLook.copy(C);
  }

  function updateCutscene(dt) {
    const c = st.cut;
    c.t += dt;
    const C = CANDLE_C;
    let pos;
    let landBlend = 0;

    if (c.t < D1) {
      const u = c.t / D1;
      pos = c.curve1.getPointAt(ease(u));
      pos.y += Math.sin(u * Math.PI * 5) * 0.07;
      const dist = pos.distanceTo(C);
      st.revealTarget = clamp(1 - (dist - 1.1) / 4.8, 0, 1) * 0.72;
      camTargetPos.lerpVectors(CAM0, CAM1, ease(u));
      camTargetLook.lerpVectors(C, pos, 0.45);
    } else if (c.t < D1 + D2) {
      const u = (c.t - D1) / D2;
      const a = c.a0 - u * Math.PI * 2 * 1.1;
      const r = 1.05 + 0.08 * Math.sin(u * Math.PI * 4);
      pos = new THREE.Vector3(C.x + Math.cos(a) * r, C.y + 0.02 + 0.14 * Math.sin(u * Math.PI * 4), C.z + Math.sin(a) * r);
      st.revealTarget = 0.72 + 0.28 * smooth(0, 1, u);
      camTargetPos.lerpVectors(CAM1, CAM2, ease(u));
      camTargetLook.lerpVectors(vTmp2.copy(C).add(new THREE.Vector3(0, -0.35, 0)), pos, 0.3);
    } else if (c.t < D1 + D2 + D3) {
      const u = (c.t - D1 - D2) / D3;
      pos = c.curve3.getPointAt(ease(u));
      pos.y += Math.sin(u * Math.PI * 5) * 0.05 * (1 - u);
      landBlend = smooth(0.78, 1, u);
      st.revealTarget = 1;
      camTargetPos.lerpVectors(CAM2, CAM_FINAL, ease(u));
      camTargetLook.lerpVectors(pos, LOOK_FINAL, ease(u));
      if (u > 0.9) flapMode = "resting";
    } else {
      pos = landing.pos.clone();
      moveButterfly(pos, dt, 1, c.restQ);
      bfGroup.quaternion.copy(c.restQ);
      flapMode = "resting";
      st.mode = "idle";
      st.cut = null;
      if (typeof c.onDone === "function") c.onDone();
      return;
    }

    moveButterfly(pos, dt, landBlend, c.restQ);
    if (flapMode === "flying" && Math.random() < 0.8) emitDust(pos);
  }

  function flutterTo(obj) {
    const info = perchInfo(obj);
    const from = bfGroup.position.clone();
    const mid = from.clone().lerp(info.pos, 0.5).add(new THREE.Vector3(0, 0.45, 0.15));
    st.flutter = {
      t: 0,
      dur: 1.4,
      curve: new THREE.CatmullRomCurve3([from, mid, info.pos.clone().addScaledVector(info.normal, 0.2), info.pos]),
      restQ: restQuat(info.pos, info.normal)
    };
    st.mode = "flutter";
    flapMode = "flying";
  }

  function updateFlutter(dt) {
    const f = st.flutter;
    f.t += dt;
    const u = Math.min(1, f.t / f.dur);
    const pos = f.curve.getPointAt(ease(u));
    moveButterfly(pos, dt, smooth(0.7, 1, u), f.restQ);
    if (Math.random() < 0.6) emitDust(pos);
    if (u >= 1) {
      bfGroup.quaternion.copy(f.restQ);
      flapMode = "resting";
      st.mode = "idle";
      st.flutter = null;
    }
  }

  /* ------------------------------------------------------------------
     MAIN LOOP
     ------------------------------------------------------------------ */
  function updateLights(dt) {
    st.reveal += (st.revealTarget - st.reveal) * (1 - Math.exp(-dt * 3));
    const r = st.reveal;
    const t = st.time;
    const flick = 0.9 + 0.06 * Math.sin(t * 13.1) + 0.04 * Math.sin(t * 7.3 + 1.2) + 0.03 * Math.sin(t * 23.7);

    if (st.out) st.outT = Math.min(1, st.outT + dt / 1.2);
    const out = st.out ? st.outT : 0;

    candleLight.intensity = (0.55 + r * 1.9) * flick * (1 - out) * (st.blowing ? 0.6 : 1);
    candleLight.distance = 1.8 + r * 8;
    ambient.intensity = 0.015 + r * 0.13 + out * 0.05;
    hemi.intensity = r * 0.16;
    keySpot.intensity = r * 0.75 * (1 - out * 0.65);
    moonLight.intensity = out * 0.38;
    bfLight.intensity = 0.5 - r * 0.25;

    motes.material.opacity = r * 0.55 * (1 - out * 0.7);

    candles.forEach((c, i) => {
      const f = 0.9 + 0.08 * Math.sin(t * 15 + c.phase) + 0.05 * Math.sin(t * 9.1 + c.phase * 2);
      if (!st.out) {
        const lean = st.blowing ? 0.7 : Math.sin(t * 2.3 + c.phase) * 0.06;
        c.flame.rotation.z += (lean - c.flame.rotation.z) * (1 - Math.exp(-dt * 10));
        const sy = st.blowing ? 0.55 : f;
        c.flame.scale.set(1, sy, 1);
        c.glow.material.opacity = 0.7 + 0.3 * f;
        c.glow.scale.setScalar(0.4 + 0.04 * f);
      } else {
        const k = Math.max(0, 1 - st.outT * 4);
        c.flame.scale.setScalar(k * 0.8 + 0.0001);
        c.flame.visible = k > 0.01;
        c.glow.material.opacity = Math.max(0, 1 - st.outT * 2);
        c.smoke.forEach((s) => {
          const lt = st.outSmokeT - s.delay;
          if (lt < 0) return;
          const u = lt / 2.6;
          if (u > 1) {
            s.sp.material.opacity = 0;
            return;
          }
          s.sp.position.set((c.wickX || 0) + Math.sin(u * 6 + i) * s.drift, c.baseY + u * 0.75, 0);
          s.sp.scale.setScalar(0.05 + u * 0.22);
          s.sp.material.opacity = 0.42 * Math.sin(Math.PI * u);
        });
      }
    });
    if (st.out) st.outSmokeT += dt;

    envGlow.material.opacity = st.envelopePrompt ? 0.24 + 0.16 * Math.sin(t * 2.6) : 0;
  }

  function updateCamera(dt) {
    if (st.mode !== "cutscene") {
      camTargetPos.copy(CAM_FINAL).add(new THREE.Vector3(pointer.x * 0.35, -pointer.y * 0.15, 0));
      camTargetLook.copy(LOOK_FINAL);
    }
    const k = 1 - Math.exp(-dt * 2.4);
    camPos.lerp(camTargetPos, k);
    camLook.lerp(camTargetLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  function updatePrompt() {
    if (!promptEl) return;
    if (!st.envelopePrompt) {
      promptEl.classList.add("is-hidden");
      return;
    }
    const p = envelopeGroup.position.clone().add(new THREE.Vector3(0, 0.12, 0.38));
    p.project(camera);
    const w = host.clientWidth;
    const h = host.clientHeight;
    promptEl.style.left = `${((p.x + 1) / 2) * w}px`;
    promptEl.style.top = `${((1 - p.y) / 2) * h}px`;
    promptEl.classList.remove("is-hidden");
  }

  function loop() {
    requestAnimationFrame(loop);
    if (!host || host.offsetParent === null) {
      clock.getDelta();
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    st.time += dt;

    if (st.mode === "cutscene") updateCutscene(dt);
    else if (st.mode === "flutter") updateFlutter(dt);

    // Wing flap (full downstroke-to-upstroke during flight, gentle breathing when perched)
    let ang;
    if (flapMode === "flying") {
      ang = -0.34 + 1.32 * (0.5 + 0.5 * Math.sin(st.time * 28));
      bfInner.position.y = Math.sin(st.time * 28 + Math.PI) * 0.008;
    } else {
      ang = 0.22 + 0.72 * (0.5 + 0.5 * Math.sin(st.time * 2.1));
      bfInner.position.y = 0;
    }
    wingL.rotation.z = -ang;
    wingR.rotation.z = ang;

    updateLights(dt);
    updateParticles(dt);
    updateCamera(dt);
    updatePrompt();
    renderer.render(scene, camera);
  }

  /* ------------------------------------------------------------------
     INPUT
     ------------------------------------------------------------------ */
  const raycaster = { r: null, v: null };
  function pick(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.v.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.r.setFromCamera(raycaster.v, camera);
    const targets = st.envelopeReady ? [envelopeGroup, ...perchRoots] : perchRoots;
    const hits = raycaster.r.intersectObjects(targets, true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o) {
      if (o === envelopeGroup) return { type: "envelope" };
      if (o.userData && o.userData.perch) return { type: "flower", obj: o };
      o = o.parent;
    }
    return null;
  }

  function bindInput() {
    const el = renderer.domElement;
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (st.mode === "cutscene") {
        el.style.cursor = "default";
        return;
      }
      const hit = pick(e);
      el.style.cursor = hit ? "pointer" : "default";
    });
    el.addEventListener("pointerdown", (e) => {
      pointer.downX = e.clientX;
      pointer.downY = e.clientY;
    });
    el.addEventListener("pointerup", (e) => {
      if (Math.hypot(e.clientX - pointer.downX, e.clientY - pointer.downY) > 6) return;
      if (st.mode === "cutscene") return;
      const hit = pick(e);
      if (!hit) return;
      if (hit.type === "envelope" && envelopeCb) envelopeCb();
      else if (hit.type === "flower") flutterTo(hit.obj);
    });
    if (promptEl) {
      promptEl.addEventListener("click", () => {
        if (st.envelopeReady && envelopeCb) envelopeCb();
      });
    }
  }

  function resize() {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  /* ------------------------------------------------------------------
     PUBLIC API
     ------------------------------------------------------------------ */
  function isSupported() {
    if (!window.THREE) return false;
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (_) {
      return false;
    }
  }

  function init(hostEl, promptElement, options) {
    if (initialized) {
      resize();
      return true;
    }
    THREE = window.THREE;
    host = hostEl;
    promptEl = promptElement;
    if (options && options.envelopeLabel) envelopeLabel = options.envelopeLabel;
    if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor("#0b080a");
    host.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 60);
    clock = new THREE.Clock();

    UP = new THREE.Vector3(0, 1, 0);
    bfPrevPos = new THREE.Vector3();
    qFlight = new THREE.Quaternion();
    qTmp = new THREE.Quaternion();
    mTmp = new THREE.Matrix4();
    vTmp = new THREE.Vector3();
    vTmp2 = new THREE.Vector3();
    camPos = new THREE.Vector3();
    camLook = new THREE.Vector3();
    camTargetPos = new THREE.Vector3();
    camTargetLook = new THREE.Vector3();
    raycaster.r = new THREE.Raycaster();
    raycaster.v = new THREE.Vector2();

    ambient = new THREE.AmbientLight("#f3d9cf", 0.015);
    hemi = new THREE.HemisphereLight("#ffe1c4", "#2a1c22", 0);
    keySpot = new THREE.SpotLight("#ffc690", 0, 0, 0.85, 0.85);
    keySpot.position.set(-1.2, 4.6, 2.6);
    keySpot.target.position.set(0.0, 0.3, 0.3);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.set(1024, 1024);
    keySpot.shadow.bias = -0.0008;
    keySpot.shadow.camera.near = 1;
    keySpot.shadow.camera.far = 12;
    moonLight = new THREE.DirectionalLight("#9fb2d6", 0);
    moonLight.position.set(-3, 4, -2);
    scene.add(ambient, hemi, keySpot, keySpot.target, moonLight);

    buildRoom();
    buildCake();
    buildBouquet();
    buildEnvelope();
    buildButterfly();
    buildParticles();

    CAM0 = new THREE.Vector3(-4.6, 2.0, 6.4);
    CAM1 = new THREE.Vector3(-3.0, 2.3, 4.6);
    CAM2 = new THREE.Vector3(-1.0, 2.8, 5.1);
    CAM_FINAL = new THREE.Vector3(0.0, 3.0, 5.6);
    LOOK_FINAL = new THREE.Vector3(-0.05, 0.62, 0.35);
    camPos.copy(CAM0);
    camLook.copy(CANDLE_C);
    camTargetPos.copy(CAM0);
    camTargetLook.copy(CANDLE_C);

    st.outSmokeT = 0;
    bindInput();
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(host);
    else window.addEventListener("resize", resize);

    initialized = true;
    loop();
    return true;
  }

  /* ------------------------------------------------------------------
     PAGE 2: INTERACTIVE 3D BUTTERFLY SPECIMEN PREVIEW
     ------------------------------------------------------------------ */
  let prev = null;

  function initPreview(hostEl) {
    if (!isSupported()) return false;
    if (prev) {
      prev.resizePrev();
      return true;
    }
    THREE = window.THREE;
    if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;

    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.04;
    r.setClearColor(0x000000, 0);
    hostEl.innerHTML = "";
    hostEl.appendChild(r.domElement);

    const sc = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    cam.position.set(0, 1.42, 1.28);
    cam.lookAt(0, 0, 0.04);

    sc.add(new THREE.AmbientLight("#fff6f3", 0.78));
    const key = new THREE.DirectionalLight("#fff0e6", 0.95);
    key.position.set(1.8, 3.2, 2.0);
    sc.add(key);
    const rim = new THREE.DirectionalLight("#f2cad6", 0.42);
    rim.position.set(-2.0, 1.4, -1.5);
    sc.add(rim);

    const root = new THREE.Group();
    sc.add(root);

    const W = 0.92;
    const H = (W * 128) / 152;
    const wingMat = new THREE.MeshStandardMaterial({
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.45,
      metalness: 0.06
    });
    const mkWing = (left) => {
      const g = new THREE.PlaneGeometry(W / 2, H, 1, 1);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (left ? 0 : 0.5));
      g.translate(left ? -W / 4 : W / 4, 0, 0);
      g.rotateX(-Math.PI / 2);
      g.translate(0, 0, 0.078 * H);
      return new THREE.Mesh(g, wingMat);
    };
    const wL = mkWing(true);
    const wR = mkWing(false);
    wL.visible = wR.visible = false;
    root.add(wL, wR);

    const bMat = new THREE.MeshStandardMaterial({ color: "#6f2b3c", roughness: 0.55 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.24, 6, 12), bMat);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.03;
    root.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), bMat);
    head.position.z = -0.12;
    root.add(head);
    [-1, 1].forEach((s) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.014, 0.014, -0.14),
        new THREE.Vector3(s * 0.068, 0.065, -0.23),
        new THREE.Vector3(s * 0.118, 0.075, -0.32)
      ]);
      root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.005, 6), bMat));
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), bMat);
      tip.position.set(s * 0.118, 0.075, -0.32);
      root.add(tip);
    });

    const pPtr = { x: 0, y: 0 };
    const card = hostEl.closest(".bf-preview-card") || hostEl;
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      pPtr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pPtr.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    });
    card.addEventListener("pointerleave", () => {
      pPtr.x = 0;
      pPtr.y = 0;
    });

    const resizePrev = () => {
      const w = Math.max(1, hostEl.clientWidth);
      const h = Math.max(1, hostEl.clientHeight);
      r.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    resizePrev();
    if (window.ResizeObserver) new ResizeObserver(resizePrev).observe(hostEl);

    const pClock = new THREE.Clock();
    let pTime = 0;
    prev = { r, sc, cam, root, wL, wR, bMat, tex: null, hostEl, resizePrev };

    (function prevLoop() {
      requestAnimationFrame(prevLoop);
      if (!prev || prev.hostEl.offsetParent === null) {
        pClock.getDelta();
        return;
      }
      const dt = Math.min(pClock.getDelta(), 0.05);
      pTime += dt;
      const flap = 0.08 + 0.62 * (0.5 + 0.5 * Math.sin(pTime * 2.6));
      wL.rotation.z = -flap;
      wR.rotation.z = flap;
      root.position.y = Math.sin(pTime * 1.8) * 0.03;

      const targetRotY = pPtr.x * 0.55 + Math.sin(pTime * 0.7) * 0.14;
      const targetRotX = pPtr.y * 0.3 + 0.06;
      root.rotation.y += (targetRotY - root.rotation.y) * (1 - Math.exp(-dt * 5));
      root.rotation.x += (targetRotX - root.rotation.x) * (1 - Math.exp(-dt * 5));
      r.render(sc, cam);
    })();

    return true;
  }

  function setPreviewButterfly(bfState) {
    if (!prev) return;
    const BFLY = window.BUTTERFLY_STUDIO;
    buildWingTextureFromState(bfState, "bfprev3d-", (tex) => {
      if (prev.tex) prev.tex.dispose();
      prev.tex = tex;
      prev.wL.material.map = tex;
      prev.wL.material.needsUpdate = true;
      prev.wL.visible = prev.wR.visible = true;
    });
    const accent = BFLY.getAccent(bfState.accent);
    prev.bMat.color.set(accent.color);
  }

  return {
    isSupported,
    init,
    initPreview,
    setPreviewButterfly,
    setButterfly,
    playCutscene,
    setEnvelopeReady(v) {
      st.envelopeReady = !!v;
      st.envelopePrompt = !!v;
    },
    setEnvelopePrompt(v) {
      st.envelopePrompt = !!v;
    },
    onEnvelopeOpen(cb) {
      envelopeCb = cb;
    },
    setBlowing(v) {
      st.blowing = !!v && !st.out;
    },
    extinguish() {
      st.blowing = false;
      st.out = true;
      st.outT = 0;
      st.outSmokeT = 0;
    }
  };
})();
