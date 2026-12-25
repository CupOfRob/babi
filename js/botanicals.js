/**
 * =====================================================================
 *  BOTANICAL ILLUSTRATION ENGINE
 *  Hand-crafted, multi-layered SVG flowers, foliage, wraps & ribbons.
 *  Every bloom supports organic seed variation so no two stems look identical.
 * =====================================================================
 */
window.BOTANICALS = (function () {
  // Deterministic lightweight PRNG so each stem keeps its organic character
  function seededRandom(seed) {
    let s = (seed * 9301 + 49297) % 233280;
    return function () {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  // Shared SVG <defs> for paper patterns, soft shadows, and textures
  function buildSharedDefs(wrap, ribbon, idPrefix) {
    const p = idPrefix || "";
    return `
      <defs>
        <filter id="${p}soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#3A2F22" flood-opacity="0.16"/>
        </filter>
        <filter id="${p}bloom-depth" x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.6" flood-color="#2B241C" flood-opacity="0.18"/>
        </filter>
        <filter id="${p}paper-crease" x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#2B241C" flood-opacity="0.14"/>
        </filter>

        <!-- Kraft Fiber Texture Pattern -->
        <pattern id="${p}pat-kraft" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="${wrap.outer}" />
          <path d="M4 9 L12 8 M24 5 L31 7 M8 22 L15 24 M30 28 L39 26 M12 38 L20 37 M34 15 L40 16" stroke="${wrap.shadow}" stroke-width="0.65" opacity="0.28" stroke-linecap="round"/>
          <path d="M16 14 L22 13 M2 31 L7 30 M26 39 L33 41" stroke="${wrap.highlight}" stroke-width="0.6" opacity="0.35" stroke-linecap="round"/>
          <circle cx="19" cy="27" r="0.6" fill="${wrap.shadow}" opacity="0.25"/>
          <circle cx="37" cy="9" r="0.5" fill="${wrap.shadow}" opacity="0.22"/>
        </pattern>

        <!-- Parisian Newsprint Botanical Pattern -->
        <pattern id="${p}pat-newsprint" width="110" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(-11)">
          <rect width="110" height="96" fill="${wrap.outer}" />
          <line x1="8" y1="10" x2="102" y2="10" stroke="#5A5347" stroke-width="0.6" opacity="0.32"/>
          <text x="10" y="21" font-family="Cormorant Garamond, Georgia, serif" font-size="8.5" font-style="italic" fill="#4C463B" opacity="0.45">Le Journal Botanique</text>
          <line x1="8" y1="25" x2="102" y2="25" stroke="#5A5347" stroke-width="0.4" opacity="0.28"/>
          <g stroke="#5C5549" stroke-width="1.1" opacity="0.22">
            <line x1="10" y1="33" x2="50" y2="33"/>
            <line x1="10" y1="39" x2="48" y2="39"/>
            <line x1="10" y1="45" x2="51" y2="45"/>
            <line x1="10" y1="51" x2="44" y2="51"/>
            <line x1="10" y1="60" x2="50" y2="60"/>
            <line x1="10" y1="66" x2="49" y2="66"/>
            <line x1="10" y1="72" x2="46" y2="72"/>
            <line x1="10" y1="78" x2="51" y2="78"/>
            <line x1="59" y1="33" x2="100" y2="33"/>
            <line x1="59" y1="39" x2="96" y2="39"/>
            <line x1="59" y1="45" x2="99" y2="45"/>
            <line x1="59" y1="51" x2="93" y2="51"/>
            <line x1="59" y1="60" x2="100" y2="60"/>
            <line x1="59" y1="66" x2="98" y2="66"/>
            <line x1="59" y1="72" x2="94" y2="72"/>
            <line x1="59" y1="78" x2="99" y2="78"/>
          </g>
          <line x1="54.5" y1="29" x2="54.5" y2="86" stroke="#5A5347" stroke-width="0.4" opacity="0.24"/>
          <text x="10" y="90" font-family="IBM Plex Mono, monospace" font-size="5.5" fill="#5A5347" opacity="0.34">PARIS &middot; PRINTEMPS &middot; NO. 14</text>
        </pattern>

        <!-- Woven Linen Pattern -->
        <pattern id="${p}pat-linen" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="${wrap.outer}" />
          <path d="M0 3 L12 3 M0 9 L12 9" stroke="${wrap.shadow}" stroke-width="0.45" opacity="0.22"/>
          <path d="M3 0 L3 12 M9 0 L9 12" stroke="${wrap.highlight}" stroke-width="0.45" opacity="0.35"/>
        </pattern>

        <!-- Sage Tissue Crinkle Pattern -->
        <pattern id="${p}pat-sage" width="60" height="60" patternUnits="userSpaceOnUse">
          <rect width="60" height="60" fill="${wrap.outer}" />
          <path d="M0 18 Q20 12 42 22 T60 18 M0 46 Q25 39 48 48 T60 44" fill="none" stroke="${wrap.highlight}" stroke-width="1" opacity="0.3"/>
          <path d="M12 0 Q18 28 8 60 M42 0 Q36 30 46 60" fill="none" stroke="${wrap.shadow}" stroke-width="0.7" opacity="0.18"/>
        </pattern>

        <!-- Petal Blush Cotton Paper Pattern -->
        <pattern id="${p}pat-petal" width="36" height="36" patternUnits="userSpaceOnUse">
          <rect width="36" height="36" fill="${wrap.outer}" />
          <path d="M2 8 L14 7 M20 20 L33 21 M6 30 L17 29" stroke="${wrap.highlight}" stroke-width="0.7" opacity="0.34" stroke-linecap="round"/>
          <path d="M13 14 L22 13 M4 22 L10 23" stroke="${wrap.shadow}" stroke-width="0.55" opacity="0.22" stroke-linecap="round"/>
        </pattern>

        <!-- Vintage Rose Gingham Pattern -->
        <pattern id="${p}pat-gingham" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
          <rect width="24" height="24" fill="#FAF0F2" />
          <rect x="0" y="0" width="12" height="24" fill="#E5B2BC" opacity="0.34" />
          <rect x="0" y="0" width="24" height="12" fill="#E5B2BC" opacity="0.34" />
          <rect x="0" y="0" width="12" height="12" fill="#D493A0" opacity="0.24" />
        </pattern>

        <!-- Wrap front shading gradients -->
        <linearGradient id="${p}wrap-shade-left" x1="0%" y1="0%" x2="100%" y2="40%">
          <stop offset="0%" stop-color="${wrap.highlight}" stop-opacity="0.36" />
          <stop offset="55%" stop-color="${wrap.outer}" stop-opacity="0.06" />
          <stop offset="100%" stop-color="${wrap.shadow}" stop-opacity="0.34" />
        </linearGradient>
        <linearGradient id="${p}wrap-shade-right" x1="100%" y1="0%" x2="0%" y2="40%">
          <stop offset="0%" stop-color="${wrap.shadow}" stop-opacity="0.26" />
          <stop offset="55%" stop-color="${wrap.outer}" stop-opacity="0.05" />
          <stop offset="100%" stop-color="${wrap.highlight}" stop-opacity="0.32" />
        </linearGradient>

        <!-- Ribbon sheen gradient -->
        <linearGradient id="${p}ribbon-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${ribbon.light}" />
          <stop offset="45%" stop-color="${ribbon.main}" />
          <stop offset="100%" stop-color="${ribbon.dark}" />
        </linearGradient>
        <radialGradient id="${p}wax-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#CB6B78" />
          <stop offset="55%" stop-color="#A64655" />
          <stop offset="100%" stop-color="#702834" />
        </radialGradient>
      </defs>
    `;
  }

  /* ===================================================================
     INDIVIDUAL FLOWER HEAD ARTWORK (drawn centered around 0,0)
     =================================================================== */

  function drawRoseHead(hue, rng) {
    const rotOffset = (rng() - 0.5) * 32;
    let out = `<g transform="rotate(${rotOffset.toFixed(1)})">`;

    // Subtle green calyx tips peeking out
    for (let i = 0; i < 5; i++) {
      const a = i * 72 + 18;
      out += `<path d="M0 0 C-4 -18 -2 -34 0 -41 C2 -34 4 -18 0 0 Z" fill="#5A7254" opacity="0.82" transform="rotate(${a})"/>`;
    }

    // Outer ruffled guard petals (6 petals)
    for (let i = 0; i < 6; i++) {
      const a = i * 60 + (rng() - 0.5) * 10;
      const r = 34 + rng() * 3;
      out += `
        <g transform="rotate(${a.toFixed(1)})">
          <path d="M0 -6 C-18 -10 -26 -24 -14 -${r.toFixed(1)} C-6 -${(r + 4).toFixed(1)} 7 -${(r + 3).toFixed(1)} 16 -${(r - 1).toFixed(1)} C25 -22 17 -9 0 -6 Z"
            fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.45"/>
          <path d="M-12 -${(r - 4).toFixed(1)} C-4 -${(r + 2).toFixed(1)} 6 -${(r + 1).toFixed(1)} 13 -${(r - 4).toFixed(1)}"
            fill="none" stroke="${hue.light}" stroke-width="2.1" stroke-linecap="round" opacity="0.65"/>
        </g>`;
    }

    // Middle cupped petals (6 petals)
    for (let i = 0; i < 6; i++) {
      const a = i * 60 + 28 + (rng() - 0.5) * 8;
      out += `
        <g transform="rotate(${a.toFixed(1)})">
          <path d="M0 -4 C-15 -7 -20 -18 -11 -26 C-3 -31 5 -31 12 -25 C19 -17 14 -6 0 -4 Z"
            fill="${hue.light}" stroke="${hue.dark}" stroke-width="0.65" stroke-opacity="0.4"/>
          <path d="M-10 -14 C-5 -21 6 -21 10 -14 C6 -9 -6 -9 -10 -14 Z"
            fill="${hue.base}" opacity="0.58"/>
        </g>`;
    }

    // Inner tight spiral petals (5 petals)
    for (let i = 0; i < 5; i++) {
      const a = i * 72 + 10;
      out += `
        <g transform="rotate(${a})">
          <path d="M0 -2 C-11 -4 -14 -12 -7 -18 C-1 -21 5 -20 9 -16 C13 -11 9 -3 0 -2 Z"
            fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.52"/>
          <path d="M-6 -15 C-1 -18 4 -18 7 -14" fill="none" stroke="${hue.light}" stroke-width="1.4" opacity="0.72" stroke-linecap="round"/>
        </g>`;
    }

    // Deep spiral heart bud
    out += `
      <circle cx="0" cy="0" r="10.5" fill="${hue.dark}" opacity="0.82"/>
      <path d="M-6 2 C-8 -5 -1 -10 5 -6 C9 -3 8 5 2 7 C-2 8 -6 5 -4 0 C-2 -4 3 -4 4 0 C4 3 1 4 -1 2"
        fill="none" stroke="${hue.light}" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/>
      <path d="M-4 -3 C0 -7 6 -5 5 1" fill="none" stroke="${hue.accent}" stroke-width="1.2" opacity="0.6" stroke-linecap="round"/>
    `;
    out += `</g>`;
    return out;
  }

  function drawPeonyHead(hue, rng) {
    const rot = (rng() - 0.5) * 25;
    let out = `<g transform="rotate(${rot.toFixed(1)})">`;

    // Lush ruffled outer skirt (8 big scalloped petals)
    for (let i = 0; i < 8; i++) {
      const a = i * 45 + (rng() - 0.5) * 8;
      const rad = 36 + rng() * 5;
      out += `
        <g transform="rotate(${a.toFixed(1)})">
          <path d="M0 -4 C-16 -10 -25 -24 -16 -${rad.toFixed(1)} C-9 -${(rad + 5).toFixed(1)} -2 -${(rad + 2).toFixed(1)} 0 -${(rad + 5).toFixed(1)} C4 -${(rad + 3).toFixed(1)} 11 -${(rad + 5).toFixed(1)} 17 -${(rad - 1).toFixed(1)} C24 -22 15 -9 0 -4 Z"
            fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.65" stroke-opacity="0.38"/>
          <path d="M-12 -${(rad - 5).toFixed(1)} Q0 -${(rad + 4).toFixed(1)} 13 -${(rad - 5).toFixed(1)}"
            fill="none" stroke="${hue.light}" stroke-width="2.4" opacity="0.7" stroke-linecap="round"/>
        </g>`;
    }

    // Mid cloud of ruffled petals (7 petals)
    for (let i = 0; i < 7; i++) {
      const a = i * 51.4 + 22 + (rng() - 0.5) * 8;
      out += `
        <g transform="rotate(${a.toFixed(1)})">
          <path d="M0 -3 C-14 -7 -19 -18 -12 -27 C-5 -32 5 -32 13 -26 C19 -18 13 -7 0 -3 Z"
            fill="${hue.light}" stroke="${hue.dark}" stroke-width="0.6" stroke-opacity="0.34"/>
          <path d="M-8 -12 Q0 -24 8 -12" fill="${hue.base}" opacity="0.45"/>
        </g>`;
    }

    // Inner crinkled bowl petals (6 petals)
    for (let i = 0; i < 6; i++) {
      const a = i * 60 + 8;
      out += `
        <g transform="rotate(${a})">
          <path d="M0 -2 C-9 -5 -12 -13 -6 -19 C-1 -22 4 -22 8 -18 C12 -12 8 -5 0 -2 Z"
            fill="${hue.base}" stroke="${hue.light}" stroke-width="0.9" stroke-opacity="0.72"/>
        </g>`;
    }

    // Golden peeking stamen heart
    out += `<circle cx="0" cy="0" r="8.5" fill="${hue.dark}" opacity="0.55"/>`;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + rng() * 0.2;
      const dist = 3 + rng() * 5.2;
      const sx = Math.cos(a) * dist;
      const sy = Math.sin(a) * dist;
      out += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="1.45" fill="${hue.accent}" opacity="0.95"/>`;
    }
    // Delicate inner overlapping petal tucking across the stamens
    out += `<path d="M-9 3 C-6 -5 6 -6 10 2 C5 8 -5 9 -9 3 Z" fill="${hue.light}" opacity="0.78" stroke="${hue.dark}" stroke-width="0.5" stroke-opacity="0.3"/>`;

    out += `</g>`;
    return out;
  }

  function drawTulipHead(hue, rng) {
    const tilt = (rng() - 0.5) * 14;
    return `
      <g transform="translate(0, 6) rotate(${tilt.toFixed(1)})">
        <!-- Back central petal -->
        <path d="M0 10 C-14 -4 -14 -30 0 -46 C14 -30 14 -4 0 10 Z"
          fill="${hue.dark}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.4"/>
        <!-- Back left & right peeking tips -->
        <path d="M-4 8 C-21 -2 -23 -28 -11 -42 C-3 -32 -1 -12 -4 8 Z"
          fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.6" stroke-opacity="0.35"/>
        <path d="M4 8 C21 -2 23 -28 11 -42 C3 -32 1 -12 4 8 Z"
          fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.6" stroke-opacity="0.35"/>
        <!-- Front sweeping left petal -->
        <path d="M0 12 C-20 8 -26 -14 -16 -38 C-11 -31 -4 -18 1 10 Z"
          fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.38"/>
        <path d="M-15 -34 C-19 -17 -15 -2 -4 7" fill="none" stroke="${hue.light}" stroke-width="2" opacity="0.55" stroke-linecap="round"/>
        <!-- Front sweeping right petal -->
        <path d="M0 12 C20 8 26 -14 16 -38 C11 -31 4 -18 -1 10 Z"
          fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.38"/>
        <!-- Center sculptural front chalice petal -->
        <path d="M0 13 C-16 8 -18 -16 -7 -37 C-3 -42 3 -42 7 -37 C18 -16 16 8 0 13 Z"
          fill="${hue.light}" stroke="${hue.dark}" stroke-width="0.75" stroke-opacity="0.4"/>
        <!-- Soft vertical petal shading & vein -->
        <path d="M0 11 C-11 6 -12 -14 -5 -33 C-1 -20 -1 -4 0 11 Z" fill="${hue.base}" opacity="0.48"/>
        <path d="M0 11 C11 6 12 -14 5 -33 C1 -20 1 -4 0 11 Z" fill="${hue.base}" opacity="0.3"/>
        <path d="M0 10 L0 -31" stroke="${hue.dark}" stroke-width="0.6" opacity="0.22"/>
      </g>
    `;
  }

  function drawRanunculusHead(hue, rng) {
    const rot = (rng() - 0.5) * 40;
    let out = `<g transform="rotate(${rot.toFixed(1)})">`;

    // 5 dense concentric rings of paper-thin scalloped petals
    const rings = [
      { count: 10, r: 32, w: 13, fill: hue.light, stroke: hue.dark },
      { count: 9, r: 26, w: 12, fill: hue.base, stroke: hue.dark },
      { count: 8, r: 20, w: 10, fill: hue.light, stroke: hue.dark },
      { count: 7, r: 14, w: 8, fill: hue.base, stroke: hue.dark },
      { count: 6, r: 9, w: 6, fill: hue.dark, stroke: hue.light }
    ];

    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.count; i++) {
        const a = (i / ring.count) * 360 + ri * 21 + (rng() - 0.5) * 9;
        const rr = ring.r + (rng() - 0.5) * 2.2;
        out += `
          <g transform="rotate(${a.toFixed(1)})">
            <path d="M0 -2 C-${ring.w} -${(rr * 0.45).toFixed(1)} -${(ring.w * 0.95).toFixed(1)} -${rr.toFixed(1)} 0 -${(rr + 2).toFixed(1)} C${(ring.w * 0.95).toFixed(1)} -${rr.toFixed(1)} ${ring.w} -${(rr * 0.45).toFixed(1)} 0 -2 Z"
              fill="${ring.fill}" stroke="${ring.stroke}" stroke-width="0.6" stroke-opacity="0.42"/>
          </g>`;
      }
    });

    // Tight characteristic green/dark button eye
    out += `
      <circle cx="0" cy="0" r="5.2" fill="${hue.accent}" opacity="0.9"/>
      <circle cx="-1.2" cy="-1.2" r="2.2" fill="${hue.light}" opacity="0.5"/>
    `;
    out += `</g>`;
    return out;
  }

  function drawAnemoneHead(hue, rng) {
    const rot = (rng() - 0.5) * 30;
    let out = `<g transform="rotate(${rot.toFixed(1)})">`;

    // 6 wide, overlapping papery petals (3 back, 3 front)
    for (let i = 0; i < 6; i++) {
      const a = i * 60 + (i % 2 === 0 ? 0 : 4) + (rng() - 0.5) * 6;
      const fill = i % 2 === 0 ? hue.base : hue.light;
      out += `
        <g transform="rotate(${a.toFixed(1)})">
          <path d="M0 -4 C-17 -10 -24 -26 -14 -37 C-5 -43 6 -43 15 -36 C24 -26 17 -10 0 -4 Z"
            fill="${fill}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.48"/>
          <!-- Delicate dark petal veins radiating from center -->
          <path d="M0 -8 C-4 -18 -6 -26 -5 -33 M0 -8 C0 -19 0 -28 0 -36 M0 -8 C4 -18 6 -26 5 -33"
            fill="none" stroke="${hue.dark}" stroke-width="0.55" opacity="0.28"/>
        </g>`;
    }

    // Signature velvety navy-charcoal anemone center + halo of radiating stamens
    out += `<circle cx="0" cy="0" r="13.5" fill="${hue.light}" opacity="0.55"/>`;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const x1 = Math.cos(a) * 8.5;
      const y1 = Math.sin(a) * 8.5;
      const x2 = Math.cos(a) * (13.2 + (i % 2) * 1.6);
      const y2 = Math.sin(a) * (13.2 + (i % 2) * 1.6);
      out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${hue.accent}" stroke-width="0.9" opacity="0.85"/>`;
      out += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="1.4" fill="${hue.accent}"/>`;
    }
    out += `
      <circle cx="0" cy="0" r="9.4" fill="${hue.accent}"/>
      <circle cx="-2.4" cy="-2.4" r="3.4" fill="#4C5068" opacity="0.45"/>
      <circle cx="1.5" cy="1.5" r="5.5" fill="none" stroke="#13141C" stroke-width="0.8" stroke-dasharray="1.5 2"/>
    `;
    out += `</g>`;
    return out;
  }

  function drawLilyHead(hue, rng) {
    const rot = (rng() - 0.5) * 26;
    let out = `<g transform="rotate(${rot.toFixed(1)})">`;

    // 3 outer gracefully pointed lily sepals (back tier)
    for (let i = 0; i < 3; i++) {
      const a = i * 120 + 60 + (rng() - 0.5) * 6;
      const len = 43 + rng() * 3.5;
      out += `
        <g transform="rotate(${a.toFixed(1)})">
          <path d="M0 0 C-11 -10 -15 -26 -5 -${(len - 4).toFixed(1)} Q0 -${(len + 3).toFixed(1)} 5 -${(len - 4).toFixed(1)} C15 -26 11 -10 0 0 Z"
            fill="${hue.light}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.45"/>
          <!-- Rich painted blush stripe along center of petal -->
          <path d="M0 -3 C-7 -12 -9 -25 -3 -${(len - 9).toFixed(1)} Q0 -${(len - 4).toFixed(1)} 3 -${(len - 9).toFixed(1)} C9 -25 7 -12 0 -3 Z"
            fill="${hue.base}" opacity="0.72"/>
          <path d="M0 -4 L0 -${(len - 6).toFixed(1)}" stroke="${hue.dark}" stroke-width="0.7" opacity="0.36"/>
          <!-- Iconic tiny oriental lily freckles along lower throat -->
          <circle cx="-2.4" cy="-12" r="0.9" fill="${hue.dark}" opacity="0.65"/>
          <circle cx="2.6" cy="-14" r="0.85" fill="${hue.dark}" opacity="0.6"/>
          <circle cx="-1.2" cy="-19" r="0.8" fill="${hue.dark}" opacity="0.55"/>
          <circle cx="1.8" cy="-21" r="0.75" fill="${hue.dark}" opacity="0.5"/>
        </g>`;
    }

    // 3 wider ruffled inner lily petals (front tier)
    for (let i = 0; i < 3; i++) {
      const a = i * 120 + (rng() - 0.5) * 6;
      const len = 44 + rng() * 3.5;
      out += `
        <g transform="rotate(${a.toFixed(1)})">
          <path d="M0 1 C-14 -9 -19 -26 -8 -${(len - 5).toFixed(1)} C-3 -${(len + 2).toFixed(1)} 3 -${(len + 2).toFixed(1)} 8 -${(len - 5).toFixed(1)} C19 -26 14 -9 0 1 Z"
            fill="${hue.light}" stroke="${hue.dark}" stroke-width="0.75" stroke-opacity="0.48"/>
          <!-- Painted pink core shading fading smoothly into soft white-blushed edge -->
          <path d="M0 -2 C-9 -11 -11 -25 -4 -${(len - 10).toFixed(1)} Q0 -${(len - 4).toFixed(1)} 4 -${(len - 10).toFixed(1)} C11 -25 9 -11 0 -2 Z"
            fill="${hue.base}" opacity="0.82"/>
          <!-- Pale chartreuse-cream throat glow -->
          <path d="M0 0 C-3 -5 -3 -11 0 -14 C3 -11 3 -5 0 0 Z" fill="#E6E5B8" opacity="0.65"/>
          <path d="M0 -3 L0 -${(len - 5).toFixed(1)}" stroke="${hue.dark}" stroke-width="0.75" opacity="0.34"/>
          <!-- Delicate speckles -->
          <circle cx="-3.5" cy="-13" r="1.0" fill="${hue.dark}" opacity="0.72"/>
          <circle cx="3.2" cy="-15" r="0.95" fill="${hue.dark}" opacity="0.7"/>
          <circle cx="-1.6" cy="-18" r="0.9" fill="${hue.dark}" opacity="0.62"/>
          <circle cx="2.1" cy="-21" r="0.85" fill="${hue.dark}" opacity="0.58"/>
          <circle cx="-3.0" cy="-23" r="0.8" fill="${hue.dark}" opacity="0.5"/>
          <circle cx="0.6" cy="-25" r="0.75" fill="${hue.dark}" opacity="0.45"/>
        </g>`;
    }

    // Soft pale-green center star throat
    out += `<circle cx="0" cy="0" r="5.5" fill="#B6C48D" opacity="0.82"/>`;

    // 6 sweeping curved lily stamens with velvety russet-cinnamon pollen anthers
    for (let i = 0; i < 6; i++) {
      const a = i * 60 + 25 + (rng() - 0.5) * 8;
      const rad = 16 + rng() * 5;
      out += `
        <g transform="rotate(${a.toFixed(1)})">
          <path d="M0 0 Q3 -${(rad * 0.55).toFixed(1)} 0 -${rad.toFixed(1)}"
            fill="none" stroke="#DFDFB9" stroke-width="1.15" stroke-linecap="round"/>
          <ellipse cx="0" cy="-${(rad + 1.5).toFixed(1)}" rx="3.4" ry="1.5" transform="rotate(-18 0 -${(rad + 1.5).toFixed(1)})"
            fill="${hue.accent}" stroke="#692B14" stroke-width="0.4"/>
        </g>`;
    }

    // Central graceful pistil
    out += `
      <path d="M0 0 Q-2 -8 1 -13" fill="none" stroke="#859E64" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="1.2" cy="-13.6" r="2.1" fill="#6F8950"/>
    `;

    out += `</g>`;
    return out;
  }

  function drawHydrangeaHead(hue, rng) {
    let out = `<g>`;
    // Soft shadowed foliage backdrop behind hydrangea cloud
    out += `<circle cx="0" cy="4" r="34" fill="${hue.dark}" opacity="0.28"/>`;

    // 16 overlapping 4-petaled florets arranged in an organic dome
    const coords = [
      [-20, -18, 0.92], [2, -24, 0.96], [22, -16, 0.9],
      [-28, -2, 0.9], [-10, -8, 1.02], [11, -9, 1.0], [28, -1, 0.88],
      [-22, 14, 0.9], [-6, 8, 1.04], [13, 8, 1.02], [24, 14, 0.86],
      [-12, 22, 0.88], [6, 22, 0.9], [0, -2, 1.08], [-17, -4, 0.94], [18, -4, 0.94]
    ];

    coords.forEach(([cx, cy, sc], idx) => {
      const rot = rng() * 90;
      const jitterX = cx + (rng() - 0.5) * 4;
      const jitterY = cy + (rng() - 0.5) * 4;
      const fill = idx % 3 === 0 ? hue.light : idx % 3 === 1 ? hue.base : hue.dark;
      const fillOpacity = idx % 3 === 2 ? 0.78 : 0.96;

      out += `<g transform="translate(${jitterX.toFixed(1)}, ${jitterY.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc})">`;
      for (let p = 0; p < 4; p++) {
        out += `<path d="M0 0 C-6 -4 -8 -12 0 -14 C8 -12 6 -4 0 0 Z" fill="${fill}" fill-opacity="${fillOpacity}" stroke="${hue.dark}" stroke-width="0.55" stroke-opacity="0.38" transform="rotate(${p * 90})"/>`;
      }
      out += `<circle cx="0" cy="0" r="1.8" fill="${hue.accent}"/>`;
      out += `</g>`;
    });

    out += `</g>`;
    return out;
  }

  function drawChamomileHead(hue, rng) {
    // Cluster of 3 dainty branching chamomile daisies
    let out = `<g>`;
    out += `
      <path d="M0 44 C-2 26 -14 14 -20 -4" fill="none" stroke="#5A7250" stroke-width="2" stroke-linecap="round"/>
      <path d="M0 44 C3 24 14 14 22 4" fill="none" stroke="#5A7250" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M0 44 C0 24 1 6 2 -20" fill="none" stroke="#4D6545" stroke-width="2.1" stroke-linecap="round"/>
      <!-- Feathery chamomile leaf wisps -->
      <path d="M-2 26 C-12 24 -16 20 -18 16 M-8 23 C-12 28 -14 31 -14 31" fill="none" stroke="#5E7854" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M3 29 C12 27 17 24 20 20" fill="none" stroke="#5E7854" stroke-width="1.3" stroke-linecap="round"/>
    `;

    const heads = [
      { x: 2, y: -22, scale: 1.05, petals: 12 },
      { x: -20, y: -5, scale: 0.84, petals: 11 },
      { x: 22, y: 4, scale: 0.78, petals: 10 }
    ];

    heads.forEach((h) => {
      const rot = rng() * 30;
      out += `<g transform="translate(${h.x}, ${h.y}) scale(${h.scale}) rotate(${rot.toFixed(1)})">`;
      for (let i = 0; i < h.petals; i++) {
        const a = (i / h.petals) * 360 + (rng() - 0.5) * 6;
        out += `<path d="M0 -4 C-3.2 -9 -3.2 -17 0 -21 C3.2 -17 3.2 -9 0 -4 Z"
          fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.55" stroke-opacity="0.45" transform="rotate(${a.toFixed(1)})"/>`;
      }
      out += `
        <circle cx="0" cy="0" r="6.8" fill="${hue.accent}"/>
        <circle cx="-1.5" cy="-1.6" r="2.8" fill="#F0C76B" opacity="0.65"/>
        <circle cx="1.8" cy="1.8" r="1" fill="#8C5912" opacity="0.55"/>
        <circle cx="-1.8" cy="2.2" r="0.9" fill="#8C5912" opacity="0.5"/>
        <circle cx="2.2" cy="-1.4" r="0.9" fill="#8C5912" opacity="0.5"/>
      `;
      out += `</g>`;
    });

    out += `</g>`;
    return out;
  }

  function drawLavenderHead(hue, rng) {
    let out = `<g>`;
    // Slender woody green flower spike with secondary side spike
    out += `
      <path d="M0 44 C-1 20 -1 -12 0 -48" fill="none" stroke="${hue.accent}" stroke-width="2" stroke-linecap="round"/>
      <path d="M-1 26 C-11 16 -16 4 -19 -14" fill="none" stroke="${hue.accent}" stroke-width="1.5" stroke-linecap="round"/>
    `;

    // Main tiered violet calyx buds
    const mainTiers = [-45, -38, -31, -24, -17, -10, -2, 6];
    mainTiers.forEach((y, idx) => {
      const spread = 3.5 + (idx < 3 ? idx * 1.4 : 4.2);
      const sz = idx === 0 ? 0.72 : 1;
      out += `
        <g transform="translate(0, ${y}) scale(${sz})">
          <ellipse cx="-${spread.toFixed(1)}" cy="0" rx="3.4" ry="5.5" transform="rotate(-24 -${spread.toFixed(1)} 0)" fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.5" stroke-opacity="0.4"/>
          <ellipse cx="${spread.toFixed(1)}" cy="1" rx="3.4" ry="5.5" transform="rotate(24 ${spread.toFixed(1)} 1)" fill="${hue.dark}" opacity="0.88"/>
          <ellipse cx="0" cy="-2" rx="3.2" ry="5.2" fill="${hue.light}" stroke="${hue.dark}" stroke-width="0.45" stroke-opacity="0.35"/>
        </g>`;
    });

    // Secondary delicate side spike buds
    const sideTiers = [[-19, -15], [-17, -7], [-14, 1], [-10, 9]];
    sideTiers.forEach(([x, y], idx) => {
      const sc = idx === 0 ? 0.65 : 0.82;
      out += `
        <g transform="translate(${x}, ${y}) rotate(-16) scale(${sc})">
          <ellipse cx="-3" cy="0" rx="3" ry="4.8" transform="rotate(-20 -3 0)" fill="${hue.base}"/>
          <ellipse cx="3" cy="1" rx="3" ry="4.8" transform="rotate(20 3 1)" fill="${hue.light}"/>
          <ellipse cx="0" cy="-1.5" rx="2.6" ry="4.4" fill="${hue.dark}" opacity="0.82"/>
        </g>`;
    });

    out += `</g>`;
    return out;
  }

  function drawBabysBreathHead(hue, rng) {
    let out = `<g>`;
    // Airy fine branching stems
    const twigs = [
      "M0 44 C-2 22 -8 8 -22 -12",
      "M-4 28 C-16 18 -26 12 -32 2",
      "M0 44 C2 24 6 6 20 -18",
      "M3 30 C16 20 26 10 32 -2",
      "M0 44 C0 20 0 -8 -2 -36",
      "M-1 10 C8 -4 12 -18 10 -32",
      "M-1 14 C-10 0 -14 -14 -12 -28"
    ];
    twigs.forEach((d) => {
      out += `<path d="${d}" fill="none" stroke="${hue.accent}" stroke-width="1.15" stroke-linecap="round" opacity="0.85"/>`;
    });

    // 22 delicate little starry clusters
    const buds = [
      [-22, -12], [-28, -6], [-16, -20], [-32, 2], [-24, 10],
      [-12, -28], [-18, -32], [-2, -36], [5, -40], [10, -32],
      [18, -26], [20, -18], [28, -10], [32, -2], [24, 8],
      [-8, -4], [6, -10], [12, 4], [-14, 12], [0, -22], [15, -14], [-6, -18]
    ];

    buds.forEach(([bx, by]) => {
      const x = bx + (rng() - 0.5) * 4;
      const y = by + (rng() - 0.5) * 4;
      const r = 3.2 + rng() * 2.2;
      out += `<g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">`;
      for (let p = 0; p < 5; p++) {
        const a = p * 72 + rng() * 20;
        out += `<circle cx="${(Math.cos(a * Math.PI / 180) * (r * 0.65)).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * (r * 0.65)).toFixed(1)}" r="${(r * 0.55).toFixed(1)}" fill="${hue.base}" stroke="${hue.dark}" stroke-width="0.35" stroke-opacity="0.45"/>`;
      }
      out += `<circle cx="0" cy="0" r="${(r * 0.42).toFixed(1)}" fill="${hue.light}"/>`;
      out += `</g>`;
    });

    out += `</g>`;
    return out;
  }

  function drawEucalyptusHead(hue, rng) {
    let out = `<g>`;
    // Arching woody stem
    out += `<path d="M0 52 C-4 22 -3 -10 5 -48" fill="none" stroke="${hue.accent}" stroke-width="2.1" stroke-linecap="round"/>`;

    // Opposite pairs of frosted silver-dollar coin leaves
    const pairs = [
      { y: 24, x: -3, s: 1.05 },
      { y: 9, x: -3, s: 1.0 },
      { y: -6, x: -1, s: 0.92 },
      { y: -20, x: 1, s: 0.82 },
      { y: -33, x: 3, s: 0.68 }
    ];

    pairs.forEach((p, idx) => {
      const tiltL = -34 + (rng() - 0.5) * 10;
      const tiltR = 32 + (rng() - 0.5) * 10;
      const fillL = idx % 2 === 0 ? hue.base : hue.light;
      const fillR = idx % 2 === 0 ? hue.light : hue.base;

      out += `
        <g transform="translate(${p.x}, ${p.y}) scale(${p.s})">
          <!-- Left coin leaf -->
          <g transform="translate(-12, -2) rotate(${tiltL.toFixed(1)})">
            <ellipse cx="0" cy="0" rx="12.5" ry="10.5" fill="${fillL}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.45"/>
            <path d="M10 1 Q0 0 -9 -1" stroke="${hue.light}" stroke-width="0.8" opacity="0.65"/>
          </g>
          <!-- Right coin leaf -->
          <g transform="translate(12, -4) rotate(${tiltR.toFixed(1)})">
            <ellipse cx="0" cy="0" rx="12.5" ry="10.5" fill="${fillR}" stroke="${hue.dark}" stroke-width="0.7" stroke-opacity="0.45"/>
            <path d="M-10 1 Q0 0 9 -1" stroke="${hue.light}" stroke-width="0.8" opacity="0.65"/>
          </g>
        </g>`;
    });

    // Delicate young tip leaf
    out += `<ellipse cx="6" cy="-50" rx="6" ry="8" transform="rotate(14 6 -50)" fill="${hue.light}" stroke="${hue.dark}" stroke-width="0.6" stroke-opacity="0.45"/>`;
    out += `</g>`;
    return out;
  }

  function drawOliveHead(hue, rng) {
    let out = `<g>`;
    // Graceful arching olive twig
    out += `<path d="M0 52 C-5 24 -2 -8 8 -48" fill="none" stroke="#6E6352" stroke-width="2" stroke-linecap="round"/>`;
    out += `<path d="M-2 16 C-12 6 -20 -4 -26 -18" fill="none" stroke="#6E6352" stroke-width="1.35" stroke-linecap="round"/>`;

    // Opposite lance-shaped silvery-green leaves
    const leaves = [
      { x: -2, y: 24, a: -54, s: 1.0, light: false },
      { x: -2, y: 22, a: 48, s: 0.96, light: true },
      { x: -1, y: 6, a: -48, s: 1.04, light: true },
      { x: 0, y: 4, a: 52, s: 1.0, light: false },
      { x: 2, y: -11, a: -44, s: 0.94, light: false },
      { x: 3, y: -13, a: 46, s: 0.92, light: true },
      { x: 5, y: -27, a: -38, s: 0.84, light: true },
      { x: 6, y: -29, a: 40, s: 0.82, light: false },
      { x: 8, y: -44, a: 10, s: 0.78, light: true },
      // Side twig leaves
      { x: -14, y: 2, a: -82, s: 0.85, light: true },
      { x: -18, y: -5, a: -22, s: 0.82, light: false },
      { x: -25, y: -16, a: -46, s: 0.78, light: true }
    ];

    leaves.forEach((lf) => {
      const ang = lf.a + (rng() - 0.5) * 6;
      const fill = lf.light ? hue.light : hue.base;
      out += `
        <g transform="translate(${lf.x}, ${lf.y}) rotate(${ang.toFixed(1)}) scale(${lf.s})">
          <path d="M0 0 C-5 -8 -5 -22 0 -30 C5 -22 5 -8 0 0 Z" fill="${fill}" stroke="${hue.dark}" stroke-width="0.65" stroke-opacity="0.45"/>
          <path d="M0 -1 L0 -26" stroke="${lf.light ? hue.dark : hue.light}" stroke-width="0.6" opacity="0.48"/>
        </g>`;
    });

    // Two tiny dusky olives tucked on the branch
    out += `
      <ellipse cx="6" cy="11" rx="3.4" ry="4.5" transform="rotate(24 6 11)" fill="${hue.accent}" stroke="#2B2A20" stroke-width="0.5"/>
      <ellipse cx="4.8" cy="9.6" rx="1.1" ry="1.8" transform="rotate(24 4.8 9.6)" fill="#A8AA96" opacity="0.5"/>
      <ellipse cx="-8" cy="-4" rx="3" ry="4" transform="rotate(-18 -8 -4)" fill="${hue.accent}" stroke="#2B2A20" stroke-width="0.5"/>
    `;

    out += `</g>`;
    return out;
  }

  function renderFlowerHead(typeId, hue, seed) {
    const rng = seededRandom(seed || 17);
    switch (typeId) {
      case "lily": return drawLilyHead(hue, rng);
      case "rose": return drawRoseHead(hue, rng);
      case "peony": return drawPeonyHead(hue, rng);
      case "tulip": return drawTulipHead(hue, rng);
      case "ranunculus": return drawRanunculusHead(hue, rng);
      case "anemone": return drawAnemoneHead(hue, rng);
      case "hydrangea": return drawHydrangeaHead(hue, rng);
      case "chamomile": return drawChamomileHead(hue, rng);
      case "lavender": return drawLavenderHead(hue, rng);
      case "babysbreath": return drawBabysBreathHead(hue, rng);
      case "eucalyptus": return drawEucalyptusHead(hue, rng);
      case "olive": return drawOliveHead(hue, rng);
      default: return drawLilyHead(hue, rng);
    }
  }

  // Render an individual miniature specimen SVG for the catalog shelf
  function renderThumbnailSVG(typeId, hue) {
    const head = renderFlowerHead(typeId, hue, 42);
    const hasOwnStem = typeId === "chamomile" || typeId === "lavender" || typeId === "babysbreath" || typeId === "eucalyptus" || typeId === "olive";
    const stemPath = hasOwnStem
      ? `<path d="M0 36 L0 56" stroke="#536B4B" stroke-width="2.2" stroke-linecap="round"/>`
      : `<path d="M0 10 C1 26 -1 42 -2 56" stroke="#4D6647" stroke-width="2.6" fill="none" stroke-linecap="round"/>
         <path d="M0 36 C-11 32 -16 25 -14 20 C-7 22 -2 29 0 36 Z" fill="#5D7756"/>`;

    return `
      <svg viewBox="-50 -56 100 116" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g transform="translate(0, 2)">
          ${stemPath}
          ${head}
        </g>
      </svg>
    `;
  }

  /* ===================================================================
     WRAPPING PAPER CONE, RIBBON BOW, WAX SEAL & PINNED GIFT TAG
     =================================================================== */

  function getWrapFillUrl(wrapId, idPrefix) {
    return `url(#${idPrefix || ""}pat-${wrapId})`;
  }

  // Back paper layers behind the flowers
  function renderWrapBack(wrap, idPrefix) {
    const p = idPrefix || "";
    const fill = getWrapFillUrl(wrap.id, p);
    return `
      <g class="bouquet-wrap-back" filter="url(#${p}soft-shadow)">
        <!-- Crisp tall left tissue/paper peak -->
        <path d="M278 446 L112 222 C136 184 196 158 262 172 L292 442 Z"
          fill="${fill}" stroke="${wrap.shadow}" stroke-width="1" stroke-opacity="0.5"/>
        <path d="M278 446 L112 222 C136 184 196 158 262 172 L292 442 Z"
          fill="${wrap.inner}" opacity="0.24"/>

        <!-- Crisp tall right paper peak -->
        <path d="M282 446 L448 214 C422 176 358 156 294 176 L268 442 Z"
          fill="${fill}" stroke="${wrap.shadow}" stroke-width="1" stroke-opacity="0.5"/>
        <path d="M282 446 L448 214 C422 176 358 156 294 176 L268 442 Z"
          fill="${wrap.shadow}" opacity="0.14"/>

        <!-- Inner lining tissue peek right behind the blooms -->
        <path d="M168 258 C215 212 346 212 392 258 L334 446 L226 446 Z"
          fill="#FAF5EB" opacity="0.56" stroke="#D2C7B4" stroke-width="0.8"/>
      </g>
    `;
  }

  // Exposed cut stem ends peeking gracefully out the bottom of the wrap
  function renderStemBottoms(count) {
    if (count === 0) return "";
    const shown = Math.min(Math.max(count, 3), 9);
    let out = `<g class="stem-bottoms">`;
    for (let i = 0; i < shown; i++) {
      const t = shown === 1 ? 0 : (i / (shown - 1)) - 0.5;
      const topX = 280 + t * 18;
      const botX = 280 + t * 42;
      const botY = 562 + Math.abs(t) * 14 + (i % 2) * 7;
      const shade = i % 2 === 0 ? "#4E6848" : "#5F7B58";
      out += `<path d="M${topX.toFixed(1)} 474 Q${((topX + botX) / 2).toFixed(1)} 522 ${botX.toFixed(1)} ${botY.toFixed(1)}"
        stroke="${shade}" stroke-width="4.2" stroke-linecap="round" fill="none"/>`;
      out += `<ellipse cx="${botX.toFixed(1)}" cy="${botY.toFixed(1)}" rx="2.1" ry="1.2" fill="#9BB18B"/>`;
    }
    out += `</g>`;
    return out;
  }

  // Front hand-folded paper cone hugging the lower stems
  function renderWrapFront(wrap, idPrefix) {
    const p = idPrefix || "";
    const fill = getWrapFillUrl(wrap.id, p);
    return `
      <g class="bouquet-wrap-front" filter="url(#${p}paper-crease)">
        <!-- Soft inner cuff shadow -->
        <path d="M150 326 Q280 356 410 326 L336 534 Q280 546 224 534 Z"
          fill="${wrap.shadow}" opacity="0.22"/>

        <!-- Left overlapping angled paper fold -->
        <path d="M144 316 C188 336 244 358 312 396 L334 534 C290 544 252 544 222 532 Z"
          fill="${fill}" stroke="${wrap.shadow}" stroke-width="1" stroke-opacity="0.55"/>
        <path d="M144 316 C188 336 244 358 312 396 L334 534 C290 544 252 544 222 532 Z"
          fill="url(#${p}wrap-shade-left)"/>

        <!-- Right overlapping angled paper fold (tucked crisply over left) -->
        <path d="M416 312 C370 334 310 364 246 404 L224 532 C266 544 306 544 338 530 Z"
          fill="${fill}" stroke="${wrap.shadow}" stroke-width="1.1" stroke-opacity="0.6"/>
        <path d="M416 312 C370 334 310 364 246 404 L224 532 C266 544 306 544 338 530 Z"
          fill="url(#${p}wrap-shade-right)"/>

        <!-- Crisp paper crease lines -->
        <path d="M416 312 C370 334 310 364 246 404" fill="none" stroke="${wrap.highlight}" stroke-width="1.4" opacity="0.7"/>
        <path d="M246 404 L224 532" fill="none" stroke="${wrap.shadow}" stroke-width="0.9" opacity="0.4"/>
      </g>
    `;
  }

  // Tied Ribbon Bow & Flowing Tails
  function renderRibbon(ribbon, idPrefix) {
    const p = idPrefix || "";
    if (ribbon.texture === "twine") {
      return `
        <g class="bouquet-ribbon" filter="url(#${p}bloom-depth)">
          <!-- Multi-wrapped rustic jute twine around the waist -->
          <path d="M236 456 Q280 468 324 456" fill="none" stroke="${ribbon.dark}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M235 462 Q280 475 325 462" fill="none" stroke="${ribbon.main}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M237 468 Q280 480 323 468" fill="none" stroke="${ribbon.light}" stroke-width="2.6" stroke-linecap="round"/>
          <!-- Loose hand-tied twine bow loops -->
          <path d="M280 468 C252 452 232 464 244 480 C252 490 272 478 280 470 Z" fill="none" stroke="${ribbon.main}" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M280 468 C308 452 328 464 316 480 C308 490 288 478 280 470 Z" fill="none" stroke="${ribbon.dark}" stroke-width="3.4" stroke-linecap="round"/>
          <!-- Trailing jute ends -->
          <path d="M278 472 C264 498 256 524 244 548" fill="none" stroke="${ribbon.main}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M282 472 C294 500 302 526 312 554" fill="none" stroke="${ribbon.dark}" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="280" cy="469" r="5.5" fill="${ribbon.dark}"/>
          <circle cx="279" cy="468" r="3.5" fill="${ribbon.light}" opacity="0.6"/>
        </g>
      `;
    }

    return `
      <g class="bouquet-ribbon" filter="url(#${p}bloom-depth)">
        <!-- Flowing silk ribbon tails -->
        <path d="M276 470 C262 504 252 536 236 566 L248 562 L254 572 C267 542 276 508 282 474 Z"
          fill="${ribbon.dark}" stroke="${ribbon.dark}" stroke-width="0.6"/>
        <path d="M283 470 C298 504 308 540 322 570 L312 565 L306 575 C292 544 285 508 279 474 Z"
          fill="${ribbon.main}" stroke="${ribbon.dark}" stroke-width="0.6"/>

        <!-- Horizontal satin band cinching the paper -->
        <path d="M234 456 Q280 472 326 456 L323 474 Q280 490 237 474 Z"
          fill="url(#${p}ribbon-grad)" stroke="${ribbon.dark}" stroke-width="0.8"/>

        <!-- Left sculptural bow loop -->
        <path d="M276 468 C244 446 216 458 222 480 C228 498 258 488 276 474 Z"
          fill="url(#${p}ribbon-grad)" stroke="${ribbon.dark}" stroke-width="0.8"/>
        <path d="M268 470 C248 462 232 468 236 476 C242 482 258 478 268 472 Z"
          fill="${ribbon.dark}" opacity="0.42"/>

        <!-- Right sculptural bow loop -->
        <path d="M284 468 C316 446 344 458 338 480 C332 498 302 488 284 474 Z"
          fill="url(#${p}ribbon-grad)" stroke="${ribbon.dark}" stroke-width="0.8"/>
        <path d="M292 470 C312 462 328 468 324 476 C318 482 302 478 292 472 Z"
          fill="${ribbon.dark}" opacity="0.42"/>

        <!-- Soft silk center knot -->
        <rect x="272" y="459" width="16" height="19" rx="6" fill="${ribbon.main}" stroke="${ribbon.dark}" stroke-width="0.8"/>
        <path d="M275 462 Q280 465 285 462" fill="none" stroke="${ribbon.light}" stroke-width="1.4" opacity="0.65" stroke-linecap="round"/>
      </g>
    `;
  }

  // Optional Wax Seal pressed onto the paper fold above the ribbon
  function renderWaxSeal(sealId, idPrefix) {
    const p = idPrefix || "";
    if (!sealId || sealId === "none") return "";
    let motif = "";
    if (sealId === "sprig") {
      motif = `
        <path d="M0 8 L0 -6" stroke="#E29E95" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M0 3 C-5 1 -6 -2 -4 -4 C-2 -3 -1 0 0 3 Z" fill="#E29E95"/>
        <path d="M0 1 C5 -1 6 -4 4 -6 C2 -5 1 -2 0 1 Z" fill="#E29E95"/>
        <circle cx="0" cy="-7" r="2" fill="#EBB0A8"/>
      `;
    } else if (sealId === "heart") {
      motif = `<path d="M0 6 C-8 0 -8 -7 -3 -7 C-1 -7 0 -5 0 -4 C0 -5 1 -7 3 -7 C8 -7 8 0 0 6 Z" fill="#E29E95" opacity="0.9"/>`;
    } else if (sealId === "star") {
      motif = `<path d="M0 -8 L1.8 -1.8 L8 0 L1.8 1.8 L0 8 L-1.8 1.8 L-8 0 L-1.8 -1.8 Z" fill="#E6A59C" opacity="0.92"/>`;
    }

    return `
      <g transform="translate(279, 421)" filter="url(#${p}bloom-depth)">
        <path d="M0 -18 C7 -18 14 -15 17 -8 C19 -2 19 6 15 12 C11 17 4 19 -3 18 C-10 18 -16 14 -18 7 C-20 0 -18 -8 -13 -13 C-9 -17 -5 -18 0 -18 Z"
          fill="url(#${p}wax-grad)"/>
        <circle cx="0" cy="0" r="13" fill="none" stroke="#681D16" stroke-width="1" opacity="0.6"/>
        <circle cx="0" cy="0" r="11.5" fill="none" stroke="#E08074" stroke-width="0.6" opacity="0.45"/>
        ${motif}
      </g>
    `;
  }

  // Pinned Handwritten Gift Tag tucked on twine beside the ribbon
  function renderGiftTag(noteText, tagStyle, idPrefix) {
    const p = idPrefix || "";
    const trimmed = (noteText || "").trim();
    if (!trimmed) return "";

    const palette = {
      ivory: { bg: "#FAF5E9", stroke: "#C9BDA6", ink: "#2B2924" },
      kraft: { bg: "#D5B893", stroke: "#A88860", ink: "#2D241B" },
      blush: { bg: "#F4E3E0", stroke: "#CFAEA9", ink: "#3A2725" }
    }[tagStyle] || { bg: "#FAF5E9", stroke: "#C9BDA6", ink: "#2B2924" };

    // Wrap text cleanly into up to 3 short lines for the tag
    const words = trimmed.split(/\s+/);
    const lines = [];
    let current = "";
    for (const w of words) {
      if ((current + " " + w).trim().length <= 16) {
        current = (current + " " + w).trim();
      } else {
        if (current) lines.push(current);
        current = w;
        if (lines.length === 2) break;
      }
    }
    if (current && lines.length < 3) lines.push(current);
    if (words.join(" ").length > lines.join(" ").length) {
      lines[lines.length - 1] = lines[lines.length - 1].slice(0, 14) + "\u2026";
    }

    const escapeXml = (s) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    const textEls = lines
      .map(
        (ln, i) =>
          `<text x="54" y="${30 + i * 16}" text-anchor="middle" font-family="Caveat, cursive" font-size="14.5" fill="${palette.ink}">${escapeXml(ln)}</text>`
      )
      .join("");

    return `
      <g class="bouquet-gift-tag" filter="url(#${p}bloom-depth)">
        <!-- Twine loop from ribbon knot to tag hole -->
        <path d="M294 468 C318 470 338 476 350 486" fill="none" stroke="#9B8260" stroke-width="1.35" stroke-linecap="round"/>
        <g transform="translate(342, 478) rotate(11)">
          <path d="M12 0 L96 0 L108 14 L108 74 L0 74 L0 14 Z"
            fill="${palette.bg}" stroke="${palette.stroke}" stroke-width="1"/>
          <circle cx="11" cy="12" r="3.2" fill="#EFE8D9" stroke="${palette.stroke}" stroke-width="0.9"/>
          ${textEls}
        </g>
      </g>
    `;
  }

  // Subtle handcrafted brass florist shears & loose petal resting on the workbench
  function renderStudioProps(isDarkBackdrop) {
    const stroke = isDarkBackdrop ? "#C9AE92" : "#9E8468";
    const blade = isDarkBackdrop ? "#D8CFC7" : "#7D7670";
    return `
      <g class="studio-desk-props" opacity="${isDarkBackdrop ? "0.42" : "0.52"}" pointer-events="none">
        <!-- Vintage brass florist shears tucked on lower-left tabletop -->
        <g transform="translate(68, 548) rotate(-26) scale(0.86)">
          <path d="M18 0 L76 -7 L72 -1 L22 5 Z" fill="${blade}" opacity="0.65"/>
          <path d="M18 4 L76 11 L72 5 L22 -1 Z" fill="${blade}" opacity="0.5"/>
          <circle cx="24" cy="2" r="2.2" fill="${stroke}"/>
          <ellipse cx="4" cy="-9" rx="13" ry="8.5" fill="none" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="4" cy="13" rx="13" ry="8.5" fill="none" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M16 -6 L24 1 M16 10 L24 3" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
        <!-- Single loose fallen pink lily petal resting on table -->
        <g transform="translate(466, 560) rotate(22)">
          <path d="M-14 0 C-7 -7 7 -8 15 0 C7 6 -7 6 -14 0 Z" fill="#F0B9C4" stroke="#C58291" stroke-width="0.6" opacity="0.85"/>
          <path d="M-10 0 Q0 -1 11 0" stroke="#C58291" stroke-width="0.5" opacity="0.45"/>
        </g>
      </g>
    `;
  }

  // Optional atmospheric backdrop lighting overlay (Golden Hour window rays / Candlelight glow / Drifting petals)
  function renderBackdropAtmosphere(backdropId) {
    if (backdropId === "golden") {
      return `
        <g class="backdrop-atmosphere" pointer-events="none" opacity="0.42">
          <polygon points="0,0 240,0 560,340 560,520 0,140" fill="#FFF7DF" opacity="0.34"/>
          <polygon points="150,0 310,0 560,210 560,310 0,30" fill="#FFE6B8" opacity="0.22"/>
          <line x1="0" y1="115" x2="560" y2="495" stroke="#D9A875" stroke-width="18" opacity="0.1"/>
        </g>
      `;
    }
    if (backdropId === "petals") {
      return `
        <g class="backdrop-atmosphere" pointer-events="none">
          <g class="floating-petal fp-1" transform="translate(92, 118) rotate(-24)">
            <path d="M-9 0 C-4 -5 5 -5 10 0 C5 4 -4 4 -9 0 Z" fill="#F2B9C6" opacity="0.62"/>
          </g>
          <g class="floating-petal fp-2" transform="translate(462, 156) rotate(32)">
            <path d="M-8 0 C-3 -4 4 -4 9 0 C4 4 -3 4 -8 0 Z" fill="#E692A7" opacity="0.46"/>
          </g>
          <g class="floating-petal fp-3" transform="translate(118, 378) rotate(18)">
            <path d="M-7 0 C-3 -3.5 4 -3.5 8 0 C4 3.5 -3 3.5 -7 0 Z" fill="#FADCE2" opacity="0.7"/>
          </g>
          <g class="floating-petal fp-4" transform="translate(454, 344) rotate(-38)">
            <path d="M-9 0 C-4 -4.5 5 -4.5 10 0 C5 4 -4 4 -9 0 Z" fill="#F2B9C6" opacity="0.52"/>
          </g>
        </g>
      `;
    }
    if (backdropId === "candlelight") {
      return `
        <g class="backdrop-atmosphere" pointer-events="none">
          <circle cx="110" cy="140" r="2.2" fill="#F5D3A6" opacity="0.5"/>
          <circle cx="445" cy="122" r="1.8" fill="#F7C9D2" opacity="0.45"/>
          <circle cx="482" cy="280" r="2.4" fill="#F5D3A6" opacity="0.38"/>
          <circle cx="86" cy="310" r="1.6" fill="#F7C9D2" opacity="0.42"/>
          <circle cx="148" cy="96" r="1.4" fill="#FFE6B8" opacity="0.55"/>
        </g>
      `;
    }
    return "";
  }

  // Ceramic or translucent ribbed glass vase (alternative to paper wrap!)
  function renderVaseBack(vase) {
    return `
      <g class="bouquet-vase-back">
        <!-- Back inner opening of vase lip -->
        <ellipse cx="280" cy="396" rx="52" ry="12" fill="${vase.dark}" opacity="0.58"/>
        <ellipse cx="280" cy="396" rx="46" ry="9" fill="${vase.kind === "glass" ? "#D4E5E9" : "#3E3436"}" opacity="${vase.kind === "glass" ? "0.45" : "0.28"}"/>
      </g>
    `;
  }

  function renderVaseFront(vase, stemCount, idPrefix) {
    const p = idPrefix || "";
    if (vase.kind === "glass") {
      // Translucent apothecary ribbed glass vase with visible water & submerged stems!
      const shown = Math.min(Math.max(stemCount || 0, 2), 8);
      let submerged = "";
      for (let i = 0; i < shown; i++) {
        const t = shown === 1 ? 0 : (i / (shown - 1)) - 0.5;
        const x1 = 280 + t * 44;
        const x2 = 280 - t * 52;
        submerged += `<path d="M${x1.toFixed(1)} 398 Q${(280 + t * 10).toFixed(1)} 478 ${x2.toFixed(1)} 548" stroke="#4D6849" stroke-width="3.4" opacity="0.62" fill="none" stroke-linecap="round"/>`;
      }
      return `
        <g class="bouquet-vase-front" filter="url(#${p}soft-shadow)">
          <!-- Submerged stems inside clear water -->
          ${submerged}
          <!-- Pale sparkling water fill inside lower vase -->
          <path d="M214 452 Q280 462 346 452 L348 526 C348 552 324 566 280 566 C236 566 212 552 212 526 Z"
            fill="#C9DFE3" opacity="0.34"/>
          <ellipse cx="280" cy="452" rx="66" ry="9" fill="#E8F4F6" opacity="0.52" stroke="#FFFFFF" stroke-width="0.8"/>

          <!-- Glass vase silhouette -->
          <path d="M228 396 C234 422 212 446 212 496 C212 544 234 568 280 568 C326 568 348 544 348 496 C348 446 326 422 332 396 Z"
            fill="#F4FAFB" fill-opacity="0.28" stroke="#A6BCC2" stroke-width="1.4"/>

          <!-- Subtle vertical glass ribs & specular window reflections -->
          <path d="M244 404 C236 452 234 510 244 558" fill="none" stroke="#FFFFFF" stroke-width="2.4" opacity="0.55" stroke-linecap="round"/>
          <path d="M262 406 C258 456 258 514 263 562" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.38"/>
          <path d="M298 406 C302 456 302 514 297 562" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.32"/>
          <path d="M318 404 C326 452 326 510 316 558" fill="none" stroke="#8FA8AF" stroke-width="1.4" opacity="0.35"/>
          <path d="M224 468 C222 496 226 524 236 544" fill="none" stroke="#FFFFFF" stroke-width="4.5" opacity="0.65" stroke-linecap="round"/>

          <!-- Glass rim highlight -->
          <path d="M228 396 Q280 410 332 396" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity="0.78"/>
          <path d="M228 396 Q280 409 332 396" fill="none" stroke="#9BB2B8" stroke-width="0.9"/>
        </g>
      `;
    }

    // Handmade Ceramic / Speckled Stoneware / Fluted Milk Glass Vase
    let surfaceDetail = "";
    if (vase.kind === "speckled") {
      const specks = [
        [242, 444], [268, 430], [308, 448], [230, 488], [258, 476],
        [292, 484], [326, 476], [244, 524], [278, 514], [312, 530],
        [264, 546], [298, 550], [234, 510], [324, 508]
      ];
      surfaceDetail = specks
        .map(([sx, sy]) => `<circle cx="${sx}" cy="${sy}" r="1.35" fill="#7D6F5D" opacity="0.45"/>`)
        .join("");
    } else if (vase.kind === "fluted") {
      surfaceDetail = `
        <path d="M244 406 C234 456 232 514 242 560" fill="none" stroke="${vase.dark}" stroke-width="1.3" opacity="0.35"/>
        <path d="M262 408 C256 458 256 516 262 564" fill="none" stroke="${vase.light}" stroke-width="1.6" opacity="0.48"/>
        <path d="M280 409 L280 566" fill="none" stroke="${vase.dark}" stroke-width="1.1" opacity="0.28"/>
        <path d="M298 408 C304 458 304 516 298 564" fill="none" stroke="${vase.light}" stroke-width="1.6" opacity="0.42"/>
        <path d="M316 406 C326 456 328 514 318 560" fill="none" stroke="${vase.dark}" stroke-width="1.3" opacity="0.38"/>
      `;
    }

    return `
      <g class="bouquet-vase-front" filter="url(#${p}soft-shadow)">
        <defs>
          <linearGradient id="${p}vase-grad" x1="0%" y1="0%" x2="100%" y2="12%">
            <stop offset="0%" stop-color="${vase.light}"/>
            <stop offset="48%" stop-color="${vase.body}"/>
            <stop offset="100%" stop-color="${vase.dark}"/>
          </linearGradient>
        </defs>
        <!-- Sculptural rounded ceramic silhouette -->
        <path d="M230 396 C236 420 208 446 208 496 C208 546 234 568 280 568 C326 568 352 546 352 496 C352 446 324 420 330 396 Z"
          fill="url(#${p}vase-grad)" stroke="${vase.dark}" stroke-width="1.1" stroke-opacity="0.58"/>
        <!-- Soft matte stoneware highlight along left shoulder -->
        <path d="M226 454 C218 486 220 518 234 544" fill="none" stroke="${vase.light}" stroke-width="7" opacity="0.46" stroke-linecap="round"/>
        ${surfaceDetail}
        <!-- Hand-thrown ceramic lip collar -->
        <path d="M226 394 Q280 409 334 394 L331 404 Q280 418 229 404 Z"
          fill="${vase.rim}" stroke="${vase.dark}" stroke-width="0.9" stroke-opacity="0.55"/>
        <!-- Base shadow ring -->
        <path d="M242 563 Q280 571 318 563" fill="none" stroke="${vase.dark}" stroke-width="1.6" opacity="0.42"/>
      </g>
    `;
  }

  return {
    buildSharedDefs,
    renderFlowerHead,
    renderThumbnailSVG,
    renderStudioProps,
    renderBackdropAtmosphere,
    renderWrapBack,
    renderVaseBack,
    renderStemBottoms,
    renderWrapFront,
    renderVaseFront,
    renderRibbon,
    renderWaxSeal,
    renderGiftTag
  };
})();
