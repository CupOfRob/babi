/**
 * =====================================================================
 *  RECREATED IRL BOUQUET — Faithful botanical SVG of the real bouquet
 *  he gave Precious Mika:
 *  - Layered soft powder-blue Korean florist paper wrap
 *  - Deep cobalt/sapphire-blue misty dried filler along the left edge
 *  - Deep velvet crimson roses (upper-left, lower-left, right)
 *  - Soft powder-blue roses nestled in the center & lower front
 *  - Blush-peach speckled Peruvian lilies throughout the heart
 *  - Variegated pink-and-cream carnation/rose accents
 *  - Airy crisp white baby's breath tucked through the crown & edges
 * =====================================================================
 */
window.IRL_BOUQUET = (function () {
  const BACKDROPS = [
    {
      id: "linen",
      name: "Morning Light",
      bgCss: "radial-gradient(ellipse at 50% 42%, #FAFBFD 0%, #EDF1F4 74%, #E2E7EC 100%)",
      canvasBg: "#EEF2F5",
      darkText: false
    },
    {
      id: "golden",
      name: "Golden Hour",
      bgCss: "linear-gradient(125deg, #FBF2E3 0%, #F3DFCC 54%, #E8C9B7 100%)",
      canvasBg: "#F4E2D0",
      darkText: false
    },
    {
      id: "petals",
      name: "Blush Mist",
      bgCss: "radial-gradient(ellipse at 50% 38%, #FFF7F9 0%, #F5E2E8 74%, #EBD0D9 100%)",
      canvasBg: "#F5E2E8",
      darkText: false
    },
    {
      id: "candlelight",
      name: "Evening Glow",
      bgCss: "radial-gradient(ellipse at 50% 42%, #423740 0%, #2E252D 70%, #211A21 100%)",
      canvasBg: "#30262E",
      darkText: true
    }
  ];

  function getBackdrop(id) {
    return BACKDROPS.find((b) => b.id === id) || BACKDROPS[0];
  }

  // Interactive flower perch coordinates where Mika's custom butterfly can land!
  const PERCHES = [
    {
      id: "center-lily",
      name: "Blush Lily (Heart)",
      x: 266,
      y: 236,
      angle: -12,
      note: "The soft blush lily right in the center — because lilies are always your favorite."
    },
    {
      id: "blue-rose-center",
      name: "Powder-Blue Rose",
      x: 312,
      y: 282,
      angle: 14,
      note: "The pale powder-blue roses tucked right beside the pink lilies, matching the soft blue wrap."
    },
    {
      id: "red-rose-top",
      name: "Velvet Red Rose",
      x: 214,
      y: 202,
      angle: -18,
      note: "Deep velvet red roses to anchor the bouquet with warmth."
    },
    {
      id: "red-rose-low",
      name: "Crimson Rose",
      x: 218,
      y: 344,
      angle: -8,
      note: "Tucked right next to the sapphire misty blooms on the left."
    },
    {
      id: "right-lily",
      name: "Pink Lily (Right)",
      x: 356,
      y: 238,
      angle: 22,
      note: "Reaching out toward the right fold of the sky-blue paper."
    },
    {
      id: "red-rose-right",
      name: "Crimson Rose (Right)",
      x: 404,
      y: 298,
      angle: 24,
      note: "Framed by tiny white baby's breath along the outer edge."
    },
    {
      id: "blue-rose-low",
      name: "Lower Powder-Blue Rose",
      x: 306,
      y: 382,
      angle: 6,
      note: "Soft blue petals resting right at the front of the wrap."
    },
    {
      id: "sapphire-mist",
      name: "Sapphire Misty Cloud",
      x: 162,
      y: 268,
      angle: -26,
      note: "That feathery cloud of deep sapphire-blue baby's breath lining the whole left side."
    }
  ];

  // Hand-drawn cobalt/sapphire-blue dried misty caspia / baby's breath (signature left cloud of her IRL bouquet!)
  function renderSapphireMistCluster(cx, cy, rot, scale) {
    const sprigs = [
      "M0 44 C-6 20 -18 -4 -26 -38",
      "M0 44 C-2 18 -6 -10 -4 -46",
      "M0 44 C6 20 14 -6 22 -36",
      "M-4 18 C-18 8 -28 -2 -34 -18",
      "M4 14 C16 4 24 -8 30 -22",
      "M-2 -2 C-14 -14 -20 -26 -22 -42",
      "M2 -4 C12 -16 16 -28 18 -42"
    ];
    let out = `<g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${scale})">`;
    sprigs.forEach((d) => {
      out += `<path d="${d}" fill="none" stroke="#36518E" stroke-width="1.35" stroke-linecap="round" opacity="0.82"/>`;
    });

    // Dense feathery tiny sapphire-blue & periwinkle frosted florets
    const dots = [
      [-26, -38, 3.2], [-22, -42, 2.8], [-18, -32, 3.4], [-14, -22, 3.1], [-28, -24, 3.0],
      [-34, -18, 2.9], [-24, -10, 3.5], [-16, -6, 3.2], [-20, 4, 3.0], [-12, 10, 3.3],
      [-4, -46, 3.1], [-8, -38, 3.4], [0, -34, 3.6], [-4, -24, 3.2], [4, -26, 3.5],
      [8, -38, 3.0], [18, -42, 2.9], [14, -30, 3.4], [22, -36, 3.1], [24, -24, 3.3],
      [30, -22, 2.8], [18, -14, 3.4], [10, -14, 3.2], [4, -6, 3.5], [14, -2, 3.1],
      [20, 6, 2.8], [6, 8, 3.2], [-6, 18, 3.0], [8, 20, 2.9], [-14, 24, 2.7]
    ];
    dots.forEach(([x, y, r], i) => {
      const col = i % 4 === 0 ? "#A9BFE8" : i % 3 === 0 ? "#6887CA" : i % 2 === 0 ? "#4363AB" : "#2D4782";
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="0.92"/>`;
      if (i % 3 === 0) {
        out += `<circle cx="${x - 1}" cy="${y - 1}" r="${(r * 0.45).toFixed(1)}" fill="#DCE7FA" opacity="0.8"/>`;
      }
    });
    out += `</g>`;
    return out;
  }

  // Delicate blush-peach Peruvian lily (Alstroemeria / mini lily) matching the center pink flowers in the photo
  function renderBlushMiniLily(cx, cy, rot, scale) {
    return `
      <g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${scale})">
        <!-- 3 outer pointed blush petals -->
        <g transform="rotate(-55)">
          <path d="M0 0 C-9 -8 -12 -22 0 -34 C12 -22 9 -8 0 0 Z" fill="#F6C4BE" stroke="#C9837D" stroke-width="0.65"/>
          <path d="M0 -3 C-4 -10 -5 -20 0 -29 C5 -20 4 -10 0 -3 Z" fill="#EC9A93" opacity="0.55"/>
        </g>
        <g transform="rotate(55)">
          <path d="M0 0 C-9 -8 -12 -22 0 -34 C12 -22 9 -8 0 0 Z" fill="#F6C4BE" stroke="#C9837D" stroke-width="0.65"/>
          <path d="M0 -3 C-4 -10 -5 -20 0 -29 C5 -20 4 -10 0 -3 Z" fill="#EC9A93" opacity="0.55"/>
        </g>
        <g transform="rotate(180)">
          <path d="M0 0 C-9 -8 -12 -22 0 -32 C12 -22 9 -8 0 0 Z" fill="#F9D5CE" stroke="#C9837D" stroke-width="0.65"/>
        </g>
        <!-- 3 inner speckled peach-pink lily petals -->
        <g transform="rotate(0)">
          <path d="M0 1 C-10 -8 -12 -24 0 -36 C12 -24 10 -8 0 1 Z" fill="#FCE2DC" stroke="#C9837D" stroke-width="0.7"/>
          <path d="M0 -3 C-5 -10 -6 -21 0 -30 C6 -21 5 -10 0 -3 Z" fill="#F09E97" opacity="0.72"/>
          <circle cx="-2.2" cy="-14" r="0.9" fill="#9E4548" opacity="0.7"/>
          <circle cx="2.1" cy="-16" r="0.85" fill="#9E4548" opacity="0.65"/>
          <circle cx="-0.8" cy="-21" r="0.8" fill="#9E4548" opacity="0.55"/>
        </g>
        <g transform="rotate(-118)">
          <path d="M0 1 C-9 -7 -11 -21 0 -32 C11 -21 9 -7 0 1 Z" fill="#FADAD4" stroke="#C9837D" stroke-width="0.65"/>
          <path d="M0 -3 C-4 -9 -5 -18 0 -26 C5 -18 4 -9 0 -3 Z" fill="#EB958E" opacity="0.6"/>
          <circle cx="1.5" cy="-13" r="0.8" fill="#9E4548" opacity="0.6"/>
        </g>
        <g transform="rotate(118)">
          <path d="M0 1 C-9 -7 -11 -21 0 -32 C11 -21 9 -7 0 1 Z" fill="#FADAD4" stroke="#C9837D" stroke-width="0.65"/>
          <path d="M0 -3 C-4 -9 -5 -18 0 -26 C5 -18 4 -9 0 -3 Z" fill="#EB958E" opacity="0.6"/>
          <circle cx="-1.5" cy="-13" r="0.8" fill="#9E4548" opacity="0.6"/>
        </g>
        <!-- Warm coral stamens -->
        <circle cx="0" cy="0" r="3.4" fill="#F4DFB3"/>
        <path d="M0 0 Q-5 -8 -8 -12 M0 0 Q5 -8 9 -11 M0 0 Q0 -9 1 -14" stroke="#E5C89E" stroke-width="0.9" fill="none"/>
        <circle cx="-8" cy="-12" r="1.4" fill="#B55B46"/>
        <circle cx="9" cy="-11" r="1.4" fill="#B55B46"/>
        <circle cx="1" cy="-14" r="1.4" fill="#B55B46"/>
      </g>
    `;
  }

  // Variegated pink-and-cream ruffled carnation/rose (seen upper-left & lower-right of her photo)
  function renderVariegatedPinkBloom(cx, cy, rot, scale) {
    const BOT = window.BOTANICALS;
    const hue = { base: "#E98E9D", light: "#FDF1F3", dark: "#BD5368", accent: "#913245" };
    return `
      <g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${scale})">
        ${BOT.renderFlowerHead("peony", hue, 88)}
      </g>
    `;
  }

  // Crisp tiny white baby's breath sprig
  function renderWhiteGypsophila(cx, cy, rot, scale) {
    const BOT = window.BOTANICALS;
    const hue = { base: "#FAF8F3", light: "#FFFFFF", dark: "#D7D1C5", accent: "#6E856A" };
    return `
      <g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${scale})">
        ${BOT.renderFlowerHead("babysbreath", hue, Math.round(cx + cy))}
      </g>
    `;
  }

  // Renders the full faithfully recreated IRL bouquet SVG content
  function buildSVG(idPrefix, options) {
    const opts = options || {};
    const p = idPrefix || "irl-";
    const BOT = window.BOTANICALS;
    const backdrop = getBackdrop(opts.backdrop);
    const atmosphere = opts.backdrop
      ? BOT.renderBackdropAtmosphere(opts.backdrop)
      : "";
    const deskProps = opts.showDeskProps
      ? BOT.renderStudioProps(backdrop.darkText)
      : "";

    // Exact hues sampled from her real-life bouquet photo
    const crimsonRose = { base: "#B82230", light: "#DF4E5B", dark: "#79101B", accent: "#4A070F" };
    const powderBlueRose = { base: "#AFCAD9", light: "#DFEFF7", dark: "#7B9DB1", accent: "#5A7B8F" };

    const perchHotspots = PERCHES.map(
      (pt) => `
      <g class="irl-perch-target" data-perch="${pt.id}" transform="translate(${pt.x}, ${pt.y})">
        <circle class="perch-ring" cx="0" cy="0" r="26" fill="transparent"/>
        <circle class="perch-dot" cx="0" cy="0" r="4.2" fill="#FFFDF8" stroke="#A64655" stroke-width="1.3" opacity="0"/>
      </g>`
    ).join("");

    return `
      <defs>
        <filter id="${p}shadow" x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow dx="0" dy="9" stdDeviation="10" flood-color="#2D3640" flood-opacity="0.18"/>
        </filter>
        <filter id="${p}bloom" x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.6" flood-color="#222830" flood-opacity="0.2"/>
        </filter>
        <linearGradient id="${p}blue-paper-back" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#B9D7E8"/>
          <stop offset="55%" stop-color="#92BBD3"/>
          <stop offset="100%" stop-color="#76A2BD"/>
        </linearGradient>
        <linearGradient id="${p}blue-paper-mid" x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stop-color="#A3CBE0"/>
          <stop offset="60%" stop-color="#84B1CA"/>
          <stop offset="100%" stop-color="#6A96B0"/>
        </linearGradient>
        <linearGradient id="${p}blue-paper-front-l" x1="0%" y1="0%" x2="100%" y2="35%">
          <stop offset="0%" stop-color="#BFE0F0"/>
          <stop offset="52%" stop-color="#8DB7CF"/>
          <stop offset="100%" stop-color="#6F9AB4"/>
        </linearGradient>
        <linearGradient id="${p}blue-paper-front-r" x1="100%" y1="0%" x2="0%" y2="40%">
          <stop offset="0%" stop-color="#82ACC5"/>
          <stop offset="52%" stop-color="#A8CEE2"/>
          <stop offset="100%" stop-color="#CBE4F2"/>
        </linearGradient>
        <linearGradient id="${p}ribbon-blue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#E7F2F8"/>
          <stop offset="50%" stop-color="#B9D5E6"/>
          <stop offset="100%" stop-color="#88ABC0"/>
        </linearGradient>
      </defs>

      <!-- Soft tabletop cast shadow -->
      ${atmosphere}
      ${deskProps}
      <ellipse cx="286" cy="566" rx="116" ry="18" fill="${backdrop.darkText ? "#120D10" : "#465564"}" opacity="${backdrop.darkText ? "0.35" : "0.14"}"/>

      <!-- LAYER 1: BACK KOREAN PLEATED POWDER-BLUE PAPER PEAKS (matching photo!) -->
      <g filter="url(#${p}shadow)">
        <!-- Far-left curved scalloped paper cuff -->
        <path d="M256 490 L94 256 C102 212 132 184 166 198 L272 478 Z"
          fill="url(#${p}blue-paper-mid)" stroke="#6D96AE" stroke-width="1"/>
        <!-- Inner-left pleated ruffle sheet -->
        <path d="M268 474 L126 196 C158 156 206 142 248 164 L290 468 Z"
          fill="url(#${p}blue-paper-back)" stroke="#7BA4BC" stroke-width="1"/>
        <!-- Tall center-left crisp pointed peak (like top of photo!) -->
        <path d="M276 462 L212 106 L316 148 L302 464 Z"
          fill="url(#${p}blue-paper-back)" stroke="#7EA7BF" stroke-width="1"/>
        <!-- Tall upper-right angular peak -->
        <path d="M294 468 L368 112 L442 162 L322 476 Z"
          fill="url(#${p}blue-paper-mid)" stroke="#6F98B0" stroke-width="1"/>
        <!-- Wide sweeping right pastel-blue paper wing -->
        <path d="M306 482 L476 206 C488 242 478 294 452 342 L338 492 Z"
          fill="url(#${p}blue-paper-back)" stroke="#7CA5BD" stroke-width="1"/>
        <!-- Soft interior lining paper behind blooms -->
        <path d="M158 240 C216 178 358 178 424 252 L346 472 L228 472 Z"
          fill="#DCECF5" opacity="0.65"/>
      </g>

      <!-- LAYER 2: GREENERY & BACK BABY'S BREATH HALO -->
      <g filter="url(#${p}bloom)">
        ${renderWhiteGypsophila(266, 174, -14, 0.92)}
        ${renderWhiteGypsophila(336, 178, 18, 0.88)}
        ${renderWhiteGypsophila(424, 246, 32, 0.94)}
        <!-- Deep sapphire-blue misty caspia cloud sweeping all down the left side (signature detail!) -->
        ${renderSapphireMistCluster(186, 206, -24, 1.04)}
        ${renderSapphireMistCluster(154, 274, -34, 1.12)}
        ${renderSapphireMistCluster(170, 356, -22, 0.98)}
        ${renderSapphireMistCluster(216, 408, -14, 0.82)}
      </g>

      <!-- LAYER 3: EXACT FOCAL BLOOMS ARRANGED AS IN HER PHOTO -->
      <g filter="url(#${p}bloom)">
        <!-- Upper-left deep crimson rose -->
        <g transform="translate(214, 202) rotate(-14) scale(0.94)">
          ${BOT.renderFlowerHead("rose", crimsonRose, 19)}
        </g>

        <!-- Upper-center blush-peach speckled Peruvian lilies -->
        ${renderBlushMiniLily(272, 204, -16, 0.96)}
        ${renderBlushMiniLily(342, 224, 22, 1.02)}
        ${renderBlushMiniLily(252, 244, -26, 1.04)}

        <!-- Variegated blush-pink & cream bloom tucked left-mid -->
        ${renderVariegatedPinkBloom(208, 256, -18, 0.82)}

        <!-- Centerpiece lush powder-blue roses (right in the heart of her bouquet!) -->
        <g transform="translate(306, 276) rotate(12) scale(1.12)">
          ${BOT.renderFlowerHead("rose", powderBlueRose, 41)}
        </g>
        <g transform="translate(356, 304) rotate(26) scale(0.92)">
          ${BOT.renderFlowerHead("rose", powderBlueRose, 57)}
        </g>

        <!-- Far-right crimson rose -->
        <g transform="translate(406, 294) rotate(22) scale(0.92)">
          ${BOT.renderFlowerHead("rose", crimsonRose, 73)}
        </g>

        <!-- Mid-center blush-pink lily petals fanning below the blue rose -->
        ${renderBlushMiniLily(292, 336, -8, 1.02)}

        <!-- Prominent lower-left deep velvet crimson rose -->
        <g transform="translate(218, 344) rotate(-12) scale(1.06)">
          ${BOT.renderFlowerHead("rose", crimsonRose, 91)}
        </g>

        <!-- Lower-right bright berry-crimson rose -->
        <g transform="translate(384, 366) rotate(16) scale(0.88)">
          ${BOT.renderFlowerHead("rose", crimsonRose, 107)}
        </g>

        <!-- Lower-front powder-blue rose + pale pink carnation at bottom right -->
        <g transform="translate(304, 388) rotate(-6) scale(1.0)">
          ${BOT.renderFlowerHead("rose", powderBlueRose, 123)}
        </g>
        ${renderVariegatedPinkBloom(390, 414, 18, 0.78)}

        <!-- Crisp white baby's breath starry clusters weaving between every rose & lily -->
        ${renderWhiteGypsophila(246, 288, -10, 0.62)}
        ${renderWhiteGypsophila(336, 344, 15, 0.68)}
        ${renderWhiteGypsophila(420, 342, 28, 0.65)}
        ${renderWhiteGypsophila(258, 376, -16, 0.56)}
      </g>

      <!-- LAYER 4: FRONT FOLDED POWDER-BLUE WRAP CONE & SATIN RIBBON -->
      <g filter="url(#${p}shadow)">
        <!-- Left angled front wrap -->
        <path d="M138 358 C186 382 246 410 318 446 L338 544 C294 554 256 554 226 542 Z"
          fill="url(#${p}blue-paper-front-l)" stroke="#6C97B1" stroke-width="1"/>
        <!-- Subtle white striped ribbon motif along lower left edge (just like the photo!) -->
        <path d="M186 436 L220 456 M198 462 L234 484" stroke="#EBF5FA" stroke-width="5" opacity="0.55" stroke-linecap="round"/>

        <!-- Right angled front wrap tucked crisply over -->
        <path d="M442 354 C394 384 328 416 254 452 L228 542 C270 554 312 554 344 540 Z"
          fill="url(#${p}blue-paper-front-r)" stroke="#6C97B1" stroke-width="1.1"/>
        <path d="M442 354 C394 384 328 416 254 452" fill="none" stroke="#E4F2FA" stroke-width="1.5" opacity="0.78"/>

        <!-- Soft icy-blue satin bow cinching the wrap -->
        <path d="M238 486 Q286 500 334 486 L331 502 Q286 516 241 502 Z"
          fill="url(#${p}ribbon-blue)" stroke="#769AB0" stroke-width="0.8"/>
        <path d="M282 496 C252 478 228 488 234 508 C240 524 266 514 282 502 Z"
          fill="url(#${p}ribbon-blue)" stroke="#769AB0" stroke-width="0.8"/>
        <path d="M290 496 C320 478 344 488 338 508 C332 524 306 514 290 502 Z"
          fill="url(#${p}ribbon-blue)" stroke="#769AB0" stroke-width="0.8"/>
        <path d="M282 502 C270 532 262 558 248 584 L260 580 L266 588 C276 562 284 534 288 506 Z"
          fill="#98BACF" stroke="#769AB0" stroke-width="0.6"/>
        <path d="M290 502 C302 532 312 558 326 584 L314 580 L308 588 C298 562 292 534 286 506 Z"
          fill="#B9D5E6" stroke="#769AB0" stroke-width="0.6"/>
        <rect x="278" y="489" width="16" height="17" rx="5.5" fill="#B9D5E6" stroke="#769AB0" stroke-width="0.8"/>
      </g>

      <!-- LAYER 5: CLICKABLE FLOWER PERCH TARGETS FOR MIKA'S BUTTERFLY -->
      ${opts.hidePerches ? "" : `<g class="irl-perches">${perchHotspots}</g>`}
    `;
  }

  function getPerch(id) {
    return PERCHES.find((p) => p.id === id) || PERCHES[0];
  }

  return {
    BACKDROPS,
    PERCHES,
    getBackdrop,
    getPerch,
    buildSVG
  };
})();
