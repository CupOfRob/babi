/**
 * =====================================================================
 *  FOR BABI — Story Flow Controller
 *  1. Hello, Babi -> Proceed
 *  2. Dedicated Butterfly Customizer -> Set it free
 *  3. Dark-to-Candlelight Cutscene (butterfly flies into dark toward faint
 *     light -> reveals birthday cake -> orbits cake -> lands on her IRL bouquet
 *     next to cake & envelope)
 *  4. Open Envelope (your message) -> Blow out the 3 candles -> Happy Birthday Pop-up!
 * =====================================================================
 */
(function () {
  const AUD = window.ATELIER_AUDIO;
  const BFLY = window.BUTTERFLY_STUDIO;
  const TBL = window.TABLE_SCENE;
  const S3D = window.SCENE_3D;
  let using3D = false;
  let using3DPreview = false;

  // Personalization defaults merged with js/config.js + optional URL hash
  const config = Object.assign(
    {
      recipientName: "Precious Mika",
      nickname: "Babi",
      senderName: "",
      birthdayDate: "December 25",
      helloGreeting: "Hello, Babi.",
      helloSubtext: "I made a little something for you.",
      letterHeading: "For my Babi,",
      letterBody:
        "I kept thinking about the flowers I gave you, Mika — the soft blue wrap, the red and blue roses, and the pink lilies in the middle.\n\nSo I put them right here next to your cake so they never wilt. Thank you for bringing so much warmth and sweetness into my days. I hope this year is kind to you in every quiet way.",
      popupHeading: "Happy Birthday, Precious Mika.",
      popupSubtext:
        "May everything you just wished for find its way to you, Babi. I'm always cheering for you."
    },
    window.BIRTHDAY_CONFIG || {}
  );

  // Custom Butterfly State
  const bfState = {
    shape: "swallowtail",
    color: "blush",
    accent: "rosewood",
    pattern: "veins",
    shimmer: true
  };

  // Interactive Table Progress State
  // "cutscene" | "envelope" | "candles" | "celebrated"
  let tablePhase = "cutscene";
  let cutsceneCtrl = null;

  // DOM References
  const el = {
    sceneHello: document.getElementById("scene-hello"),
    sceneButterfly: document.getElementById("scene-butterfly"),
    sceneTable: document.getElementById("scene-table"),

    helloTitle: document.getElementById("hello-title"),
    helloSub: document.getElementById("hello-sub"),
    btnProceed: document.getElementById("btn-proceed"),

    bfPreviewHost: document.getElementById("bf-preview-host"),
    bfShapeOptions: document.getElementById("bf-shape-options"),
    bfColorOptions: document.getElementById("bf-color-options"),
    bfAccentOptions: document.getElementById("bf-accent-options"),
    bfPatternOptions: document.getElementById("bf-pattern-options"),
    btnSetFree: document.getElementById("btn-set-free"),

    tableStageBox: document.getElementById("table-stage-box"),
    scene3dHost: document.getElementById("scene3d-host"),
    env3dPrompt: document.getElementById("env3d-prompt"),
    tableSvg: document.getElementById("table-svg"),
    darknessVeil: document.getElementById("darkness-veil"),
    cutsceneButterflyHost: document.getElementById("cutscene-butterfly-host"),
    tableCaption: document.getElementById("table-caption"),
    blowControls: document.getElementById("blow-controls"),
    btnBlowCandles: document.getElementById("btn-blow-candles"),
    candleHoldFill: document.getElementById("candle-hold-fill"),
    candleHoldLabel: document.getElementById("candle-hold-label"),

    // Envelope Letter Modal
    letterModal: document.getElementById("letter-modal"),
    letterDate: document.getElementById("letter-date"),
    letterHeading: document.getElementById("letter-heading"),
    letterBody: document.getElementById("letter-body"),
    letterSignoff: document.getElementById("letter-signoff"),
    btnCloseLetter: document.getElementById("btn-close-letter"),
    btnCloseLetterLabel: document.getElementById("btn-close-letter-label"),

    // Final Happy Birthday Pop-Up
    birthdayPopup: document.getElementById("birthday-popup"),
    popupDate: document.getElementById("popup-date"),
    popupHeading: document.getElementById("popup-heading"),
    popupSubtext: document.getElementById("popup-subtext"),
    popupSignoff: document.getElementById("popup-signoff"),
    btnStayTable: document.getElementById("btn-stay-table"),
    btnReplayCutscene: document.getElementById("btn-replay-cutscene"),

    // Personalize Modal
    openPersonalizeBtn: document.getElementById("open-personalize-btn"),
    personalizeModal: document.getElementById("personalize-modal"),
    closePersonalizeBtn: document.getElementById("close-personalize-btn"),
    personalizeForm: document.getElementById("personalize-form"),
    cfgSender: document.getElementById("cfg-sender"),
    cfgDate: document.getElementById("cfg-date"),
    cfgLetter: document.getElementById("cfg-letter"),
    cfgPopup: document.getElementById("cfg-popup"),
    btnCopyLink: document.getElementById("btn-copy-link"),
    persFeedback: document.getElementById("pers-feedback"),

    petalShower: document.getElementById("petal-shower")
  };

  /* ===================================================================
     URL PERSONALIZATION ENCODING / DECODING
     =================================================================== */
  function encodePayload(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodePayload(str) {
    try {
      const pad = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
      const bin = atob(pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) {
      return null;
    }
  }

  function loadGiftFromURL() {
    const hash = window.location.hash || "";
    if (!hash.startsWith("#gift=")) return;
    const data = decodePayload(hash.slice(6));
    if (!data) return;
    if (typeof data.sn === "string") config.senderName = data.sn;
    if (typeof data.dt === "string" && data.dt.trim()) config.birthdayDate = data.dt;
    if (typeof data.bd === "string" && data.bd.trim()) config.letterBody = data.bd;
    if (typeof data.pp === "string" && data.pp.trim()) config.popupSubtext = data.pp;
  }

  function applyConfig() {
    const signoff = config.senderName.trim() ? `Love, ${config.senderName.trim()}` : "Always yours";
    const dateUpper = (config.birthdayDate || "DECEMBER 25").toUpperCase();

    el.helloTitle.textContent = config.helloGreeting;
    el.helloSub.textContent = config.helloSubtext;

    el.letterDate.textContent = dateUpper;
    el.letterHeading.textContent = config.letterHeading;
    el.letterBody.innerHTML = "";
    (config.letterBody || "")
      .split(/\n\s*\n/)
      .filter((p) => p.trim())
      .forEach((para) => {
        const pEl = document.createElement("p");
        pEl.textContent = para.trim();
        el.letterBody.appendChild(pEl);
      });
    el.letterSignoff.textContent = signoff;

    el.popupDate.textContent = dateUpper;
    el.popupHeading.textContent = config.popupHeading;
    el.popupSubtext.textContent = config.popupSubtext;
    el.popupSignoff.textContent = signoff;
  }

  /* ===================================================================
     SCENE MANAGEMENT
     =================================================================== */
  function showScene(name) {
    el.sceneHello.classList.remove("is-active");
    el.sceneButterfly.classList.remove("is-active");
    el.sceneTable.classList.remove("is-active");

    if (name === "hello") {
      el.sceneHello.classList.add("is-active");
    } else if (name === "butterfly") {
      el.sceneButterfly.classList.add("is-active");
      renderButterflyCustomizer();
    } else if (name === "table") {
      el.sceneTable.classList.add("is-active");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ===================================================================
     PAGE 2: MINIMAL BUTTERFLY CUSTOMIZER
     =================================================================== */
  function renderButterflyCustomizer() {
    if (S3D && S3D.isSupported()) {
      using3DPreview = S3D.initPreview(el.bfPreviewHost);
      if (using3DPreview) {
        S3D.setPreviewButterfly(bfState);
      }
    }
    if (!using3DPreview) {
      el.bfPreviewHost.innerHTML = BFLY.buildButterflySVG(bfState, {
        idPrefix: "bfprev-",
        flapState: "is-gentle"
      });
    }

    el.bfShapeOptions.innerHTML = BFLY.SHAPES.map(
      (s) =>
        `<button type="button" class="choice-pill ${bfState.shape === s.id ? "is-active" : ""}" data-bf-shape="${s.id}">${s.name}</button>`
    ).join("");

    el.bfColorOptions.innerHTML = BFLY.WING_COLORS.map(
      (c) =>
        `<button type="button" class="swatch-dot ${bfState.color === c.id ? "is-active" : ""}" style="background:${c.main};" title="${c.name}" aria-label="${c.name}" data-bf-color="${c.id}"></button>`
    ).join("");

    el.bfAccentOptions.innerHTML = BFLY.ACCENTS.map(
      (a) =>
        `<button type="button" class="swatch-dot ${bfState.accent === a.id ? "is-active" : ""}" style="background:${a.color};" title="${a.name}" aria-label="${a.name}" data-bf-accent="${a.id}"></button>`
    ).join("");

    el.bfPatternOptions.innerHTML = BFLY.PATTERNS.map(
      (p) =>
        `<button type="button" class="choice-pill ${bfState.pattern === p.id ? "is-active" : ""}" data-bf-pattern="${p.id}">${p.name}</button>`
    ).join("");
  }

  /* ===================================================================
     PAGE 3: CUTSCENE -> ENVELOPE -> BLOW CANDLES -> HAPPY BIRTHDAY POPUP
     =================================================================== */
  function startTableCutscene() {
    showScene("table");
    tablePhase = "cutscene";

    // Reset tabletop visuals cleanly
    el.tableStageBox.classList.remove("envelope-ready", "is-blowing", "candles-out");
    el.blowControls.classList.add("is-hidden");
    el.candleHoldFill.style.width = "0%";
    el.candleHoldLabel.textContent = "Hold to blow out your candles";
    el.tableCaption.textContent = "Follow the light\u2026";

    // Prefer Three.js 3D candlelit scene when supported (graceful fallback to 2D SVG)
    if (S3D && S3D.isSupported() && el.scene3dHost) {
      using3D = true;
      el.tableStageBox.classList.add("is-3d");
      S3D.init(el.scene3dHost, el.env3dPrompt, {
        envelopeLabel: `For ${config.nickname || "Babi"}`
      });
      S3D.onEnvelopeOpen(openEnvelopeLetter);
      S3D.setButterfly(bfState);
      setTimeout(() => {
        S3D.playCutscene(() => {
          tablePhase = "envelope";
          S3D.setEnvelopeReady(true);
          el.tableCaption.textContent = "Your butterfly found your flowers. Open the envelope beside them.";
          if (AUD) AUD.playStemTuck();
        });
      }, 260);
      return;
    }

    using3D = false;
    el.tableStageBox.classList.remove("is-3d");

    // 2D SVG fallback
    el.tableSvg.innerHTML = TBL.buildTableSVG();
    const trailEl = document.getElementById("cutscene-trail");
    const envGroup = document.getElementById("table-envelope-group");

    el.cutsceneButterflyHost.innerHTML = BFLY.buildButterflySVG(bfState, {
      idPrefix: "bfcut-",
      flapState: "is-flying"
    });

    if (envGroup) {
      envGroup.addEventListener("click", openEnvelopeLetter);
      envGroup.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openEnvelopeLetter();
        }
      });
    }

    cutsceneCtrl = TBL.createCutsceneController(
      el.darknessVeil,
      trailEl,
      el.cutsceneButterflyHost
    );

    setTimeout(() => {
      cutsceneCtrl.playCutscene(() => {
        tablePhase = "envelope";
        el.tableStageBox.classList.add("envelope-ready");
        el.tableCaption.textContent = "Your butterfly found your flowers. Open the envelope beside them.";
        if (AUD) AUD.playStemTuck();
      });
    }, 320);
  }

  function openEnvelopeLetter() {
    if (tablePhase === "cutscene") return;
    el.btnCloseLetterLabel.textContent =
      tablePhase === "celebrated" ? "Close letter" : "Blow out your candles";
    el.letterModal.classList.add("is-open");
    el.letterModal.setAttribute("aria-hidden", "false");
  }

  function closeEnvelopeLetter() {
    el.letterModal.classList.remove("is-open");
    el.letterModal.setAttribute("aria-hidden", "true");

    if (tablePhase === "envelope") {
      tablePhase = "candles";
      if (using3D && S3D) S3D.setEnvelopePrompt(false);
      el.tableCaption.textContent = "Close your eyes, Babi \u2014 make a wish and blow out your candles.";
      el.blowControls.classList.remove("is-hidden");
    }
  }

  /* ===================================================================
     HOLD-TO-BLOW-OUT CANDLES & HAPPY BIRTHDAY POP-UP
     =================================================================== */
  let blowRaf = null;
  let blowStart = 0;
  const BLOW_MS = 1200;

  function startCandleBlow(e) {
    if (tablePhase !== "candles") return;
    e.preventDefault();
    el.tableStageBox.classList.add("is-blowing");
    if (using3D && S3D) S3D.setBlowing(true);
    el.candleHoldLabel.textContent = "Keep holding\u2026";
    blowStart = performance.now();

    function frame(now) {
      const pct = Math.min(1, (now - blowStart) / BLOW_MS);
      el.candleHoldFill.style.width = `${(pct * 100).toFixed(1)}%`;
      if (pct >= 1) {
        extinguishCandles();
      } else {
        blowRaf = requestAnimationFrame(frame);
      }
    }
    blowRaf = requestAnimationFrame(frame);
  }

  function cancelCandleBlow() {
    if (tablePhase !== "candles") return;
    cancelAnimationFrame(blowRaf);
    el.tableStageBox.classList.remove("is-blowing");
    if (using3D && S3D) S3D.setBlowing(false);
    el.candleHoldFill.style.width = "0%";
    el.candleHoldLabel.textContent = "Hold to blow out your candles";
  }

  function extinguishCandles() {
    tablePhase = "celebrated";
    cancelAnimationFrame(blowRaf);
    el.tableStageBox.classList.remove("is-blowing");
    el.tableStageBox.classList.add("candles-out");
    if (using3D && S3D) S3D.extinguish();
    el.blowControls.classList.add("is-hidden");
    el.tableCaption.textContent = "Tap any flower on your bouquet to watch your butterfly flutter over.";

    if (AUD) AUD.playWishChime();
    launchPetalDrift();

    // Let her watch the smoke curl up for a soft beat, then reveal the Happy Birthday pop-up!
    setTimeout(() => {
      el.birthdayPopup.classList.add("is-open");
      el.birthdayPopup.setAttribute("aria-hidden", "false");
    }, 1050);
  }

  function launchPetalDrift() {
    el.petalShower.innerHTML = "";
    const colors = ["#F1B8C2", "#DF7F96", "#FADCE2", "#AFCAD9", "#FAF2F4"];
    for (let i = 0; i < 24; i++) {
      const node = document.createElement("div");
      node.className = "shower-petal";
      const size = 13 + Math.random() * 11;
      node.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      node.style.animationDelay = `${(Math.random() * 0.85).toFixed(2)}s`;
      node.style.setProperty("--dur", `${(3.6 + Math.random() * 2.4).toFixed(2)}s`);
      node.style.setProperty("--drift", `${((Math.random() - 0.5) * 140).toFixed(0)}px`);
      node.style.setProperty("--spin", `${((Math.random() > 0.5 ? 1 : -1) * (150 + Math.random() * 220)).toFixed(0)}deg`);
      node.innerHTML = `<svg width="${size.toFixed(0)}" height="${(size * 0.62).toFixed(0)}" viewBox="-14 -8 28 16"><path d="M-13 0 C-6 -7 6 -7 13 0 C6 6 -6 6 -13 0 Z" fill="${colors[i % colors.length]}" opacity="0.88"/></svg>`;
      el.petalShower.appendChild(node);
    }
    setTimeout(() => {
      el.petalShower.innerHTML = "";
    }, 6600);
  }

  /* ===================================================================
     MUSIC & PERSONALIZATION HELPERS
     =================================================================== */
  function syncMusicButtons(playing) {
    [el.btnMusicBf, el.btnMusicTable].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
      const txt = btn.querySelector(".music-text");
      if (txt) txt.textContent = playing ? "Playing" : "Soft tune";
    });
  }

  async function copyText(str) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(str);
    } else {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  }

  /* ===================================================================
     EVENT WIRING
     =================================================================== */
  function bindEvents() {
    // Page 1 -> Page 2
    el.btnProceed.addEventListener("click", () => showScene("butterfly"));

    // Page 2: Butterfly customization
    el.bfShapeOptions.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bf-shape]");
      if (!b) return;
      bfState.shape = b.dataset.bfShape;
      renderButterflyCustomizer();
    });

    el.bfColorOptions.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bf-color]");
      if (!b) return;
      bfState.color = b.dataset.bfColor;
      renderButterflyCustomizer();
    });

    el.bfAccentOptions.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bf-accent]");
      if (!b) return;
      bfState.accent = b.dataset.bfAccent;
      renderButterflyCustomizer();
    });

    el.bfPatternOptions.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bf-pattern]");
      if (!b) return;
      bfState.pattern = b.dataset.bfPattern;
      renderButterflyCustomizer();
    });

    // Page 2 -> Page 3 Cutscene!
    el.btnSetFree.addEventListener("click", startTableCutscene);

    // Clicking any flower on her recreated bouquet after cutscene lets her butterfly flutter over
    el.tableSvg.addEventListener("click", (e) => {
      if (tablePhase === "cutscene" || !cutsceneCtrl) return;
      const perchEl = e.target.closest("[data-perch]");
      if (!perchEl) return;
      cutsceneCtrl.flutterToBouquetPerch(perchEl.dataset.perch);
    });

    // Letter modal close -> move to candle blow-out
    el.btnCloseLetter.addEventListener("click", closeEnvelopeLetter);

    // Hold-to-blow-out candles
    el.btnBlowCandles.addEventListener("pointerdown", startCandleBlow);
    el.btnBlowCandles.addEventListener("pointerup", cancelCandleBlow);
    el.btnBlowCandles.addEventListener("pointerleave", cancelCandleBlow);
    el.btnBlowCandles.addEventListener("pointercancel", cancelCandleBlow);
    el.btnBlowCandles.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !e.repeat) startCandleBlow(e);
    });
    el.btnBlowCandles.addEventListener("keyup", cancelCandleBlow);

    // Final Happy Birthday Pop-up actions
    el.btnStayTable.addEventListener("click", () => {
      el.birthdayPopup.classList.remove("is-open");
      el.birthdayPopup.setAttribute("aria-hidden", "true");
    });

    el.btnReplayCutscene.addEventListener("click", () => {
      el.birthdayPopup.classList.remove("is-open");
      el.birthdayPopup.setAttribute("aria-hidden", "true");
      startTableCutscene();
    });

    // Personalize modal
    el.openPersonalizeBtn.addEventListener("click", () => {
      el.cfgSender.value = config.senderName;
      el.cfgDate.value = config.birthdayDate;
      el.cfgLetter.value = config.letterBody;
      el.cfgPopup.value = config.popupSubtext;
      el.persFeedback.textContent = "";
      el.personalizeModal.classList.add("is-open");
      el.personalizeModal.setAttribute("aria-hidden", "false");
    });

    el.closePersonalizeBtn.addEventListener("click", () => {
      el.personalizeModal.classList.remove("is-open");
      el.personalizeModal.setAttribute("aria-hidden", "true");
    });

    el.personalizeModal.addEventListener("click", (e) => {
      if (e.target === el.personalizeModal) {
        el.personalizeModal.classList.remove("is-open");
        el.personalizeModal.setAttribute("aria-hidden", "true");
      }
    });

    el.personalizeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      config.senderName = el.cfgSender.value.trim();
      config.birthdayDate = el.cfgDate.value.trim() || "December 25";
      config.letterBody = el.cfgLetter.value.trim() || config.letterBody;
      config.popupSubtext = el.cfgPopup.value.trim() || config.popupSubtext;
      applyConfig();
      el.personalizeModal.classList.remove("is-open");
      el.personalizeModal.setAttribute("aria-hidden", "true");
    });

    el.btnCopyLink.addEventListener("click", async () => {
      config.senderName = el.cfgSender.value.trim();
      config.birthdayDate = el.cfgDate.value.trim() || "December 25";
      config.letterBody = el.cfgLetter.value.trim() || config.letterBody;
      config.popupSubtext = el.cfgPopup.value.trim() || config.popupSubtext;
      applyConfig();
      const url =
        window.location.href.split("#")[0] +
        "#gift=" +
        encodePayload({
          sn: config.senderName,
          dt: config.birthdayDate,
          bd: config.letterBody,
          pp: config.popupSubtext
        });
      try {
        await copyText(url);
        el.persFeedback.textContent = "PERSONALIZED LINK COPIED!";
      } catch (_) {
        el.persFeedback.textContent = "COULD NOT COPY AUTOMATICALLY";
      }
    });
  }

  function init() {
    loadGiftFromURL();
    applyConfig();
    bindEvents();
    showScene("hello");
  }

  init();
})();
