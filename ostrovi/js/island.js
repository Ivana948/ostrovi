/* island.js — генерира SVG островче според состојбата (mood, sleep, social) */

function renderIsland(targetEl, state) {
  const { mood, sleep, social, hasData, days } = state;
  const daysLogged = days || 0;

  // "лоша недела" во тек - прогресивна ескалација (1=благи облаци ... 7=целосна бура)
  const isBadTrend = hasData && mood < 0.55;
  const badStage = isBadTrend ? Math.max(1, Math.min(7, daysLogged)) : 0;
  const badFactor = isBadTrend ? (badStage - 1) / 6 : 0; // 0..1

  // "добра недела" во тек - прогресивно се откриваат елементи со секој нареден ден
  const isGoodTrend = hasData && !isBadTrend;

  // прогресивно отклучување (само кога неделата е добра): 1=дрвца, 2=сонце, 3=птици, 4=рипки, 5=брод, 6=цвеќиња, 7=блесок
  const showSun      = isGoodTrend && daysLogged >= 2;
  const showHalo     = isGoodTrend && daysLogged >= 7;
  const showBirds    = isGoodTrend && daysLogged >= 3;
  const showFish     = isGoodTrend && daysLogged >= 4;
  const showBoat     = isGoodTrend && daysLogged >= 5;
  const showFlowers  = isGoodTrend && daysLogged >= 6;

  let skyTop, skyBottom;
  if (isBadTrend) {
    skyTop = lerpColor('#15454C', '#0A2024', badFactor);
    skyBottom = lerpColor('#1F5965', '#142E3A', badFactor);
  } else if (showHalo) {
    skyTop = '#3E8C82'; skyBottom = '#5BAFA0';
  } else {
    skyTop = lerpColor('#0F3D3E', '#2C6B6F', mood);
    skyBottom = lerpColor('#173F5C', '#3D8A8C', mood);
  }

  // дрвца: бројот и висината растат со подобар сон (1-4 дрвца)
  const treeCount = hasData ? Math.max(1, Math.round(1 + sleep * 3)) : 2;
  const trees = buildTrees(treeCount, sleep, showFlowers);

  // мост: се појавува и расте со повисока социјална поврзаност
  const bridgeOpacity = hasData ? 0.25 + social * 0.75 : 0.4;

  targetEl.innerHTML = `
  <svg viewBox="0 0 400 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Илустрација на островче кое ја одразува неделната состојба">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="100%" stop-color="${skyBottom}"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1E5B5E"/>
        <stop offset="100%" stop-color="#0F3D3E"/>
      </linearGradient>
    </defs>

    <rect width="400" height="340" fill="url(#sky)"/>

    ${showSun ? `
      <circle cx="320" cy="58" r="${showHalo ? 32 : 26}" fill="${showHalo ? '#FFD27A' : '#F4A261'}" opacity="0.92"/>
      ${showHalo ? `<circle cx="320" cy="58" r="44" fill="#FFD27A" opacity="0.18"/>` : ''}
    ` : ''}

    ${showBirds ? buildBirds() : ''}

    ${isBadTrend ? buildBadClouds(badStage) : ''}
    ${isBadTrend ? buildStagedRain(badStage) : ''}

    <rect y="230" width="400" height="110" fill="url(#sea)"/>
    <path d="M0 235 Q100 225 200 235 T400 235 V340 H0 Z" fill="#173F5C" opacity="0.5"/>

    <!-- остров -->
    <ellipse cx="200" cy="255" rx="120" ry="26" fill="#E8C39E"/>
    <ellipse cx="200" cy="248" rx="100" ry="20" fill="#EFD3AC"/>

    ${bridgeOpacity > 0.3 ? `
    <g opacity="${bridgeOpacity.toFixed(2)}">
      <path d="M310 250 L370 270" stroke="#8B5E3C" stroke-width="6" stroke-linecap="round"/>
      <path d="M320 244 L322 256 M335 240 L337 252 M350 237 L352 249 M365 233 L367 245"
            stroke="#8B5E3C" stroke-width="4" stroke-linecap="round"/>
    </g>` : ''}

    ${trees}

    ${showBoat ? buildBoat() : ''}
    ${showFish ? buildFish() : ''}
  </svg>`;
}

function buildBoat() {
  return `
    <g class="boat">
      <path d="M-16,0 Q0,8 16,0 L12,5 L-12,5 Z" fill="#8B5E3C"/>
      <line x1="0" y1="0" x2="0" y2="-20" stroke="#8B5E3C" stroke-width="2"/>
      <path d="M0,-19 L0,-2 L14,-7 Z" fill="#F6F3EC"/>
    </g>`;
}

function buildFish() {
  const fish = [
    { x: 55,  y: 250, s: 1,    cls: 'fish--a' },
    { x: 345, y: 260, s: 0.85, cls: 'fish--b' },
    { x: 30,  y: 280, s: 0.7,  cls: 'fish--c' }
  ];
  /* Надворешен <g> само за позиција — CSS-анимацијата (скок) оди на внатрешен <g>. */
  return fish.map(f => `
    <g transform="translate(${f.x},${f.y}) scale(${f.s})">
      <g class="fish ${f.cls}">
        <path d="M0,0 Q9,-7 18,0 Q9,7 0,0 Z" fill="#FFD27A"/>
        <path d="M0,0 L-7,-5 L-7,5 Z" fill="#F4A261"/>
        <circle cx="13" cy="-1.5" r="1.2" fill="#173F5C"/>
      </g>
    </g>
  `).join('');
}

function buildBirds() {
  const birds = [
    { x: 130, y: 70, s: 1, cls: 'bird--a' },
    { x: 160, y: 50, s: 0.8, cls: 'bird--b' },
    { x: 100, y: 90, s: 0.7, cls: 'bird--c' }
  ];
  /* Надворешен <g> само за позиција — CSS-анимацијата оди на внатрешен елемент
     за да не дојде до судир со SVG transform атрибутот (иста логика како кај дрвцата). */
  return birds.map(b => `
    <g transform="translate(${b.x},${b.y}) scale(${b.s})">
      <path class="bird ${b.cls}"
        d="M-10,0 Q-5,-7 0,0 Q5,-7 10,0" fill="none" stroke="#173F5C" stroke-width="2.4" stroke-linecap="round"/>
    </g>
  `).join('');
}

function buildBadClouds(stage) {
  const factor = (stage - 1) / 6; // 0..1
  const color = lerpColor('#F6F3EC', '#3B4750', factor);
  const opacity = (0.4 + factor * 0.4).toFixed(2);
  const count = Math.min(4, Math.ceil(stage / 2)); // 1,1,2,2,3,3,4
  const positions = [
    { cx: 90,  cy: 55, rx: 34, ry: 14 },
    { cx: 280, cy: 75, rx: 30, ry: 12 },
    { cx: 130, cy: 38, rx: 26, ry: 11 },
    { cx: 235, cy: 48, rx: 38, ry: 15 }
  ];
  return positions.slice(0, count).map(p =>
    `<ellipse cx="${p.cx}" cy="${p.cy}" rx="${p.rx}" ry="${p.ry}" fill="${color}" opacity="${opacity}"/>`
  ).join('');
}

function buildStagedRain(stage) {
  if (stage < 5) return ''; // дожд почнува дури од ден 5
  const allPositions = [70, 95, 120, 150, 180, 250, 280, 305, 330];
  const n = Math.min(allPositions.length, (stage - 4) * 3); // ден5:3, ден6:6, ден7:9
  const positions = allPositions.slice(0, n);
  return `<g>${positions.map((x, i) =>
    `<line class="raindrop" style="animation-delay:${(i * 0.15).toFixed(2)}s"
      x1="${x}" y1="60" x2="${x - 6}" y2="100" stroke="#9FD2DC" stroke-width="2" stroke-linecap="round" opacity="0.55"/>`
  ).join('')}</g>`;
}

function buildTrees(count, sleep, withFlowers) {
  const positions = [165, 200, 230, 180, 215];
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = positions[i] ?? (160 + i * 20);
    const h = 36 + sleep * 26;
    const swayDelay = (i * 0.7).toFixed(2);
    const swayDuration = (4.2 + i * 0.6).toFixed(2);
    const flowerColors = ['#FFD27A', '#F4A261', '#F6F3EC'];
    const flowers = withFlowers ? `
        <circle cx="-${h*0.2}" cy="-${h*0.08}" r="2.6" fill="${flowerColors[i % 3]}"/>
        <circle cx="${h*0.22}" cy="${h*0.02}" r="2.6" fill="${flowerColors[(i+1) % 3]}"/>
        <circle cx="${h*0.02}" cy="-${h*0.26}" r="2.6" fill="${flowerColors[(i+2) % 3]}"/>
        <circle cx="-${h*0.1}" cy="${h*0.2}" r="2.4" fill="${flowerColors[(i+1) % 3]}"/>` : '';
    /* Надворешен <g> само за позиција (translate) — не смее да носи CSS animation/transform,
       за да не дојде до судир со CSS-от и SVG атрибутот transform. Нишањето (rotate) е на внатрешен <g>. */
    out += `
    <g transform="translate(${x},${248 - h})">
      <g class="tree tree--sway" style="animation-delay:${swayDelay}s; animation-duration:${swayDuration}s;">
        <rect x="-3" y="${h * 0.55}" width="6" height="${h * 0.45}" fill="#8B5E3C"/>
        <circle cx="0" cy="0" r="${h * 0.42}" fill="#8FD9C4"/>
        <circle cx="-${h*0.18}" cy="${h*0.12}" r="${h * 0.3}" fill="#7BC9B0"/>
        <circle cx="${h*0.18}" cy="${h*0.12}" r="${h * 0.3}" fill="#7BC9B0"/>
        ${flowers}
      </g>
    </g>`;
  }
  return out;
}

function lerpColor(hex1, hex2, t) {
  const c1 = hexToRgb(hex1), c2 = hexToRgb(hex2);
  const r = Math.round(c1.r + (c2.r - c1.r) * t);
  const g = Math.round(c1.g + (c2.g - c1.g) * t);
  const b = Math.round(c1.b + (c2.b - c1.b) * t);
  return `rgb(${r},${g},${b})`;
}

function hexToRgb(hex) {
  const v = hex.replace('#', '');
  return {
    r: parseInt(v.substring(0, 2), 16),
    g: parseInt(v.substring(2, 4), 16),
    b: parseInt(v.substring(4, 6), 16)
  };
}
