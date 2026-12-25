/**
 * =====================================================================
 *  BOTANICAL BUTTERFLY CUSTOMIZER & CURVED FLIGHT ENGINE
 *  Natural-history illustrated butterflies with realistic wing flapping,
 *  hand-inked dotted flight trails, and smooth petal-to-petal flight
 *  toward Mika's recreated real-life bouquet.
 * =====================================================================
 */
window.BUTTERFLY_STUDIO = (function () {
  const SHAPES = [
    { id: "swallowtail", name: "Swallowtail", desc: "Graceful long curved tails" },
    { id: "monarch", name: "Silk Wing", desc: "Classic scalloped garden wings" },
    { id: "luna", name: "Luna Moth", desc: "Dreamy crescent tails" },
    { id: "morpho", name: "Velvet Morpho", desc: "Broad sweeping upper wings" }
  ];

  const WING_COLORS = [
    { id: "blush", name: "Petal Pink", main: "#F1AEBE", light: "#FDE4EA", deep: "#C76B83" },
    { id: "stargazer", name: "Stargazer Rose", main: "#DF7893", light: "#FAD4DF", deep: "#9D3B56" },
    { id: "sky", name: "Powder Blue", main: "#9CC4DC", light: "#E1F0F8", deep: "#5E8CA8" },
    { id: "lavender", name: "Soft Lilac", main: "#C3A8DA", light: "#ECE0F5", deep: "#8565A3" },
    { id: "ivory", name: "Pearl Cream", main: "#F4ECE0", light: "#FFFDF9", deep: "#C6B69F" },
    { id: "peach", name: "Warm Apricot", main: "#F2B296", light: "#FDE2D4", deep: "#C47555" }
  ];

  const ACCENTS = [
    { id: "rosewood", name: "Rosewood Ink", color: "#6F2B3C", dot: "#FBE5EA" },
    { id: "gold", name: "Antique Gold", color: "#B88E4A", dot: "#FFF5D6" },
    { id: "navy", name: "Midnight Blue", color: "#2D3C5C", dot: "#E2EEF8" },
    { id: "charcoal", name: "Botanical Ink", color: "#2A2527", dot: "#FAF4EE" },
    { id: "cream", name: "Soft Ivory", color: "#D6C5B2", dot: "#FFFFFF" }
  ];

  const PATTERNS = [
    { id: "veins", name: "Botanical Veins" },
    { id: "stars", name: "Starlight Dots" },
    { id: "eyespots", name: "Velvet Eyespots" },
    { id: "ombre", name: "Watercolor Edge" }
  ];

  function getShape(id) {
    return SHAPES.find((s) => s.id === id) || SHAPES[0];
  }
  function getWingColor(id) {
    return WING_COLORS.find((c) => c.id === id) || WING_COLORS[0];
  }
  function getAccent(id) {
    return ACCENTS.find((a) => a.id === id) || ACCENTS[0];
  }
  function getPattern(id) {
    return PATTERNS.find((p) => p.id === id) || PATTERNS[0];
  }

  /**
   * Returns one half-wing SVG group (RIGHT side; mirrored via scale(-1,1) for LEFT side).
   * Designed around origin (0,0) so flapping scales cleanly along the butterfly's spine!
   */
  function buildRightWingPaths(shapeId, wingColor, accent, patternId, shimmer, idPrefix) {
    const p = idPrefix || "bf-";
    let upperPath, lowerPath;

    if (shapeId === "swallowtail") {
      upperPath = "M2 -6 C18 -36 52 -46 62 -28 C68 -16 54 2 34 8 C20 12 8 6 2 2 Z";
      lowerPath = "M2 2 C22 4 46 14 44 30 C42 40 30 42 26 52 C24 58 20 58 19 50 C18 40 12 42 4 32 C1 26 1 12 2 2 Z";
    } else if (shapeId === "luna") {
      upperPath = "M2 -6 C20 -34 56 -38 64 -18 C68 -6 50 6 32 9 C18 11 8 6 2 2 Z";
      lowerPath = "M2 2 C24 4 44 12 40 28 C36 42 24 54 26 68 C22 62 15 48 12 36 C6 30 2 18 2 2 Z";
    } else if (shapeId === "morpho") {
      upperPath = "M2 -6 C16 -42 54 -48 64 -24 C70 -10 56 8 34 11 C18 13 8 7 2 2 Z";
      lowerPath = "M2 2 C24 4 48 16 44 34 C40 48 18 48 6 34 C1 26 1 12 2 2 Z";
    } else {
      // monarch / silk wing
      upperPath = "M2 -5 C16 -34 48 -40 58 -22 C64 -10 48 6 30 9 C16 11 8 6 2 2 Z";
      lowerPath = "M2 2 C22 4 42 14 38 30 C34 44 16 44 6 32 C2 24 1 12 2 2 Z";
    }

    // Pattern overlays inside the right wing
    let patternSvg = "";
    if (patternId === "veins") {
      patternSvg = `
        <g stroke="${accent.color}" stroke-width="1.15" fill="none" opacity="0.52" stroke-linecap="round">
          <path d="M4 -3 C20 -14 38 -24 56 -24"/>
          <path d="M5 -1 C22 -8 40 -12 56 -11"/>
          <path d="M5 1 C20 0 36 2 48 2"/>
          <path d="M4 4 C16 10 28 18 36 28"/>
          <path d="M4 6 C12 16 18 26 22 38"/>
        </g>
        <g fill="${accent.dot}" opacity="0.82">
          <circle cx="54" cy="-21" r="1.9"/>
          <circle cx="52" cy="-12" r="1.7"/>
          <circle cx="46" cy="-4" r="1.6"/>
          <circle cx="35" cy="24" r="1.7"/>
          <circle cx="28" cy="33" r="1.6"/>
        </g>
      `;
    } else if (patternId === "stars") {
      patternSvg = `
        <g fill="${accent.dot}" opacity="0.9">
          <path d="M36 -18 L37.3 -14.3 L41 -13 L37.3 -11.7 L36 -8 L34.7 -11.7 L31 -13 L34.7 -14.3 Z"/>
          <circle cx="49" cy="-21" r="2.2"/>
          <circle cx="52" cy="-12" r="1.8"/>
          <circle cx="44" cy="-4" r="1.5"/>
          <circle cx="24" cy="-19" r="1.4"/>
          <circle cx="26" cy="20" r="2.1"/>
          <circle cx="33" cy="26" r="1.5"/>
          <circle cx="16" cy="28" r="1.6"/>
        </g>
        <path d="M4 -2 C20 -12 36 -18 52 -18" stroke="${accent.color}" stroke-width="0.9" fill="none" opacity="0.35"/>
      `;
    } else if (patternId === "eyespots") {
      patternSvg = `
        <g>
          <circle cx="38" cy="-14" r="8.5" fill="${accent.color}" opacity="0.72"/>
          <circle cx="38" cy="-14" r="5.2" fill="${wingColor.light}" opacity="0.92"/>
          <circle cx="38" cy="-14" r="2.6" fill="${accent.color}"/>
          <circle cx="39.5" cy="-15.5" r="1.1" fill="#FFFFFF"/>

          <circle cx="24" cy="21" r="6" fill="${accent.color}" opacity="0.68"/>
          <circle cx="24" cy="21" r="3.4" fill="${wingColor.light}" opacity="0.9"/>
          <circle cx="24" cy="21" r="1.7" fill="${accent.color}"/>
        </g>
      `;
    } else {
      // Watercolor ombre edge
      patternSvg = `
        <path d="M12 -8 C26 -24 44 -30 56 -22 C50 -10 34 -4 12 -8 Z" fill="${wingColor.light}" opacity="0.52"/>
        <path d="M8 8 C20 10 32 16 34 26 C24 30 14 22 8 8 Z" fill="${wingColor.light}" opacity="0.44"/>
        <path d="M4 -2 C22 -14 40 -20 56 -20" stroke="${accent.color}" stroke-width="0.8" fill="none" opacity="0.28"/>
      `;
    }

    const shimmerDust = shimmer
      ? `
        <g fill="#FFF2C6" opacity="0.78">
          <circle cx="28" cy="-10" r="1.1"/>
          <circle cx="44" cy="-17" r="1.2"/>
          <circle cx="34" cy="-25" r="0.9"/>
          <circle cx="20" cy="14" r="1.1"/>
          <circle cx="30" cy="21" r="1.0"/>
          <circle cx="16" cy="26" r="0.85"/>
        </g>`
      : "";

    return `
      <path d="${lowerPath}" fill="url(#${p}wing-grad)" stroke="${accent.color}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="${upperPath}" fill="url(#${p}wing-grad)" stroke="${accent.color}" stroke-width="1.45" stroke-linejoin="round"/>
      ${patternSvg}
      ${shimmerDust}
    `;
  }

  /**
   * Builds a complete illustrated butterfly SVG (for preview card OR flying overlay).
   */
  function buildButterflySVG(cfg, options) {
    const opts = options || {};
    const p = opts.idPrefix || "bf-";
    const wingColor = getWingColor(cfg.color);
    const accent = getAccent(cfg.accent);
    const rightWing = buildRightWingPaths(cfg.shape, wingColor, accent, cfg.pattern, cfg.shimmer, p);
    const flapClass = opts.flapState || "is-gentle"; // "is-flying" | "is-resting" | "is-gentle"

    return `
      <svg viewBox="-76 -54 152 128" class="butterfly-svg ${flapClass}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="${p}wing-grad" cx="20%" cy="35%" r="82%">
            <stop offset="0%" stop-color="${wingColor.light}"/>
            <stop offset="52%" stop-color="${wingColor.main}"/>
            <stop offset="100%" stop-color="${wingColor.deep}"/>
          </radialGradient>
        </defs>

        <!-- Left mirrored wing -->
        <g class="bf-wing-left-wrap">
          <g class="bf-wing bf-wing-left" transform="scale(-1, 1)">
            ${rightWing}
          </g>
        </g>

        <!-- Right wing -->
        <g class="bf-wing-right-wrap">
          <g class="bf-wing bf-wing-right">
            ${rightWing}
          </g>
        </g>

        <!-- Delicate velvety thorax, abdomen & curved antennae -->
        <g class="bf-body">
          <path d="M-1.5 -10 C-6 -20 -12 -26 -18 -27" fill="none" stroke="${accent.color}" stroke-width="1.25" stroke-linecap="round"/>
          <circle cx="-18.5" cy="-27" r="1.7" fill="${accent.color}"/>
          <path d="M1.5 -10 C6 -20 12 -26 18 -27" fill="none" stroke="${accent.color}" stroke-width="1.25" stroke-linecap="round"/>
          <circle cx="18.5" cy="-27" r="1.7" fill="${accent.color}"/>
          <ellipse cx="0" cy="-9" rx="3.4" ry="3.8" fill="${accent.color}"/>
          <ellipse cx="0" cy="0" rx="3.8" ry="8.5" fill="${accent.color}"/>
          <ellipse cx="0" cy="14" rx="2.6" ry="11.5" fill="${accent.color}"/>
          <path d="M-1.8 10 L1.8 10 M-1.6 15 L1.6 15 M-1.2 20 L1.2 20" stroke="${wingColor.light}" stroke-width="0.65" opacity="0.45"/>
        </g>
      </svg>
    `;
  }

  /**
   * Animates a butterfly smoothly along a looping cubic Bezier flight curve
   * inside the IRL bouquet SVG coordinate system (560 x 640), drawing a
   * delicate hand-inked dotted flight trail as it flutters to land!
   */
  function createFlightController(stageSvgEl, trailPathEl, butterflyHostEl, onLand) {
    let rafId = null;
    let currentPos = { x: 82, y: 120, angle: 18 };
    let isFlying = false;

    function cubicPoint(p0, p1, p2, p3, t) {
      const u = 1 - t;
      const tt = t * t;
      const uu = u * u;
      const uuu = uu * u;
      const ttt = tt * t;
      return {
        x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
        y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
      };
    }

    function cubicTangent(p0, p1, p2, p3, t) {
      const u = 1 - t;
      return {
        x: 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
        y: 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y)
      };
    }

    function setHostPosition(x, y, angleDeg, scale) {
      // Convert SVG coordinates (560 x 640) into percentage positions inside the responsive stage overlay
      const leftPct = (x / 560) * 100;
      const topPct = (y / 640) * 100;
      butterflyHostEl.style.left = `${leftPct.toFixed(2)}%`;
      butterflyHostEl.style.top = `${topPct.toFixed(2)}%`;
      butterflyHostEl.style.transform = `translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    }

    function flyTo(targetPerch, options) {
      const opts = options || {};
      cancelAnimationFrame(rafId);

      const start = opts.fromOffscreen
        ? { x: 46, y: 88 }
        : { x: currentPos.x, y: currentPos.y };

      const end = { x: targetPerch.x, y: targetPerch.y };

      // Graceful looping florist/garden arc so the flight feels organic & playful
      const midX = (start.x + end.x) * 0.5;
      const midY = Math.min(start.y, end.y) - (opts.fromOffscreen ? 115 : 85);
      const sway = start.x <= end.x ? 78 : -78;

      const cp1 = { x: start.x + sway, y: Math.max(40, start.y - 65) };
      const cp2 = { x: midX - sway * 0.45, y: Math.max(36, midY) };

      const duration = opts.fromOffscreen ? 2100 : 1450;
      const startTime = performance.now();

      isFlying = true;
      butterflyHostEl.classList.add("is-visible");
      const svgEl = butterflyHostEl.querySelector(".butterfly-svg");
      if (svgEl) {
        svgEl.classList.remove("is-resting", "is-gentle");
        svgEl.classList.add("is-flying");
      }

      // Draw hand-inked dotted curve trail in the SVG
      const trailD = `M${start.x.toFixed(1)} ${start.y.toFixed(1)} C${cp1.x.toFixed(1)} ${cp1.y.toFixed(1)} ${cp2.x.toFixed(1)} ${cp2.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      trailPathEl.setAttribute("d", trailD);
      trailPathEl.style.opacity = "0.72";
      trailPathEl.style.strokeDashoffset = "100";

      function frame(now) {
        const rawT = Math.min(1, (now - startTime) / duration);
        // Smooth ease-in-out cubic
        const t = rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

        const pt = cubicPoint(start, cp1, cp2, end, t);
        const tan = cubicTangent(start, cp1, cp2, end, t);

        // Gentle flutter bobbing during flight, smoothly damped as it lands
        const flutter = Math.sin(rawT * Math.PI * 10) * 5.5 * (1 - rawT);
        const flightAngle = (Math.atan2(tan.y, tan.x) * 180) / Math.PI + 90;
        // Blend smoothly from flight heading into graceful resting angle near landing
        const blend = rawT > 0.78 ? (rawT - 0.78) / 0.22 : 0;
        const angle = flightAngle * (1 - blend) + targetPerch.angle * blend;
        const scale = 0.86 + Math.sin(rawT * Math.PI) * 0.22;

        currentPos = { x: pt.x, y: pt.y + flutter, angle };
        setHostPosition(currentPos.x, currentPos.y, angle, scale);
        trailPathEl.style.strokeDashoffset = `${((1 - t) * 100).toFixed(1)}`;

        if (rawT < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          isFlying = false;
          currentPos = { x: end.x, y: end.y, angle: targetPerch.angle };
          setHostPosition(end.x, end.y, targetPerch.angle, 0.86);
          if (svgEl) {
            svgEl.classList.remove("is-flying");
            svgEl.classList.add("is-resting");
          }
          // Softly fade trail after landing
          setTimeout(() => {
            if (!isFlying) trailPathEl.style.opacity = "0.22";
          }, 900);
          if (typeof onLand === "function") onLand(targetPerch);
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    function reset() {
      cancelAnimationFrame(rafId);
      isFlying = false;
      butterflyHostEl.classList.remove("is-visible");
      trailPathEl.style.opacity = "0";
    }

    return { flyTo, reset };
  }

  /**
   * Exports a high-resolution cotton-paper PNG keepsake postcard showing
   * Mika's recreated real-life bouquet with her custom butterfly perched on it!
   */
  function exportKeepsakePNG(bfState, perch, backdropId, config) {
    return new Promise((resolve, reject) => {
      const W = 1200;
      const H = 1520;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      // Warm blush-cotton paper base & inner editorial frame
      ctx.fillStyle = "#F7F1EE";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#FCF8F6";
      ctx.fillRect(54, 54, W - 108, H - 108);
      ctx.strokeStyle = "#DBC9CC";
      ctx.lineWidth = 2;
      ctx.strokeRect(54, 54, W - 108, H - 108);
      ctx.strokeStyle = "rgba(180, 126, 135, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(72, 72, W - 144, H - 144);

      const dateStr = (config.birthdayDate || "BIRTHDAY EDITION").toUpperCase();
      ctx.fillStyle = "#7C7072";
      ctx.font = "500 18px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`PETITE FLEUR  ·  FOR ${(config.recipientName || "MIKA").toUpperCase()}  ·  ${dateStr}`, W / 2, 122);

      // Build combined SVG: IRL bouquet + perched butterfly right at perch coordinates!
      const bd = window.IRL_BOUQUET.getBackdrop(backdropId);
      const wingColor = getWingColor(bfState.color);
      const accent = getAccent(bfState.accent);
      const rightWing = buildRightWingPaths(bfState.shape, wingColor, accent, bfState.pattern, bfState.shimmer, "exbf-");

      const bfInline = `
        <g transform="translate(${perch.x}, ${perch.y}) rotate(${perch.angle}) scale(0.62)">
          <defs>
            <radialGradient id="exbf-wing-grad" cx="20%" cy="35%" r="82%">
              <stop offset="0%" stop-color="${wingColor.light}"/>
              <stop offset="52%" stop-color="${wingColor.main}"/>
              <stop offset="100%" stop-color="${wingColor.deep}"/>
            </radialGradient>
          </defs>
          <g transform="scale(-0.88, 1)">${rightWing}</g>
          <g transform="scale(0.88, 1)">${rightWing}</g>
          <path d="M-1.5 -10 C-6 -20 -12 -26 -18 -27" fill="none" stroke="${accent.color}" stroke-width="1.25" stroke-linecap="round"/>
          <circle cx="-18.5" cy="-27" r="1.7" fill="${accent.color}"/>
          <path d="M1.5 -10 C6 -20 12 -26 18 -27" fill="none" stroke="${accent.color}" stroke-width="1.25" stroke-linecap="round"/>
          <circle cx="18.5" cy="-27" r="1.7" fill="${accent.color}"/>
          <ellipse cx="0" cy="-9" rx="3.4" ry="3.8" fill="${accent.color}"/>
          <ellipse cx="0" cy="0" rx="3.8" ry="8.5" fill="${accent.color}"/>
          <ellipse cx="0" cy="14" rx="2.6" ry="11.5" fill="${accent.color}"/>
        </g>
      `;

      const combinedSvg = `<svg viewBox="0 0 560 640" width="560" height="640" xmlns="http://www.w3.org/2000/svg">${window.IRL_BOUQUET.buildSVG("exirl-", { backdrop: backdropId, showDeskProps: false, hidePerches: true })}${bfInline}</svg>`;
      const img = new Image();
      img.onload = function () {
        ctx.fillStyle = bd.canvasBg;
        ctx.fillRect(140, 152, W - 280, 920);
        ctx.strokeStyle = "rgba(46, 36, 39, 0.14)";
        ctx.lineWidth = 1;
        ctx.strokeRect(140, 152, W - 280, 920);

        ctx.drawImage(img, (W - 800) / 2, 160, 800, 914);

        ctx.fillStyle = "#262223";
        ctx.font = "italic 500 52px 'Cormorant Garamond', Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(bfState.name || "Mika's Butterfly", W / 2, 1148);

        ctx.strokeStyle = "rgba(46, 36, 39, 0.2)";
        ctx.beginPath();
        ctx.moveTo(240, 1178);
        ctx.lineTo(W - 240, 1178);
        ctx.stroke();

        const shape = getShape(bfState.shape).name.toUpperCase();
        const col = getWingColor(bfState.color).name.toUpperCase();
        const pat = getPattern(bfState.pattern).name.toUpperCase();
        ctx.fillStyle = "#7C7072";
        ctx.font = "500 17px 'IBM Plex Mono', monospace";
        ctx.fillText(`${shape}  ·  ${col}  ·  ${pat}`, W / 2, 1222);

        ctx.fillStyle = "#4F4749";
        ctx.font = "italic 28px 'Cormorant Garamond', Georgia, serif";
        ctx.fillText(`Perched on the ${perch.name} of the bouquet I gave you.`, W / 2, 1280);

        ctx.fillStyle = "#7C7072";
        ctx.font = "400 16px 'IBM Plex Mono', monospace";
        ctx.fillText("HAPPY BIRTHDAY, BABI  ·  SO THESE FLOWERS NEVER WILT", W / 2, 1388);

        try {
          const a = document.createElement("a");
          const safe = (bfState.name || "mikas-butterfly")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
          a.href = canvas.toDataURL("image/png");
          a.download = `${safe || "mikas-butterfly"}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          resolve();
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error("Could not render postcard."));
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(combinedSvg);
    });
  }

  return {
    SHAPES,
    WING_COLORS,
    ACCENTS,
    PATTERNS,
    getShape,
    getWingColor,
    getAccent,
    getPattern,
    buildButterflySVG,
    createFlightController,
    exportKeepsakePNG
  };
})();
