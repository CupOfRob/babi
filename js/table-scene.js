/**
 * =====================================================================
 *  CANDLELIT TABLE SCENE & BUTTERFLY CUTSCENE ENGINE
 *  Composes the wide tabletop (vintage pink cake + recreated IRL bouquet
 *  + wax-sealed envelope), animates the darkness-to-candlelight reveal,
 *  and choreographs the butterfly flying through the dark, circling the
 *  cake, and landing gracefully on her bouquet.
 * =====================================================================
 */
window.TABLE_SCENE = (function () {
  // Wide cinematic tabletop SVG coordinates: 960 x 580
  const STAGE_W = 960;
  const STAGE_H = 580;

  // Key landmark points in the 960 x 580 tabletop coordinate space
  const CAKE_LIGHT = { x: 315, y: 232 }; // Center of the 3 candle flames
  const BOUQUET_LANDING = { x: 616, y: 274, angle: -10 }; // Center blush lily on her IRL bouquet!

  // Additional clickable flower perches on the recreated bouquet (mapped into 960x580 tabletop space)
  // Bouquet <g> is placed at translate(446, 128) scale(0.64)
  function mapBouquetPoint(bx, by) {
    return {
      x: 446 + bx * 0.64,
      y: 128 + by * 0.64
    };
  }

  /**
   * Hand-illustrated vintage blush-pink & buttercream frosted birthday cake
   * on a cream ceramic pedestal with 3 flickering hand-dipped taper candles.
   */
  function buildVintageCakeSVG(idPrefix) {
    const p = idPrefix || "tbl-";
    return `
      <g class="birthday-cake-group" transform="translate(315, 396)">
        <!-- Soft shadow beneath cake stand -->
        <ellipse cx="0" cy="88" rx="92" ry="14" fill="#0B0709" opacity="0.45"/>

        <!-- Cream stoneware pedestal cake stand -->
        <path d="M-54 84 C-40 74 -22 68 -16 42 L16 42 C22 68 40 74 54 84 Z"
          fill="#EAE0D5" stroke="#BFB1A2" stroke-width="1"/>
        <ellipse cx="0" cy="84" rx="56" ry="7.5" fill="#F4ECE3" stroke="#C5B8AA" stroke-width="1"/>
        <ellipse cx="0" cy="40" rx="108" ry="16" fill="#DDD2C5" stroke="#B8AA9B" stroke-width="1"/>
        <ellipse cx="0" cy="36" rx="106" ry="14" fill="#F8F2EA" stroke="#CBBFB2" stroke-width="0.9"/>

        <!-- Cake base cylinder (soft matte blush-pink buttercream) -->
        <path d="M-86 -54 L-86 24 C-86 38 -48 46 0 46 C48 46 86 38 86 24 L86 -54 Z"
          fill="url(#${p}cake-side)" stroke="#C68D98" stroke-width="1"/>

        <!-- Vintage Lambeth scalloped cream buttercream swags around cake side -->
        <path d="M-85 -36 Q-64 -16 -43 -34 Q-22 -14 0 -33 Q22 -14 43 -34 Q64 -16 85 -36"
          fill="none" stroke="#FCF6EE" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M-84 -32 Q-64 -12 -43 -30 Q-22 -10 0 -29 Q22 -10 43 -30 Q64 -12 84 -32"
          fill="none" stroke="#E4B7C0" stroke-width="1.2" opacity="0.7"/>

        <!-- Tiny piped rosebud pearls along the swag peaks -->
        <g fill="#E1869A" stroke="#FCF6EE" stroke-width="0.7">
          <circle cx="-43" cy="-34" r="3.6"/>
          <circle cx="0" cy="-33" r="3.8"/>
          <circle cx="43" cy="-34" r="3.6"/>
        </g>

        <!-- Bottom piped shell border -->
        <g fill="#FAF3EA" stroke="#D9C4C8" stroke-width="0.6">
          <ellipse cx="-78" cy="28" rx="9" ry="5.5"/>
          <ellipse cx="-62" cy="34" rx="9.5" ry="5.5"/>
          <ellipse cx="-44" cy="38" rx="9.5" ry="5.5"/>
          <ellipse cx="-24" cy="41" rx="9.5" ry="5.5"/>
          <ellipse cx="0" cy="42" rx="10" ry="5.5"/>
          <ellipse cx="24" cy="41" rx="9.5" ry="5.5"/>
          <ellipse cx="44" cy="38" rx="9.5" ry="5.5"/>
          <ellipse cx="62" cy="34" rx="9.5" ry="5.5"/>
          <ellipse cx="78" cy="28" rx="9" ry="5.5"/>
        </g>

        <!-- Cake top frosting oval -->
        <ellipse cx="0" cy="-54" rx="86" ry="20" fill="#FBE9ED" stroke="#D39BA7" stroke-width="1"/>

        <!-- Delicate cream piped top rim pearls -->
        <g fill="#FFFDF9" stroke="#DFC3C9" stroke-width="0.55">
          <circle cx="-78" cy="-50" r="4.8"/>
          <circle cx="-64" cy="-42" r="4.8"/>
          <circle cx="-46" cy="-38" r="4.8"/>
          <circle cx="-24" cy="-35" r="5"/>
          <circle cx="0" cy="-34" r="5"/>
          <circle cx="24" cy="-35" r="5"/>
          <circle cx="46" cy="-38" r="4.8"/>
          <circle cx="64" cy="-42" r="4.8"/>
          <circle cx="78" cy="-50" r="4.8"/>
          <circle cx="-74" cy="-60" r="4.4"/>
          <circle cx="-54" cy="-67" r="4.4"/>
          <circle cx="-28" cy="-71" r="4.4"/>
          <circle cx="0" cy="-72" r="4.5"/>
          <circle cx="28" cy="-71" r="4.4"/>
          <circle cx="54" cy="-67" r="4.4"/>
          <circle cx="74" cy="-60" r="4.4"/>
        </g>

        <!-- Little handwritten icing swirl on cake top -->
        <text x="0" y="-49" text-anchor="middle" font-family="Caveat, cursive" font-size="14" fill="#A64655" opacity="0.88">babi</text>

        <!-- Sculpted "2" and "1" Birthday Number Candles -->
        ${buildNumberCandle("2", -22, -66, "#F7D3DB", "#C68897", 0)}
        ${buildNumberCandle("1", 22, -66, "#FFF6EC", "#CFC0B0", 1)}
      </g>
    `;
  }

  function buildNumberCandle(digit, x, baseY, fill, stroke, idx) {
    const topY = baseY - 62;
    const wickY = topY - 8;
    const glyphPath =
      digit === "2"
        ? `M-16 ${baseY - 6} L16 ${baseY - 6} L16 ${baseY - 15} L-3 ${baseY - 15} C8 ${baseY - 26} 16 ${baseY - 35} 16 ${baseY - 45} C16 ${baseY - 56} 9 ${baseY - 62} 0 ${baseY - 62} C-10 ${baseY - 62} -16 ${baseY - 55} -16 ${baseY - 44} L-7 ${baseY - 43} C-6 ${baseY - 49} -3 ${baseY - 52} 0 ${baseY - 52} C5 ${baseY - 52} 7 ${baseY - 49} 7 ${baseY - 44} C7 ${baseY - 37} 0 ${baseY - 29} -16 ${baseY - 15} Z`
        : `M-12 ${baseY - 6} L13 ${baseY - 6} L13 ${baseY - 15} L5 ${baseY - 15} L5 ${baseY - 62} L-3 ${baseY - 62} L-13 ${baseY - 50} L-8 ${baseY - 43} L-4 ${baseY - 47} L-4 ${baseY - 15} L-12 ${baseY - 15} Z`;
    return `
      <g class="cake-candle" data-candle-idx="${idx}" transform="translate(${x}, 0)">
        <!-- Cake pick -->
        <rect x="-2" y="${baseY - 7}" width="4" height="10" rx="1" fill="#F2E8DC" stroke="#C8B9AA" stroke-width="0.6"/>
        <!-- Wax number body -->
        <path d="${glyphPath}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
        <!-- Wick -->
        <line x1="0" y1="${topY}" x2="0" y2="${wickY}" stroke="#32282A" stroke-width="1.3" stroke-linecap="round"/>
        <!-- Warm candle halo -->
        <circle class="tbl-candle-halo" cx="0" cy="${wickY - 9}" r="28" fill="url(#tbl-flame-halo)"/>
        <!-- Animated candle flame -->
        <g class="tbl-candle-flame flame-${idx}" style="transform-origin: 0px ${wickY}px;">
          <path d="M0 ${wickY - 22} C6.5 ${wickY - 12} 6.8 ${wickY - 3} 0 ${wickY + 1} C-6.8 ${wickY - 3} -6.5 ${wickY - 12} 0 ${wickY - 22} Z" fill="#F09E38"/>
          <path d="M0 ${wickY - 15} C3.2 ${wickY - 9} 3.2 ${wickY - 3} 0 ${wickY - 0.5} C-3.2 ${wickY - 3} -3.2 ${wickY - 9} 0 ${wickY - 15} Z" fill="#FFF4C6"/>
        </g>
        <!-- Delicate curling smoke wisp (appears when blown out!) -->
        <g class="tbl-candle-smoke smoke-${idx}">
          <path d="M0 ${wickY} C-5 ${wickY - 10} 6 ${wickY - 20} -2 ${wickY - 32} C-5 ${wickY - 38} 3 ${wickY - 44} 1 ${wickY - 50}"
            fill="none" stroke="#C8BCC0" stroke-width="1.35" stroke-linecap="round"/>
        </g>
      </g>
    `;
  }

  /**
   * Tactile wax-sealed linen envelope resting on the tabletop beside her bouquet.
   */
  function buildTableEnvelopeSVG() {
    return `
      <g id="table-envelope-group" class="table-envelope-group" transform="translate(768, 444) rotate(-7)" role="button" tabindex="0" aria-label="Open your birthday envelope">
        <!-- Soft shadow on table -->
        <ellipse cx="4" cy="46" rx="74" ry="14" fill="#0A0708" opacity="0.42"/>
        <!-- Subtle warm inviting pulse halo once ready -->
        <rect class="env-ready-glow" x="-72" y="-48" width="144" height="94" rx="4" fill="none" stroke="#F6D5A8" stroke-width="2" opacity="0"/>

        <!-- Folded linen envelope body -->
        <rect x="-66" y="-42" width="132" height="84" rx="2" fill="#F3EAE2" stroke="#C7B6AA" stroke-width="1.1"/>
        <!-- Inner triangle fold lines -->
        <path d="M-66 42 L0 -4 L66 42" fill="#EADFD5" stroke="#CBBAB0" stroke-width="0.8"/>
        <path d="M-66 -42 L0 10 L66 -42 Z" fill="#F7EFE8" stroke="#C7B6AA" stroke-width="0.9"/>

        <!-- Tiny handwritten name on corner -->
        <text x="-52" y="31" font-family="Caveat, cursive" font-size="15.5" fill="#463C3F">For Mika</text>

        <!-- Tiny rosewood wax seal -->
        <g transform="translate(0, 8)">
          <circle cx="0" cy="0" r="12" fill="#A64655" stroke="#742B37" stroke-width="0.9"/>
          <circle cx="0" cy="0" r="8.2" fill="none" stroke="#E59EA9" stroke-width="0.6" opacity="0.65"/>
          <path d="M0 3.6 C-4.4 0 -4.4 -4 -1.6 -4 C-0.5 -4 0 -2.8 0 -2.2 C0 -2.8 0.5 -4 1.6 -4 C4.4 -4 4.4 0 0 3.6 Z" fill="#F4CCD2" opacity="0.92"/>
        </g>

        <!-- Prompt tag floating quietly beneath envelope once unlocked -->
        <g class="env-prompt-pill" transform="translate(0, 62)">
          <rect x="-58" y="-12" width="116" height="22" rx="2" fill="#231C20" fill-opacity="0.84" stroke="#E8C7AC" stroke-width="0.8" stroke-opacity="0.5"/>
          <text x="0" y="3" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" letter-spacing="1.1" fill="#F9EDE3">OPEN LETTER</text>
        </g>
      </g>
    `;
  }

  /**
   * Builds the full wide tabletop SVG (wooden table, vintage pink cake,
   * recreated real-life bouquet right beside it, and the wax-sealed envelope).
   */
  function buildTableSVG() {
    const bouquetContent = window.IRL_BOUQUET.buildSVG("tblirl-", { hidePerches: true });
    // Add clickable perches mapped smoothly on her bouquet for post-cutscene fluttering
    const perches = window.IRL_BOUQUET.PERCHES.map((pt) => {
      const m = mapBouquetPoint(pt.x, pt.y);
      return `
        <g class="table-perch-target" data-perch="${pt.id}" transform="translate(${m.x.toFixed(1)}, ${m.y.toFixed(1)})">
          <circle cx="0" cy="0" r="20" fill="transparent"/>
        </g>`;
    }).join("");

    return `
      <defs>
        <linearGradient id="tbl-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#271F24"/>
          <stop offset="68%" stop-color="#352930"/>
          <stop offset="100%" stop-color="#2B2127"/>
        </linearGradient>
        <linearGradient id="tbl-surface" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#4A393D"/>
          <stop offset="35%" stop-color="#3B2D31"/>
          <stop offset="100%" stop-color="#261C1F"/>
        </linearGradient>
        <linearGradient id="tbl-cake-side" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#F6CED7"/>
          <stop offset="48%" stop-color="#EBAAB8"/>
          <stop offset="100%" stop-color="#CE8696"/>
        </linearGradient>
        <radialGradient id="tbl-flame-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFE4A0" stop-opacity="0.72"/>
          <stop offset="45%" stop-color="#F5B461" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#F5B461" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="tbl-room-glow" cx="34%" cy="44%" r="58%">
          <stop offset="0%" stop-color="#FFDFAC" stop-opacity="0.32"/>
          <stop offset="48%" stop-color="#E9A878" stop-opacity="0.11"/>
          <stop offset="100%" stop-color="#1A1317" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- Warm twilight wall & quiet wooden tabletop horizon -->
      <rect x="0" y="0" width="${STAGE_W}" height="${STAGE_H}" fill="url(#tbl-wall)"/>
      <rect x="0" y="388" width="${STAGE_W}" height="192" fill="url(#tbl-surface)"/>
      <line x1="0" y1="388" x2="${STAGE_W}" y2="388" stroke="#6E575D" stroke-width="1" opacity="0.45"/>

      <!-- Ambient candle warmth across wall & table (fades gently when candles are blown out) -->
      <rect id="tbl-room-warmth" x="0" y="0" width="${STAGE_W}" height="${STAGE_H}" fill="url(#tbl-room-glow)"/>

      <!-- Recreated Real-Life Bouquet resting gracefully beside the cake -->
      <g class="table-bouquet-group" transform="translate(446, 128) scale(0.64)">
        ${bouquetContent}
      </g>

      <!-- Hand-Illustrated Vintage Birthday Cake -->
      ${buildVintageCakeSVG("tbl-")}

      <!-- Wax-Sealed Envelope resting on the table next to the bouquet -->
      ${buildTableEnvelopeSVG()}

      <!-- Dotted delicate flight path drawn subtly during the cutscene -->
      <path id="cutscene-trail" class="cutscene-trail" d="" fill="none"/>

      <!-- Clickable perches on her bouquet -->
      <g class="table-perches">${perches}</g>
    `;
  }

  /**
   * Multi-stage cinematic cutscene controller:
   * 1. Starts in velvet dark with only a faint distant candlelight glow over the cake.
   * 2. Butterfly flies in from the left into the dark toward the faint light.
   * 3. As butterfly gets closer, the darkness veil smoothly opens radially from the candle flame,
   *    revealing the vintage birthday cake, then the recreated IRL bouquet & envelope!
   * 4. Butterfly orbits gracefully in a full loop around the lit cake.
   * 5. Butterfly glides from the cake over to her real-life bouquet and perches gently on the pink lily!
   */
  function createCutsceneController(darknessVeilEl, trailEl, butterflyHostEl) {
    let rafId = null;
    let currentPos = { x: BOUQUET_LANDING.x, y: BOUQUET_LANDING.y, angle: BOUQUET_LANDING.angle };

    function setButterflyTransform(x, y, angleDeg, scale) {
      butterflyHostEl.style.left = `${((x / STAGE_W) * 100).toFixed(2)}%`;
      butterflyHostEl.style.top = `${((y / STAGE_H) * 100).toFixed(2)}%`;
      butterflyHostEl.style.transform = `translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    }

    function setFlapMode(mode) {
      const svg = butterflyHostEl.querySelector(".butterfly-svg");
      if (!svg) return;
      svg.classList.remove("is-flying", "is-resting", "is-gentle");
      svg.classList.add(mode);
    }

    // Updates the dark room radial light aperture centered around the cake's candles (32.8%, 40%)
    function setLightReveal(progress) {
      // progress: 0 = deep dark with faint pinprick light; 1 = warm room fully revealed
      const innerR = 4 + progress * 34;
      const outerR = 14 + progress * 86;
      const edgeAlpha = (0.97 - progress * 0.78).toFixed(3);
      const midAlpha = (0.86 - progress * 0.86).toFixed(3);
      darknessVeilEl.style.background = `radial-gradient(circle at 32.8% 40%, rgba(255, 224, 168, ${(0.08 * (1 - progress)).toFixed(3)}) 0%, rgba(18, 13, 16, ${midAlpha}) ${innerR.toFixed(1)}%, rgba(14, 10, 13, ${edgeAlpha}) ${outerR.toFixed(1)}%)`;
    }

    function cubicPt(p0, p1, p2, p3, t) {
      const u = 1 - t;
      return {
        x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
        y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
      };
    }

    function playCutscene(onComplete) {
      cancelAnimationFrame(rafId);

      // Total cinematic duration: ~6.6 seconds of gentle, unhurried magic
      const T1 = 2300; // Phase 1: Fly through darkness toward the faint light (reveals cake!)
      const T2 = 2400; // Phase 2: Gracefully circle around the glowing birthday cake
      const T3 = 1850; // Phase 3: Swoop from cake to the recreated IRL bouquet & perch on pink lily
      const TOTAL = T1 + T2 + T3;

      const startTime = performance.now();
      const trailPoints = [];

      butterflyHostEl.classList.add("is-visible");
      setFlapMode("is-flying");
      setLightReveal(0);
      trailEl.setAttribute("d", "");
      trailEl.style.opacity = "0.52";

      let prevPt = { x: 42, y: 170 };

      function step(now) {
        const elapsed = Math.min(TOTAL, now - startTime);
        let pt, scale = 0.86;

        if (elapsed <= T1) {
          // PHASE 1: Butterfly enters from left dark, drawn toward the faint light
          const raw = elapsed / T1;
          const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
          pt = cubicPt(
            { x: 36, y: 176 },
            { x: 118, y: 116 },
            { x: 196, y: 266 },
            { x: 256, y: 222 },
            t
          );
          pt.y += Math.sin(raw * Math.PI * 6) * 6;

          // As butterfly nears the cake light, gradually bloom the darkness open!
          const dist = Math.hypot(pt.x - CAKE_LIGHT.x, pt.y - CAKE_LIGHT.y);
          const closeness = Math.max(0, Math.min(1, 1 - (dist - 55) / 245));
          setLightReveal(closeness * 0.72);
          scale = 0.78 + t * 0.14;
        } else if (elapsed <= T1 + T2) {
          // PHASE 2: Orbit gracefully around the illuminated cake
          const raw = (elapsed - T1) / T2;
          // Smooth clockwise elliptical orbit around the cake candles
          const angle = Math.PI * 1.05 + raw * Math.PI * 1.92;
          const rx = 128;
          const ry = 66;
          pt = {
            x: CAKE_LIGHT.x + Math.cos(angle) * rx,
            y: CAKE_LIGHT.y + 18 + Math.sin(angle) * ry
          };
          // Expand light smoothly to reveal the whole table (bouquet & envelope!)
          setLightReveal(0.72 + raw * 0.28);
          // Slight depth perspective as it passes in front of vs behind cake
          scale = 0.88 + Math.sin(angle) * 0.14;
        } else {
          // PHASE 3: Glide smoothly from the cake orbit over to the pink lily on her bouquet
          const raw = (elapsed - T1 - T2) / T3;
          const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
          const start3 = { x: 234, y: 218 };
          pt = cubicPt(
            start3,
            { x: 382, y: 108 },
            { x: 520, y: 146 },
            { x: BOUQUET_LANDING.x, y: BOUQUET_LANDING.y },
            t
          );
          pt.y += Math.sin(raw * Math.PI * 5) * 4.5 * (1 - raw);
          setLightReveal(1);
          scale = 0.96 - t * 0.18;
        }

        // Compute organic flight heading from velocity vector
        const dx = pt.x - prevPt.x;
        const dy = pt.y - prevPt.y;
        let heading = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

        // Smoothly settle into gentle resting angle in final 20% of Phase 3
        if (elapsed > T1 + T2 + T3 * 0.78) {
          const blend = (elapsed - (T1 + T2 + T3 * 0.78)) / (T3 * 0.22);
          heading = heading * (1 - blend) + BOUQUET_LANDING.angle * blend;
        }

        prevPt = pt;
        currentPos = { x: pt.x, y: pt.y, angle: heading };
        setButterflyTransform(pt.x, pt.y, heading, scale);

        // Append subtle hand-inked dotted breadcrumb trail
        if (trailPoints.length === 0 || Math.hypot(pt.x - trailPoints[trailPoints.length - 1].x, pt.y - trailPoints[trailPoints.length - 1].y) > 9) {
          trailPoints.push({ x: pt.x, y: pt.y });
          if (trailPoints.length > 48) trailPoints.shift();
          const d = trailPoints
            .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
            .join(" ");
          trailEl.setAttribute("d", d);
        }

        if (elapsed < TOTAL) {
          rafId = requestAnimationFrame(step);
        } else {
          // Landed delicately on her recreated bouquet!
          currentPos = { x: BOUQUET_LANDING.x, y: BOUQUET_LANDING.y, angle: BOUQUET_LANDING.angle };
          setButterflyTransform(BOUQUET_LANDING.x, BOUQUET_LANDING.y, BOUQUET_LANDING.angle, 0.78);
          setFlapMode("is-resting");
          setTimeout(() => {
            trailEl.style.opacity = "0";
          }, 700);
          if (typeof onComplete === "function") onComplete();
        }
      }

      rafId = requestAnimationFrame(step);
    }

    // Allows Mika to tap any bloom on the bouquet after the cutscene to watch her butterfly flutter over
    function flutterToBouquetPerch(perchId) {
      const perch = window.IRL_BOUQUET.getPerch(perchId);
      const target = mapBouquetPoint(perch.x, perch.y);
      cancelAnimationFrame(rafId);

      const start = { x: currentPos.x, y: currentPos.y };
      const cp1 = { x: (start.x + target.x) * 0.5 - 35, y: Math.min(start.y, target.y) - 65 };
      const cp2 = { x: (start.x + target.x) * 0.5 + 35, y: Math.min(start.y, target.y) - 55 };
      const duration = 1150;
      const startTime = performance.now();
      let prev = start;

      setFlapMode("is-flying");
      function step(now) {
        const raw = Math.min(1, (now - startTime) / duration);
        const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        const pt = cubicPt(start, cp1, cp2, target, t);
        const dx = pt.x - prev.x;
        const dy = pt.y - prev.y;
        let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        if (raw > 0.78) {
          const b = (raw - 0.78) / 0.22;
          angle = angle * (1 - b) + perch.angle * b;
        }
        prev = pt;
        currentPos = { x: pt.x, y: pt.y, angle };
        setButterflyTransform(pt.x, pt.y, angle, 0.78 + Math.sin(raw * Math.PI) * 0.14);
        if (raw < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setButterflyTransform(target.x, target.y, perch.angle, 0.78);
          setFlapMode("is-resting");
        }
      }
      rafId = requestAnimationFrame(step);
    }

    return {
      playCutscene,
      flutterToBouquetPerch,
      setLightReveal
    };
  }

  return {
    STAGE_W,
    STAGE_H,
    buildTableSVG,
    createCutsceneController
  };
})();
