import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'profile', 'config.json');
const DATA_PATH = path.join(ROOT, 'profile', 'data', 'github.json');
const CARDS_DIR = path.join(ROOT, 'profile', 'cards');
const FONT_REG_PATH = path.join(ROOT, 'node_modules', '@fontsource', 'jetbrains-mono', 'files', 'jetbrains-mono-latin-400-normal.woff2');
const FONT_BOLD_PATH = path.join(ROOT, 'node_modules', '@fontsource', 'jetbrains-mono', 'files', 'jetbrains-mono-latin-700-normal.woff2');

const THEMES = {
  light: {
    bg: '#FBF3EC',
    border: '#EAD3CC',
    text: '#1E0B0C',
    muted: '#7A5E5A',
    tileBg: '#F4E7E0',
    squares: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
    faceShades: ['#F1E2DD', '#FCE6E2', '#F7C6BF', '#F08A80', '#D92B30', '#9A0B10', '#4A0608'],
  },
  dark: {
    bg: '#140A0B',
    border: '#2E1A1C',
    text: '#FBF3EC',
    muted: '#A98F8B',
    tileBg: '#1D0E10',
    squares: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
    faceShades: ['#24100F', '#3B0D11', '#6E141B', '#A81D24', '#E13B40', '#FF8E91', '#FFE0DE'],
  },
};

const PIXEL_FONT_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

const FALLBACK_ICONS = {
  amazonaws: '<path d="M4 15c4.5 3.5 11.5 3.5 16 0m-2-2 2.5 1.8-.8 2.7M7 11V7l5-3 5 3v4l-5 3-5-3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  nmap: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  csharp: '<path d="M9.5 8.5a4 4 0 1 0 0 7m4-7v7m3-7v7m-4.5-5h5.5m-5.5 3h5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11v6M8 7.5v.5M12 17v-6m0 2c0-1.5 1-2.5 2.5-2.5S17 12 17 13.5V17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
};

const iconMap = new Map();
for (const item of Object.values(simpleIcons)) {
  if (item && item.slug && item.path) {
    iconMap.set(item.slug, item.path);
  }
}

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shortHash(text) {
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, 7);
}

function getIconMarkup(slug, size, color) {
  const siPath = iconMap.get(slug);
  if (siPath) {
    const scale = size / 24;
    return `<g transform="scale(${scale.toFixed(4)})"><path d="${siPath}" fill="${color}"/></g>`;
  }
  const fb = FALLBACK_ICONS[slug] || '<rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/>';
  const scale = size / 24;
  return `<g transform="scale(${scale.toFixed(4)})" color="${color}">${fb}</g>`;
}

function buildSampleData() {
  const weeks = [];
  const rand = seededRand(1337);
  const start = new Date('2025-12-21T00:00:00Z');
  let total = 0;
  for (let w = 0; w < 52; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start.getTime() + (w * 7 + d) * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      let count = 0;
      if (w >= 28 && w <= 31) {
        count = 4 + Math.floor(rand() * 7);
      } else if (rand() > 0.38) {
        count = 1 + Math.floor(rand() * 6);
      }
      total += count;
      days.push({ contributionCount: count, date: iso });
    }
    weeks.push({ contributionDays: days });
  }
  return {
    sample: true,
    stats: { commits: 428, prs: 27, issues: 19, stars: 64, repos: 14 },
    calendar: { totalContributions: total, weeks },
    languages: [
      { name: 'Python', color: '#3572A5', size: 42 },
      { name: 'C++', color: '#f34b7d', size: 22 },
      { name: 'Rust', color: '#dea584', size: 15 },
      { name: 'Go', color: '#00ADD8', size: 11 },
      { name: 'Shell', color: '#89e051', size: 10 },
    ],
  };
}

async function loadData() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return buildSampleData();
  }
}

async function loadAvatarGrid(config) {
  const GRID = 48;
  const avatarPath = path.join(ROOT, config.avatar);
  const meta = await sharp(avatarPath).metadata();
  const cropCfg = config.avatarCrop || { x: 0.30, y: 0.24, size: 0.38 };
  const side = Math.round(meta.width * cropCfg.size);
  const left = Math.max(0, Math.min(meta.width - side, Math.round(meta.width * cropCfg.x)));
  const top = Math.max(0, Math.min(meta.height - side, Math.round(meta.height * cropCfg.y)));

  const { data } = await sharp(avatarPath)
    .extract({ left, top, width: side, height: side })
    .resize(GRID, GRID, { fit: 'cover' })
    .sharpen({ sigma: 1.0 })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Flood-fill background wall from top, left, and right edges
  const isBg = new Uint8Array(GRID * GRID);
  const queue = [];
  const tryPush = (idx) => {
    if (!isBg[idx] && data[idx] >= 182) {
      isBg[idx] = 1;
      queue.push(idx);
    }
  };
  for (let x = 0; x < GRID; x++) tryPush(x);
  for (let y = 0; y < GRID; y++) {
    tryPush(y * GRID);
    tryPush(y * GRID + (GRID - 1));
  }
  while (queue.length) {
    const cur = queue.pop();
    const cx = cur % GRID;
    const cy = Math.floor(cur / GRID);
    if (cx > 0) tryPush(cur - 1);
    if (cx < GRID - 1) tryPush(cur + 1);
    if (cy > 0) tryPush(cur - GRID);
    if (cy < GRID - 1) tryPush(cur + GRID);
  }

  // Compute percentile range on foreground pixels for crisp facial contrast
  const fgVals = [];
  for (let i = 0; i < GRID * GRID; i++) {
    if (!isBg[i]) fgVals.push(data[i]);
  }
  fgVals.sort((a, b) => a - b);
  const minLum = fgVals[Math.floor(fgVals.length * 0.04)] ?? 20;
  const maxLum = fgVals[Math.floor(fgVals.length * 0.96)] ?? 200;
  const span = Math.max(30, maxLum - minLum);

  const grid = [];
  for (let y = 0; y < GRID; y++) {
    const row = [];
    for (let x = 0; x < GRID; x++) {
      const idx = y * GRID + x;
      if (isBg[idx]) {
        row.push(0);
      } else {
        // 0 = darkest (hair/eyes/beard), 1 = brightest (skin)
        const bright = Math.max(0, Math.min(1, (data[idx] - minLum) / span));
        const level = 1 + Math.min(5, Math.floor(bright * 6));
        row.push(level);
      }
    }
    grid.push(row);
  }
  return grid;
}

function computeStreaks(weeks) {
  const days = weeks.flatMap((w) => w.contributionDays || []);
  let longest = 0;
  let longestStart = '';
  let longestEnd = '';
  let cur = 0;
  let curStart = '';

  const streakDates = new Set();
  let bestRange = [0, -1];

  days.forEach((d, idx) => {
    if (d.contributionCount > 0) {
      if (cur === 0) curStart = d.date;
      cur++;
      if (cur > longest) {
        longest = cur;
        longestStart = curStart;
        longestEnd = d.date;
        bestRange = [idx - cur + 1, idx];
      }
    } else {
      cur = 0;
    }
  });

  if (bestRange[1] >= bestRange[0]) {
    for (let i = bestRange[0]; i <= bestRange[1]; i++) {
      streakDates.add(days[i].date);
    }
  }

  let current = 0;
  let currentStart = '';
  let currentEnd = '';
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      current++;
      currentStart = days[i].date;
      if (!currentEnd) currentEnd = days[i].date;
    } else if (i < days.length - 1) {
      break;
    }
  }

  return {
    longest,
    longestRange: longest ? `${longestStart} .. ${longestEnd}` : '—',
    current,
    currentRange: current ? `${currentStart} .. ${currentEnd}` : '—',
    streakDates,
  };
}

let fontRegBuf;
let fontBoldBuf;

async function wrapSvg({ width, height, textForSubset, extraCss, body }) {
  const chars = [...new Set(`${textForSubset} 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.-_/:@#(),+%$->`)].join('');
  const [subReg, subBold] = await Promise.all([
    subsetFont(fontRegBuf, chars, { targetFormat: 'woff2' }),
    subsetFont(fontBoldBuf, chars, { targetFormat: 'woff2' }),
  ]);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <defs>
    <style>
      @font-face {
        font-family: 'JetBrains Mono';
        font-style: normal;
        font-weight: 400;
        src: url(data:font/woff2;base64,${subReg.toString('base64')}) format('woff2');
      }
      @font-face {
        font-family: 'JetBrains Mono';
        font-style: normal;
        font-weight: 700;
        src: url(data:font/woff2;base64,${subBold.toString('base64')}) format('woff2');
      }
      svg {
        font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      @keyframes popIn {
        0%, 2% { opacity: 0; transform: scale(0.35); }
        10%, 86% { opacity: 1; transform: scale(1); }
        93%, 100% { opacity: 0; transform: scale(0.35); }
      }
      @keyframes fadeSlide {
        0%, 3% { opacity: 0; transform: translateY(6px); }
        12%, 86% { opacity: 1; transform: translateY(0); }
        93%, 100% { opacity: 0; transform: translateY(4px); }
      }
      .sq {
        transform-box: fill-box;
        transform-origin: center;
        animation: popIn 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      .fs {
        animation: fadeSlide 12s ease-out infinite both;
      }
      ${extraCss || ''}
      @media (prefers-reduced-motion: reduce) {
        *, .sq, .fs {
          animation: none !important;
          opacity: 1 !important;
          transform: none !important;
          stroke-dashoffset: 0 !important;
        }
      }
    </style>
  </defs>
  ${body}
</svg>
`;
}

function cardFrame(width, height, t) {
  return `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="14" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>`;
}

async function renderHeader(config, avatarGrid, themeName) {
  const t = THEMES[themeName];
  const W = 1280;
  const H = 420;
  const parts = [cardFrame(W, H, t)];

  // Left: 48x48 portrait grid (1 = darkest, 6 = brightest)
  const ax = 44;
  const ay = 42;
  const cell = 7;
  const n = avatarGrid.length;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const rawLvl = avatarGrid[y][x];
      const shadeIdx = rawLvl === 0 ? 0 : themeName === 'light' ? 7 - rawLvl : rawLvl;
      const fill = t.faceShades[shadeIdx];
      const delay = ((x + y) * 0.018).toFixed(2);
      parts.push(
        `<rect class="sq" style="animation-delay:${delay}s" x="${ax + x * cell}" y="${ay + y * cell}" width="5.8" height="5.8" rx="1.4" fill="${fill}"/>`
      );
    }
  }

  // Right: 5x7 pixel font name on contribution grid
  const nameStr = (config.name || 'JEET').toUpperCase().slice(0, 8);
  const colsPerChar = 5;
  const gapCols = 1;
  const totalNameCols = nameStr.length * (colsPerChar + gapCols) - gapCols;
  const gridCols = Math.max(36, totalNameCols + 4);
  const gridRows = 9;
  const gx = 420;
  const gy = 68;
  const gCell = 18;
  const startCol = Math.floor((gridCols - totalNameCols) / 2);
  const rand = seededRand(42);

  const nameMask = Array.from({ length: gridRows }, () => Array(gridCols).fill(false));
  for (let ci = 0; ci < nameStr.length; ci++) {
    const glyph = PIXEL_FONT_5X7[nameStr[ci]] || PIXEL_FONT_5X7[' '];
    const baseC = startCol + ci * (colsPerChar + gapCols);
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (glyph[r][c] === '1') {
          nameMask[r + 1][baseC + c] = true;
        }
      }
    }
  }

  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const isName = nameMask[r][c];
      const x = gx + c * gCell;
      const y = gy + r * gCell;
      if (isName) {
        const delay = (0.6 + c * 0.04).toFixed(2);
        parts.push(
          `<rect class="sq" style="animation-delay:${delay}s" x="${x}" y="${y}" width="15" height="15" rx="3" fill="${t.squares[4]}"/>`
        );
      } else {
        const lvl = rand() > 0.72 ? 1 : 0;
        const delay = (c * 0.015).toFixed(2);
        parts.push(
          `<rect class="sq" style="animation-delay:${delay}s" x="${x}" y="${y}" width="15" height="15" rx="3" fill="${t.squares[lvl]}" opacity="0.65"/>`
        );
      }
    }
  }

  // Role & location
  const displayName = config.displayName || config.name;
  const tagline = config.tagline || 'Building security tools, automation & resilient systems.';
  parts.push(
    `<text class="fs" style="animation-delay:0.8s" x="${gx}" y="275" font-size="22" font-weight="700" fill="${t.text}">${esc(config.role)}</text>`
  );
  parts.push(
    `<text class="fs" style="animation-delay:0.95s" x="${gx}" y="312" font-size="16" font-weight="400" fill="${t.muted}">${esc(displayName)}  //  ${esc(config.location)}</text>`
  );
  parts.push(
    `<rect class="fs" style="animation-delay:1.1s" x="${gx}" y="336" width="12" height="12" rx="2.5" fill="${t.squares[3]}"/>`
  );
  parts.push(
    `<text class="fs" style="animation-delay:1.1s" x="${gx + 22}" y="347" font-size="13" fill="${t.muted}">${esc(tagline)}</text>`
  );

  return wrapSvg({
    width: W,
    height: H,
    textForSubset: `${config.role}${displayName}${config.location}${tagline}`,
    body: parts.join('\n  '),
  });
}

async function renderAbout(config, themeName) {
  const t = THEMES[themeName];
  const W = 1280;
  const H = 260;
  const parts = [
    cardFrame(W, H, t),
    `<text x="36" y="42" font-size="14" font-weight="700" fill="${t.muted}">$ git log --graph --oneline --decorate</text>`,
  ];

  const entries = config.about || [];
  const lineStartY = 82;
  const rowGap = 44;
  const branchX = 52;
  const branchH = (entries.length - 1) * rowGap;

  parts.push(
    `<line class="branch-line" x1="${branchX}" y1="${lineStartY}" x2="${branchX}" y2="${lineStartY + branchH}" stroke="${t.squares[3]}" stroke-width="3" stroke-dasharray="${branchH}" stroke-dashoffset="0"/>`
  );

  let textPool = '$ git log --graph --oneline --decorate (HEAD -> main)';
  entries.forEach((entry, i) => {
    const y = lineStartY + i * rowGap;
    const hash = shortHash(`${entry.message}:${entry.date}`);
    const delay = (0.2 + i * 0.28).toFixed(2);
    const headTag = entry.head ? ` <tspan fill="${t.squares[4]}" font-weight="700">(HEAD -&gt; main)</tspan>` : '';
    textPool += hash + entry.message + entry.date;

    parts.push(
      `<rect class="sq" style="animation-delay:${delay}s" x="${branchX - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="${entry.head ? t.squares[4] : t.squares[2]}"/>`
    );
    parts.push(
      `<text class="fs" style="animation-delay:${delay}s" x="82" y="${y + 5}" font-size="15">` +
        `<tspan fill="${t.squares[3]}" font-weight="700">${hash}</tspan>` +
        `${headTag}` +
        `<tspan fill="${t.text}">  ${esc(entry.message)}</tspan>` +
        `<tspan fill="${t.muted}">  (${esc(entry.date)})</tspan>` +
      `</text>`
    );
  });

  const extraCss = `
    @keyframes drawBranch {
      0%, 2% { stroke-dashoffset: ${branchH}; }
      18%, 86% { stroke-dashoffset: 0; }
      93%, 100% { stroke-dashoffset: ${branchH}; }
    }
    .branch-line {
      animation: drawBranch 12s ease-out infinite;
    }
  `;

  return wrapSvg({ width: W, height: H, textForSubset: textPool, extraCss, body: parts.join('\n  ') });
}

async function renderStack(config, themeName) {
  const t = THEMES[themeName];
  const W = 1280;
  const H = 310;
  const parts = [
    cardFrame(W, H, t),
    `<text x="36" y="42" font-size="14" font-weight="700" fill="${t.muted}">STACK // ARSENAL &amp; TOOLS</text>`,
  ];

  const items = (config.stack || []).slice(0, 16);
  const cols = 8;
  const tileW = 138;
  const tileH = 104;
  const gapX = 14;
  const gapY = 16;
  const startX = 36;
  const startY = 66;
  let textPool = 'STACK // ARSENAL & TOOLS';

  items.forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (tileW + gapX);
    const y = startY + row * (tileH + gapY);
    const delay = (0.08 + i * 0.08).toFixed(2);
    textPool += item.name;

    parts.push(
      `<g class="sq" style="animation-delay:${delay}s">` +
        `<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="10" fill="${t.tileBg}" stroke="${t.border}" stroke-width="1.5"/>` +
        `<g transform="translate(${x + tileW / 2 - 16}, ${y + 20})">${getIconMarkup(item.slug, 32, t.squares[4])}</g>` +
        `<text x="${x + tileW / 2}" y="${y + 82}" text-anchor="middle" font-size="13" font-weight="700" fill="${t.text}">${esc(item.name)}</text>` +
      `</g>`
    );
  });

  return wrapSvg({ width: W, height: H, textForSubset: textPool, body: parts.join('\n  ') });
}

async function renderStats(data, themeName) {
  const t = THEMES[themeName];
  const W = 630;
  const H = 320;
  const parts = [
    cardFrame(W, H, t),
    `<text x="32" y="40" font-size="14" font-weight="700" fill="${t.muted}">GITHUB STATS</text>`,
  ];
  if (data.sample) {
    parts.push(`<text x="${W - 32}" y="40" text-anchor="end" font-size="11" fill="${t.muted}">Sample data</text>`);
  }

  const metrics = [
    { label: 'Commits', value: data.stats.commits },
    { label: 'PRs', value: data.stats.prs },
    { label: 'Issues', value: data.stats.issues },
    { label: 'Stars', value: data.stats.stars },
    { label: 'Repos', value: data.stats.repos },
  ];

  const maxBlocks = 8;
  const colW = 104;
  const startX = 48;
  const baseY = 266;
  const blockH = 18;
  const blockGap = 4;
  let textPool = 'GITHUB STATS Sample data';

  metrics.forEach((m, mi) => {
    textPool += m.label + String(m.value);
    const cx = startX + mi * colW + 24;
    const count = Math.max(1, Math.min(maxBlocks, Math.round((Math.log10(m.value + 1) / 3.2) * maxBlocks)));

    for (let b = 0; b < count; b++) {
      const y = baseY - (b + 1) * (blockH + blockGap);
      const shadeIdx = Math.min(4, 1 + Math.floor((b / maxBlocks) * 4));
      const delay = (0.15 + mi * 0.14 + b * 0.08).toFixed(2);
      parts.push(
        `<rect class="sq" style="animation-delay:${delay}s" x="${cx - 24}" y="${y}" width="48" height="${blockH}" rx="4" fill="${t.squares[shadeIdx]}"/>`
      );
    }

    const topY = baseY - count * (blockH + blockGap) - 10;
    const numDelay = (0.2 + mi * 0.14 + count * 0.08).toFixed(2);
    parts.push(
      `<text class="fs" style="animation-delay:${numDelay}s" x="${cx}" y="${topY}" text-anchor="middle" font-size="16" font-weight="700" fill="${t.text}">${m.value}</text>`
    );
    parts.push(
      `<text x="${cx}" y="292" text-anchor="middle" font-size="13" fill="${t.muted}">${m.label}</text>`
    );
  });

  return wrapSvg({ width: W, height: H, textForSubset: textPool, body: parts.join('\n  ') });
}

async function renderLanguages(data, themeName) {
  const t = THEMES[themeName];
  const W = 630;
  const H = 320;
  const parts = [
    cardFrame(W, H, t),
    `<text x="32" y="40" font-size="14" font-weight="700" fill="${t.muted}">LANGUAGES // 1 SQUARE = 1%</text>`,
  ];
  if (data.sample) {
    parts.push(`<text x="${W - 32}" y="40" text-anchor="end" font-size="11" fill="${t.muted}">Sample data</text>`);
  }

  const langs = (data.languages || []).slice(0, 5);
  const totalSize = langs.reduce((s, l) => s + l.size, 0) || 1;
  const pcts = langs.map((l) => Math.max(1, Math.round((l.size / totalSize) * 100)));
  const diff = 100 - pcts.reduce((s, p) => s + p, 0);
  if (pcts.length) pcts[0] += diff;

  const palette = [t.squares[4], t.squares[3], t.squares[2], '#E88D67', t.squares[1]];
  const cellOwners = [];
  pcts.forEach((p, idx) => {
    for (let k = 0; k < p && cellOwners.length < 100; k++) {
      cellOwners.push(palette[idx % palette.length]);
    }
  });
  while (cellOwners.length < 100) cellOwners.push(t.squares[0]);

  const gx = 36;
  const gy = 68;
  const step = 22;
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const delay = (0.05 + i * 0.014).toFixed(2);
    parts.push(
      `<rect class="sq" style="animation-delay:${delay}s" x="${gx + c * step}" y="${gy + r * step}" width="18" height="18" rx="3.5" fill="${cellOwners[i]}"/>`
    );
  }

  let textPool = 'LANGUAGES // 1 SQUARE = 1% Sample data';
  langs.forEach((l, idx) => {
    const ly = 92 + idx * 42;
    const pct = pcts[idx];
    textPool += `${l.name}${pct}%`;
    const delay = (0.3 + idx * 0.12).toFixed(2);
    parts.push(
      `<g class="fs" style="animation-delay:${delay}s">` +
        `<rect x="296" y="${ly - 13}" width="16" height="16" rx="4" fill="${palette[idx % palette.length]}"/>` +
        `<text x="324" y="${ly}" font-size="15" font-weight="700" fill="${t.text}">${esc(l.name)}</text>` +
        `<text x="588" y="${ly}" text-anchor="end" font-size="15" fill="${t.muted}">${pct}%</text>` +
      `</g>`
    );
  });

  return wrapSvg({ width: W, height: H, textForSubset: textPool, body: parts.join('\n  ') });
}

async function renderStreak(data, themeName) {
  const t = THEMES[themeName];
  const W = 1280;
  const H = 300;
  const weeks = (data.calendar?.weeks || []).slice(-52);
  const streaks = computeStreaks(weeks);

  const parts = [
    cardFrame(W, H, t),
    `<text x="36" y="42" font-size="14" font-weight="700" fill="${t.muted}">CONTRIBUTION STREAK // 52 WEEKS</text>`,
  ];
  if (data.sample) {
    parts.push(`<text x="${W - 36}" y="42" text-anchor="end" font-size="11" fill="${t.muted}">Sample data</text>`);
  }

  const gx = 36;
  const gy = 72;
  const step = 16;
  let streakStep = 0;

  weeks.forEach((w, wi) => {
    (w.contributionDays || []).forEach((d, di) => {
      const c = d.contributionCount || 0;
      const inStreak = streaks.streakDates.has(d.date);
      let lvl = 0;
      if (c >= 8) lvl = 4;
      else if (c >= 5) lvl = 3;
      else if (c >= 2) lvl = 2;
      else if (c >= 1) lvl = 1;

      const fill = inStreak ? t.squares[4] : t.squares[lvl];
      const delay = inStreak ? (0.65 + streakStep++ * 0.045).toFixed(2) : (0.04 + wi * 0.01).toFixed(2);
      parts.push(
        `<rect class="sq" style="animation-delay:${delay}s" x="${gx + wi * step}" y="${gy + di * step}" width="13" height="13" rx="2.5" fill="${fill}"/>`
      );
    });
  });

  const statsX = 910;
  const boxes = [
    { label: 'Total Contributions', val: String(data.calendar?.totalContributions || 0), sub: 'Last 12 months' },
    { label: 'Current Streak', val: `${streaks.current} days`, sub: streaks.currentRange },
    { label: 'Longest Streak', val: `${streaks.longest} days`, sub: streaks.longestRange },
  ];

  let textPool = 'CONTRIBUTION STREAK // 52 WEEKS Sample data';
  boxes.forEach((b, i) => {
    const by = 72 + i * 68;
    textPool += b.label + b.val + b.sub;
    parts.push(
      `<g class="fs" style="animation-delay:${(0.4 + i * 0.15).toFixed(2)}s">` +
        `<rect x="${statsX}" y="${by}" width="334" height="56" rx="8" fill="${t.tileBg}" stroke="${t.border}" stroke-width="1.2"/>` +
        `<text x="${statsX + 16}" y="${by + 24}" font-size="12" fill="${t.muted}">${esc(b.label)}</text>` +
        `<text x="${statsX + 16}" y="${by + 44}" font-size="13" fill="${t.muted}">${esc(b.sub)}</text>` +
        `<text x="${statsX + 318}" y="${by + 36}" text-anchor="end" font-size="20" font-weight="700" fill="${t.squares[4]}">${esc(b.val)}</text>` +
      `</g>`
    );
  });

  return wrapSvg({ width: W, height: H, textForSubset: textPool, body: parts.join('\n  ') });
}

async function renderProjectsHeading(themeName) {
  const t = THEMES[themeName];
  const W = 1280;
  const H = 68;
  const body = [
    cardFrame(W, H, t),
    `<rect class="sq" style="animation-delay:0.1s" x="32" y="24" width="18" height="18" rx="4" fill="${t.squares[4]}"/>`,
    `<text class="fs" style="animation-delay:0.2s" x="62" y="39" font-size="15" font-weight="700" fill="${t.text}">FEATURED PROJECTS // REPOSITORIES</text>`,
  ].join('\n  ');
  return wrapSvg({ width: W, height: H, textForSubset: 'FEATURED PROJECTS // REPOSITORIES', body });
}

async function renderProjectCard(project, index, themeName) {
  const t = THEMES[themeName];
  const W = 630;
  const H = 195;
  const parts = [cardFrame(W, H, t)];
  const delay = (0.15 + index * 0.12).toFixed(2);
  let textPool = `${project.name}${project.description}${project.language}${(project.tags || []).join('')}`;

  const words = String(project.description || '').split(/\s+/);
  const lines = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if (!cur) lines[lines.length - 1] = w;
    else if (cur.length + 1 + w.length <= 58) lines[lines.length - 1] = `${cur} ${w}`;
    else lines.push(w);
  }

  parts.push(
    `<g class="fs" style="animation-delay:${delay}s">` +
      `<rect x="28" y="28" width="12" height="12" rx="3" fill="${t.squares[4]}"/>` +
      `<text x="50" y="39" font-size="18" font-weight="700" fill="${t.text}">${esc(project.name)}</text>` +
      `<text x="28" y="76" font-size="13.5" fill="${t.muted}">${esc(lines[0] || '')}</text>` +
      (lines[1] ? `<text x="28" y="96" font-size="13.5" fill="${t.muted}">${esc(lines[1])}</text>` : '') +
      `<circle cx="34" cy="148" r="5" fill="${project.languageColor || t.squares[3]}"/>` +
      `<text x="46" y="153" font-size="13" font-weight="700" fill="${t.text}">${esc(project.language)}</text>` +
    `</g>`
  );

  let tagX = 160;
  (project.tags || []).slice(0, 3).forEach((tag, ti) => {
    const tagW = tag.length * 8.5 + 22;
    parts.push(
      `<g class="sq" style="animation-delay:${(0.3 + ti * 0.08).toFixed(2)}s">` +
        `<rect x="${tagX}" y="134" width="${tagW}" height="26" rx="6" fill="${t.tileBg}" stroke="${t.border}" stroke-width="1.2"/>` +
        `<text x="${tagX + tagW / 2}" y="152" text-anchor="middle" font-size="12" fill="${t.muted}">${esc(tag)}</text>` +
      `</g>`
    );
    tagX += tagW + 10;
  });

  return wrapSvg({ width: W, height: H, textForSubset: textPool, body: parts.join('\n  ') });
}

async function renderLinkCard(link, index, themeName) {
  const t = THEMES[themeName];
  const W = 295;
  const H = 88;
  const delay = (0.1 + index * 0.1).toFixed(2);
  const body = [
    cardFrame(W, H, t),
    `<g class="sq" style="animation-delay:${delay}s">`,
    `  <rect x="20" y="20" width="48" height="48" rx="10" fill="${t.tileBg}" stroke="${t.border}" stroke-width="1.2"/>`,
    `  <g transform="translate(32, 32)">${getIconMarkup(link.slug, 24, t.squares[4])}</g>`,
    `  <text x="82" y="40" font-size="15" font-weight="700" fill="${t.text}">${esc(link.name)}</text>`,
    `  <text x="82" y="61" font-size="12.5" fill="${t.muted}">${esc(link.handle)}</text>`,
    `</g>`,
  ].join('\n  ');

  return wrapSvg({ width: W, height: H, textForSubset: `${link.name}${link.handle}`, body });
}

async function renderFooter(themeName) {
  const t = THEMES[themeName];
  const W = 1280;
  const H = 124;
  const parts = [
    cardFrame(W, H, t),
    `<text class="fs" style="animation-delay:0.05s" x="36" y="46" font-size="16" font-weight="700" fill="${t.text}">$ git push origin main</text>`,
  ];

  const barCount = 34;
  for (let i = 0; i < barCount; i++) {
    const shade = t.squares[1 + Math.min(3, Math.floor((i / barCount) * 4))];
    const delay = (0.15 + i * 0.04).toFixed(2);
    parts.push(
      `<rect class="sq" style="animation-delay:${delay}s" x="${36 + i * 24}" y="68" width="19" height="19" rx="3.5" fill="${shade}"/>`
    );
  }

  parts.push(
    `<text class="fs" style="animation-delay:1.6s" x="${W - 36}" y="83" text-anchor="end" font-size="15" font-weight="700" fill="${t.squares[4]}">Everything up-to-date</text>`
  );

  return wrapSvg({ width: W, height: H, textForSubset: '$ git push origin main Everything up-to-date', body: parts.join('\n  ') });
}

function buildPicture(cardBase, alt, widthAttr) {
  return [
    `<picture>`,
    `  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${cardBase}-dark.svg" />`,
    `  <source media="(prefers-color-scheme: light)" srcset="profile/cards/${cardBase}-light.svg" />`,
    `  <img src="profile/cards/${cardBase}-dark.svg" alt="${esc(alt)}" width="${widthAttr}" />`,
    `</picture>`,
  ].join('\n');
}

function buildReadme(config) {
  const projectPairs = [];
  for (let i = 0; i < (config.projects || []).length; i += 2) {
    const p1 = config.projects[i];
    const p2 = config.projects[i + 1];
    const row = [
      `<a href="${p1.url}">\n${buildPicture(`project-${i}`, `${p1.name} project card`, '49%')}\n</a>`,
    ];
    if (p2) {
      row.push(`<a href="${p2.url}">\n${buildPicture(`project-${i + 1}`, `${p2.name} project card`, '49%')}\n</a>`);
    }
    projectPairs.push(`<p align="center">\n${row.join('\n')}\n</p>`);
  }

  const linkRow = (config.links || [])
    .map((l, i) => `<a href="${l.url}">\n${buildPicture(`link-${i}`, `${l.name} link button`, '23%')}\n</a>`)
    .join('\n');

  const display = config.displayName || config.name;
  return [
    `<p align="center">\n${buildPicture('header', `${display} - ${config.role}`, '100%')}\n</p>`,
    `<p align="center">\n${buildPicture('about', `About ${display} git log`, '100%')}\n</p>`,
    `<p align="center">\n${buildPicture('stack', `${display} tech stack`, '100%')}\n</p>`,
    `<p align="center">\n${buildPicture('stats', `${display} GitHub stats`, '49%')}\n${buildPicture('languages', `${display} top languages`, '49%')}\n</p>`,
    `<p align="center">\n${buildPicture('streak', `${display} contribution streak`, '100%')}\n</p>`,
    `<p align="center">\n${buildPicture('projects-heading', 'Featured projects heading', '100%')}\n</p>`,
    ...projectPairs,
    `<p align="center">\n${linkRow}\n</p>`,
    `<p align="center">\n${buildPicture('footer', 'git push origin main footer', '100%')}\n</p>`,
    '',
  ].join('\n\n');
}

async function main() {
  [fontRegBuf, fontBoldBuf] = await Promise.all([
    fs.readFile(FONT_REG_PATH),
    fs.readFile(FONT_BOLD_PATH),
  ]);

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const data = await loadData();
  const avatarGrid = await loadAvatarGrid(config);

  await fs.mkdir(CARDS_DIR, { recursive: true });

  const jobs = [];
  for (const theme of ['light', 'dark']) {
    jobs.push(['header', renderHeader(config, avatarGrid, theme)]);
    jobs.push(['about', renderAbout(config, theme)]);
    jobs.push(['stack', renderStack(config, theme)]);
    jobs.push(['stats', renderStats(data, theme)]);
    jobs.push(['languages', renderLanguages(data, theme)]);
    jobs.push(['streak', renderStreak(data, theme)]);
    jobs.push(['projects-heading', renderProjectsHeading(theme)]);
    (config.projects || []).forEach((p, idx) => {
      jobs.push([`project-${idx}`, renderProjectCard(p, idx, theme)]);
    });
    (config.links || []).forEach((l, idx) => {
      jobs.push([`link-${idx}`, renderLinkCard(l, idx, theme)]);
    });
    jobs.push(['footer', renderFooter(theme)]);

    const rendered = await Promise.all(jobs.splice(0).map(async ([name, p]) => [name, await p]));
    await Promise.all(
      rendered.map(([name, svg]) => fs.writeFile(path.join(CARDS_DIR, `${name}-${theme}.svg`), svg, 'utf8'))
    );
  }

  await fs.writeFile(path.join(ROOT, 'README.md'), buildReadme(config), 'utf8');
  console.log('Rendered all light & dark SVG cards into profile/cards/ and updated README.md');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
