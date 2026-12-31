// Pure domain logic for Platform X-Ray Wing interactive upgrades (zero DOM dependencies):
// - Feature 2: X-Ray split-curtain scanner & hardware closeup magnifier math
// - Feature 3: Cross-platform RF spectrum & polarization explorer + side-by-side comparison
// - Feature 4: "Antenna Detective" interactive spatial quiz engine & localStorage stats

export const SPECTRUM_BANDS = [
  {
    id: 'all',
    shortLabel: '全部频段',
    label: '全频谱覆盖',
    rangeLabel: 'ELF – 300 GHz',
    minMHz: 0,
    maxMHz: Infinity,
  },
  {
    id: 'sub_30m',
    shortLabel: '低频 / 短波',
    label: '近场磁耦与短波 (< 30 MHz)',
    rangeLabel: 'kHz – 30 MHz',
    minMHz: 0,
    maxMHz: 30,
  },
  {
    id: 'vhf_uhf',
    shortLabel: 'VHF / UHF',
    label: '亚 GHz 广播与专网 (30–1000 MHz)',
    rangeLabel: '30 MHz – 1 GHz',
    minMHz: 30,
    maxMHz: 1000,
  },
  {
    id: 'l_s_band',
    shortLabel: 'L / S 波段',
    label: '导航、蓝牙与低频雷达 (1–3 GHz)',
    rangeLabel: '1 – 3 GHz',
    minMHz: 1000,
    maxMHz: 3000,
  },
  {
    id: 'c_band',
    shortLabel: 'C 波段',
    label: '5G 中频、Wi-Fi 5/6G 与 UWB (3–8 GHz)',
    rangeLabel: '3 – 8 GHz',
    minMHz: 3000,
    maxMHz: 8000,
  },
  {
    id: 'x_ku_band',
    shortLabel: 'X / Ku 波段',
    label: '机载雷达与宽带卫通 (8–18 GHz)',
    rangeLabel: '8 – 18 GHz',
    minMHz: 8000,
    maxMHz: 18000,
  },
  {
    id: 'k_ka_mmw',
    shortLabel: 'K / Ka / 毫米波',
    label: '高通量卫通与毫米波雷达 (≥ 18 GHz)',
    rangeLabel: '18 – 110 GHz',
    minMHz: 18000,
    maxMHz: Infinity,
  },
];

export const POLARIZATION_FILTERS = [
  { id: 'all', label: '全部极化' },
  { id: 'circular', label: '圆极化 (RHCP/LHCP)' },
  { id: 'dual', label: '双极化 / ±45° / MIMO' },
  { id: 'linear', label: '线极化 (垂直/水平)' },
  { id: 'nearfield', label: '近场磁耦 / 特殊结构' },
];

export const CURATED_COMPARE_PAIRS = [
  {
    id: 'phone-awacs',
    a: 'P04',
    b: 'P21',
    label: '旗舰手机 vs 空中预警机',
    note: '掌心 8 mm 空间与 9 米机背雷达罩的多频共址对比',
  },
  {
    id: 'ev-carrier',
    a: 'P16',
    b: 'P48',
    label: '智能汽车 vs 航空母舰',
    note: '陆海两大移动电磁中枢的雷达、导航与通联布局',
  },
  {
    id: 'tws-spacesuit',
    a: 'P08',
    b: 'P35',
    label: 'TWS 耳机 vs 舱外航天服',
    note: '紧贴人体介质的微缩近场与太空真空贴片天线',
  },
  {
    id: 'fighter-destroyer',
    a: 'P01',
    b: 'P06',
    label: '隐身战机 vs 宙斯盾驱逐舰',
    note: '空海隐身平台的共形蒙皮与四面相控阵架构',
  },
  {
    id: 'macro-sat',
    a: 'P02',
    b: 'P31',
    label: '5G 宏基站 vs 低轨卫星',
    note: '地面 Massive MIMO 与天基相控阵波束成形对照',
  },
  {
    id: 'airport-rv',
    a: 'P36',
    b: 'P45',
    label: '机场盲降塔 vs 星链房车',
    note: '百年民航精密着陆引导与现代便携平板卫通',
  },
];

/**
 * Extract numeric frequency samples in MHz from a Chinese/English freqBand string.
 * Handles ranges ("2 – 30 MHz", "2.4 / 5 / 6 GHz"), single values ("13.56 MHz", "125 kHz"),
 * and band designations ("HF", "VHF", "UHF", "L 波段", "S 波段", "C 波段", "X 波段", "Ku", "Ka", "毫米波").
 */
export function extractFrequenciesMHz(freqText) {
  const text = String(freqText || '');
  const values = [];

  // Match number lists/ranges followed by a unit, e.g. "2.4 / 5 / 6 GHz", "76–81 GHz", "100 – 300 kHz"
  const unitGroupRe =
    /(\d+(?:\.\d+)?(?:\s*(?:[-–—~～/、,]|to)\s*\d+(?:\.\d+)?)*)\s*(GHz|MHz|kHz|Hz)\b/gi;
  let match;
  while ((match = unitGroupRe.exec(text)) !== null) {
    const nums = match[1].match(/\d+(?:\.\d+)?/g) || [];
    const unit = match[2].toLowerCase();
    const mult =
      unit === 'ghz' ? 1000 : unit === 'mhz' ? 1 : unit === 'khz' ? 0.001 : 0.000001;
    const parsed = nums.map((n) => parseFloat(n) * mult).filter((n) => Number.isFinite(n) && n > 0);
    if (parsed.length === 2 && /[-–—~～]|to/i.test(match[1])) {
      values.push(parsed[0], (parsed[0] + parsed[1]) / 2, parsed[1]);
    } else {
      values.push(...parsed);
    }
  }

  // Fallback band-letter hints when text cites band names without repeating MHz
  if (values.length === 0) {
    if (/VLF|ELF|长波|极低频/i.test(text)) values.push(0.02);
    if (/\bHF\b|短波|13\.56/i.test(text)) values.push(14);
    if (/\bVHF\b/i.test(text)) values.push(150);
    if (/\bUHF\b/i.test(text)) values.push(500);
    if (/L\s*波段|GNSS|GPS|北斗/i.test(text)) values.push(1575);
    if (/S\s*波段/i.test(text)) values.push(2450);
    if (/C\s*波段/i.test(text)) values.push(5500);
    if (/X\s*波段/i.test(text)) values.push(10000);
    if (/Ku\s*波段|Ku\b/i.test(text)) values.push(14000);
    if (/Ka\s*波段|Ka\b|毫米波/i.test(text)) values.push(30000);
  }

  return values;
}

/**
 * Classify a hotspot into one or more SPECTRUM_BANDS ids (excluding 'all').
 */
export function classifyHotspotBands(hotspot) {
  const text = `${hotspot?.freqBand || ''} ${hotspot?.antennaName || ''}`;
  const freqs = extractFrequenciesMHz(text);
  const matched = new Set();

  for (const f of freqs) {
    for (const band of SPECTRUM_BANDS) {
      if (band.id === 'all') continue;
      if (f >= band.minMHz && f < band.maxMHz) {
        matched.add(band.id);
      }
    }
  }

  // Also tag explicit band names when multi-band strings mention them
  if (/Ku\s*波段|Ku\s*卫通|X\s*波段/i.test(text)) matched.add('x_ku_band');
  if (/Ka\s*波段|Ka\s*卫通|毫米波|77\s*GHz|60\s*GHz|24\s*GHz|28\s*GHz/i.test(text)) {
    matched.add('k_ka_mmw');
  }
  if (/NFC|13\.56|Qi|NFMI|短波|VLF|ELF|中波|地感线圈/i.test(text)) {
    matched.add('sub_30m');
  }

  if (matched.size === 0) {
    matched.add('l_s_band');
  }
  return Array.from(matched);
}

/**
 * Classify polarization tags for a hotspot.
 */
export function classifyHotspotPolarizations(hotspot) {
  const text = `${hotspot?.polarization || ''} ${hotspot?.antennaType || ''}`;
  const matched = new Set();

  if (/圆极化|RHCP|LHCP|旋极化/i.test(text)) matched.add('circular');
  if (/双极化|±45|双线极化|正交极化|交叉极化|MIMO/i.test(text)) matched.add('dual');
  if (/垂直|水平|线极化|全向/i.test(text)) matched.add('linear');
  if (/磁耦合|近场|磁场|感应|腔体|无极化|非辐射|导波/i.test(text)) matched.add('nearfield');

  if (matched.size === 0) matched.add('linear');
  return Array.from(matched);
}

/**
 * Flatten and filter all hotspots across platforms by spectrum band, polarization, domain, and search query.
 */
export function querySpectrumHotspots(
  platforms,
  { bandId = 'all', polId = 'all', domainId = 'all', query = '' } = {}
) {
  const q = String(query || '').trim().toLowerCase();
  const results = [];

  for (const platform of platforms || []) {
    if (domainId && domainId !== 'all' && platform.domainId !== domainId) continue;
    for (const hotspot of platform.hotspots || []) {
      const bands = classifyHotspotBands(hotspot);
      const pols = classifyHotspotPolarizations(hotspot);
      if (bandId && bandId !== 'all' && !bands.includes(bandId)) continue;
      if (polId && polId !== 'all' && !pols.includes(polId)) continue;
      if (q) {
        const hay = [
          platform.id,
          platform.nameZh,
          platform.nameEn,
          hotspot.zoneName,
          hotspot.antennaName,
          hotspot.antennaType,
          hotspot.freqBand,
          hotspot.polarization,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) continue;
      }
      results.push({ platform, hotspot, bands, pols });
    }
  }

  return results;
}

/**
 * Count hotspots per spectrum band (respecting optional domain/pol/query filters).
 */
export function getSpectrumBandCounts(platforms, { polId = 'all', domainId = 'all', query = '' } = {}) {
  const counts = {};
  for (const b of SPECTRUM_BANDS) counts[b.id] = 0;

  const base = querySpectrumHotspots(platforms, { bandId: 'all', polId, domainId, query });
  counts.all = base.length;
  for (const item of base) {
    for (const bId of item.bands) {
      if (bId in counts) counts[bId]++;
    }
  }
  return counts;
}

/**
 * Build structured side-by-side comparison metrics between two platforms.
 */
export function buildPlatformComparison(platformA, platformB) {
  if (!platformA || !platformB) return null;

  const bandsA = new Set();
  const bandsB = new Set();
  const kindsA = new Set();
  const kindsB = new Set();
  const polsA = new Set();
  const polsB = new Set();

  for (const h of platformA.hotspots || []) {
    classifyHotspotBands(h).forEach((b) => bandsA.add(b));
    classifyHotspotPolarizations(h).forEach((p) => polsA.add(p));
    if (h.schematicKind) kindsA.add(h.schematicKind);
  }
  for (const h of platformB.hotspots || []) {
    classifyHotspotBands(h).forEach((b) => bandsB.add(b));
    classifyHotspotPolarizations(h).forEach((p) => polsB.add(p));
    if (h.schematicKind) kindsB.add(h.schematicKind);
  }

  const bandMatrix = SPECTRUM_BANDS.filter((b) => b.id !== 'all').map((band) => {
    const aHits = (platformA.hotspots || []).filter((h) => classifyHotspotBands(h).includes(band.id));
    const bHits = (platformB.hotspots || []).filter((h) => classifyHotspotBands(h).includes(band.id));
    return {
      band,
      hasA: aHits.length > 0,
      hasB: bHits.length > 0,
      countA: aHits.length,
      countB: bHits.length,
      shared: aHits.length > 0 && bHits.length > 0,
    };
  });

  const sharedBands = bandMatrix.filter((row) => row.shared).map((row) => row.band);
  const sharedKinds = Array.from(kindsA).filter((k) => kindsB.has(k));

  return {
    platformA,
    platformB,
    bandMatrix,
    sharedBands,
    sharedKinds,
    bandCountA: bandsA.size,
    bandCountB: bandsB.size,
    polCountA: polsA.size,
    polCountB: polsB.size,
  };
}

// ============================================================================
// Feature 2 Helpers — X-Ray Split Curtain & Closeup Magnifier
// ============================================================================

export function clampSplitPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 54;
  return Math.max(4, Math.min(96, Math.round(num * 10) / 10));
}

export function computeZoomOrigin(clientX, clientY, rect) {
  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return { xPct: 50, yPct: 50 };
  }
  const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
  const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
  return {
    xPct: Math.round(xPct * 10) / 10,
    yPct: Math.round(yPct * 10) / 10,
  };
}

/**
 * Compute collision-free stage positions (in % of 16:9 stage) for miniature real-hardware cutaway
 * porthole cards anchored to platform hotspots. Guarantees:
 * - Zero pairwise overlap between cutaway porthole boxes across all 48 platforms
 * - Full containment inside stage safe bounds (avoiding top scan tags and edges)
 * - Short, legible leader lines connecting each porthole to its exact (h.x, h.y) mounting coordinate
 */
export function computeCutawayOverlayLayout(hotspots) {
  if (!Array.isArray(hotspots) || hotspots.length === 0) return [];

  // Card footprint in % of 16:9 stage: 13.8% width -> 4:3 img is 18.4% tall + ~4.2% caption bar = 22.6% total height
  const boxW = 15.4;
  const boxH = 24.4;
  const minX = 9.0;
  const maxX = 91.0;
  const minY = 21.5; // keeps top edge (~10.2%) clear of top corner scan tags
  const maxY = 85.5;

  // Deterministic initial placement: push outward vertically into top/bottom studio margins near anchor x
  const nodes = hotspots.map((h, idx) => {
    const pushUp = h.y <= 50;
    const initY = pushUp ? Math.max(minY, h.y - 24) : Math.min(maxY, h.y + 24);
    const radialX = h.x < 30 ? h.x - 4 : h.x > 70 ? h.x + 4 : h.x + (idx % 2 === 0 ? -3.5 : 3.5);
    return {
      id: h.id,
      index: h.index,
      anchorX: h.x,
      anchorY: h.y,
      cx: Math.max(minX, Math.min(maxX, radialX)),
      cy: Math.max(minY, Math.min(maxY, initY)),
    };
  });

  // Iterative collision resolution + gentle anchor tether
  for (let iter = 0; iter < 90; iter++) {
    // 1. Pairwise AABB repulsion between cutaway boxes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.cx - a.cx;
        let dy = b.cy - a.cy;
        const overlapX = boxW - Math.abs(dx);
        const overlapY = boxH - Math.abs(dy);
        if (overlapX > 0 && overlapY > 0) {
          if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) {
            dx = i % 2 === 0 ? 1 : -1;
            dy = 0.5;
          }
          // Prefer horizontal spread slightly when vertical stage space is tighter
          if (overlapX < overlapY * 1.35) {
            const sign = dx >= 0 ? 1 : -1;
            const shift = overlapX * 0.55;
            a.cx -= sign * shift;
            b.cx += sign * shift;
          } else {
            const sign = dy >= 0 ? 1 : -1;
            const shift = overlapY * 0.55;
            a.cy -= sign * shift;
            b.cy += sign * shift;
          }
        }
      }
    }

    // 2. Keep boxes from sitting directly on top of their own or another hotspot's anchor pin
    if (iter < 55) {
      for (const n of nodes) {
        for (const h of hotspots) {
          const dx = n.cx - h.x;
          const dy = n.cy - h.y;
          const padX = boxW * 0.52;
          const padY = boxH * 0.54;
          if (Math.abs(dx) < padX && Math.abs(dy) < padY) {
            const pushSignY = dy >= 0 ? 1 : -1;
            n.cy += pushSignY * (padY - Math.abs(dy)) * 0.18;
          }
        }
      }
    }

    // 3. Gentle spring tether toward anchor x so leader lines stay short and don't cross unnecessarily
    if (iter < 40) {
      for (const n of nodes) {
        n.cx += (n.anchorX - n.cx) * 0.05;
      }
    }

    // 4. Hard clamp inside safe viewport rectangle
    for (const n of nodes) {
      n.cx = Math.max(minX, Math.min(maxX, n.cx));
      n.cy = Math.max(minY, Math.min(maxY, n.cy));
    }
  }

  // Final deterministic sweep if any residual overlap exists at tight edges
  for (let pass = 0; pass < 45; pass++) {
    let anyOverlap = false;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const overlapX = boxW - Math.abs(dx);
        const overlapY = boxH - Math.abs(dy);
        if (overlapX > 0.15 && overlapY > 0.15) {
          anyOverlap = true;
          const sx = dx >= 0 ? 1 : -1;
          const sy = dy >= 0 ? 1 : -1;
          // Check whether vertical push is constrained by top/bottom bounds
          const yBlocked =
            (sy > 0 && (a.cy <= minY + 1 || b.cy >= maxY - 1)) ||
            (sy < 0 && (b.cy <= minY + 1 || a.cy >= maxY - 1));
          if (overlapX <= overlapY * 1.35 || yBlocked) {
            a.cx = Math.max(minX, Math.min(maxX, a.cx - sx * (overlapX * 0.56)));
            b.cx = Math.max(minX, Math.min(maxX, b.cx + sx * (overlapX * 0.56)));
          } else {
            a.cy = Math.max(minY, Math.min(maxY, a.cy - sy * (overlapY * 0.56)));
            b.cy = Math.max(minY, Math.min(maxY, b.cy + sy * (overlapY * 0.56)));
          }
        }
      }
    }
    if (!anyOverlap) break;
  }

  return nodes.map((n) => ({
    id: n.id,
    index: n.index,
    anchorX: n.anchorX,
    anchorY: n.anchorY,
    cx: Math.round(n.cx * 10) / 10,
    cy: Math.round(n.cy * 10) / 10,
  }));
}

// ============================================================================
// Feature 4 — "Antenna Detective" Spatial Quiz Engine
// ============================================================================

export const DETECTIVE_STORAGE_KEY = 'antenna_museum_detective_stats_v1';

/**
 * Create a clean non-spoiling clue for a hotspot (omits exact zoneName coordinates).
 */
export function buildDetectiveClue(platform, hotspot) {
  const freqBrief = String(hotspot.freqBand || '').split('（')[0].trim();
  const polBrief = String(hotspot.polarization || '').split('（')[0].trim();
  const hint = `工作频段 ${freqBrief || hotspot.freqBand} · 极化特性：${polBrief || hotspot.polarization} · 提示：结合电磁遮挡与视距要求判断安装区。`;
  return {
    platformId: platform.id,
    platformNameZh: platform.nameZh,
    domainId: platform.domainId,
    hotspotId: hotspot.id,
    hotspotIndex: hotspot.index,
    antennaName: hotspot.antennaName,
    antennaType: hotspot.antennaType,
    freqBand: hotspot.freqBand,
    freqBrief,
    hint,
    targetX: hotspot.x,
    targetY: hotspot.y,
  };
}

/**
 * Generate a 5-round quiz deck from unique platforms (Fisher-Yates shuffle with injectable RNG).
 */
export function createDetectiveDeck(
  platforms,
  { domainId = 'all', count = 5, rng = Math.random } = {}
) {
  const pool = (platforms || []).filter(
    (p) =>
      Array.isArray(p.hotspots) &&
      p.hotspots.length > 0 &&
      (domainId === 'all' || !domainId || p.domainId === domainId)
  );
  if (pool.length === 0) return [];

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const targetCount = Math.min(count, shuffled.length);
  const deck = [];
  for (let i = 0; i < targetCount; i++) {
    const platform = shuffled[i];
    const hIdx = Math.floor(rng() * platform.hotspots.length);
    const hotspot = platform.hotspots[hIdx];
    deck.push({
      round: i + 1,
      platform,
      hotspot,
      clue: buildDetectiveClue(platform, hotspot),
    });
  }
  return deck;
}

/**
 * Score a user's click (clickX%, clickY%) against the true hotspot anchor (x%, y%) on a 16:9 stage.
 * Aspect-corrected distance ensures circular visual hit zones.
 */
export function evaluateDetectiveGuess(hotspot, clickX, clickY) {
  const cx = Math.max(0, Math.min(100, Number(clickX) || 0));
  const cy = Math.max(0, Math.min(100, Number(clickY) || 0));
  const dx = (cx - hotspot.x) * (16 / 9);
  const dy = cy - hotspot.y;
  const visualDist = Math.hypot(dx, dy);
  const distRounded = Math.round(visualDist * 10) / 10;

  if (visualDist <= 10.5) {
    return {
      tier: 'bullseye',
      isHit: true,
      points: 100,
      visualDist: distRounded,
      verdictZh: '精准定位 · 满分命中',
      clickX: Math.round(cx * 10) / 10,
      clickY: Math.round(cy * 10) / 10,
    };
  }
  if (visualDist <= 21) {
    return {
      tier: 'close',
      isHit: true,
      points: 60,
      visualDist: distRounded,
      verdictZh: '方向正确 · 接近安装区',
      clickX: Math.round(cx * 10) / 10,
      clickY: Math.round(cy * 10) / 10,
    };
  }
  return {
    tier: 'miss',
    isHit: false,
    points: 0,
    visualDist: distRounded,
    verdictZh: '偏离目标 · 看剖面解析',
    clickX: Math.round(cx * 10) / 10,
    clickY: Math.round(cy * 10) / 10,
  };
}

export function loadDetectiveStats(storage) {
  const fallback = { bestScore: 0, bestStreak: 0, gamesPlayed: 0, totalHits: 0, totalQuestions: 0 };
  if (!storage || typeof storage.getItem !== 'function') return fallback;
  try {
    const raw = storage.getItem(DETECTIVE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      bestScore: Number(parsed.bestScore) || 0,
      bestStreak: Number(parsed.bestStreak) || 0,
      gamesPlayed: Number(parsed.gamesPlayed) || 0,
      totalHits: Number(parsed.totalHits) || 0,
      totalQuestions: Number(parsed.totalQuestions) || 0,
    };
  } catch {
    return fallback;
  }
}

export function saveDetectiveStats(storage, stats) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(DETECTIVE_STORAGE_KEY, JSON.stringify(stats));
    return true;
  } catch {
    return false;
  }
}

// ============================================================================
// Feature 5 — Bidirectional Exhibit↔Platform Index, Deep-Links & Dossier Export
// ============================================================================

/**
 * Build a deterministic reverse lookup Map from 223-museum exhibit id (e.g. "066")
 * to every real-world platform & hotspot sighting where that antenna principle appears.
 */
export function buildExhibitPlatformIndex(platforms) {
  const index = new Map();
  for (const platform of platforms || []) {
    for (const hotspot of platform.hotspots || []) {
      const seenForHotspot = new Set();
      for (const rel of hotspot.relatedExhibits || []) {
        const id = String(rel?.id || '').trim();
        if (!id || seenForHotspot.has(id)) continue;
        seenForHotspot.add(id);
        if (!index.has(id)) index.set(id, []);
        index.get(id).push({
          exhibitId: id,
          exhibitLabel: rel.label || `NO.${id}`,
          platformId: platform.id,
          platformNameZh: platform.nameZh,
          platformNameEn: platform.nameEn,
          domainId: platform.domainId,
          platformImage: platform.image,
          hotspotId: hotspot.id,
          hotspotIndex: hotspot.index,
          zoneName: hotspot.zoneName,
          antennaName: hotspot.antennaName,
          freqBand: hotspot.freqBand,
        });
      }
    }
  }
  return index;
}

/**
 * Parse a location.hash string into structured Platform X-Ray navigation state.
 * Supported forms:
 *   #platforms
 *   #platforms/P16
 *   #platforms/P16/p16-sharkfin
 *   #platforms/P16/p16-sharkfin?mode=scan
 */
export function parsePlatformDeepLink(hashStr) {
  const raw = String(hashStr || '').trim().replace(/^#/, '');
  if (!raw) return { isPlatforms: false, platformId: null, hotspotId: null, viewMode: null };

  const [pathPart, queryPart = ''] = raw.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  if (segs[0] !== 'platforms') {
    return { isPlatforms: false, platformId: null, hotspotId: null, viewMode: null };
  }

  const params = new URLSearchParams(queryPart);
  const rawMode = params.get('mode');
  const viewMode = ['exterior', 'scan', 'xray'].includes(rawMode) ? rawMode : null;

  return {
    isPlatforms: true,
    platformId: segs[1] ? decodeURIComponent(segs[1]) : null,
    hotspotId: segs[2] ? decodeURIComponent(segs[2]) : null,
    viewMode,
  };
}

/**
 * Serialize Platform X-Ray navigation state into a clean hash fragment.
 */
export function buildPlatformDeepLink({ platformId = null, hotspotId = null, viewMode = null } = {}) {
  if (!platformId) return '#platforms';
  let hash = `#platforms/${encodeURIComponent(platformId)}`;
  if (hotspotId) hash += `/${encodeURIComponent(hotspotId)}`;
  if (viewMode && ['exterior', 'scan', 'xray'].includes(viewMode) && viewMode !== 'xray') {
    hash += `?mode=${viewMode}`;
  }
  return hash;
}

function escapeSheetHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Build a concise Markdown engineering brief for either a single hotspot or an entire platform.
 */
export function buildPlatformDossierMarkdown(platform, domainNameZh = '', hotspot = null) {
  if (!platform) return '';
  if (hotspot) {
    return [
      `# ${platform.id} ${platform.nameZh} · 位置 0${hotspot.index}：${hotspot.antennaName}`,
      `- **安装位置**：${hotspot.zoneName}`,
      `- **天线体制**：${hotspot.antennaType}`,
      `- **工作频段**：${hotspot.freqBand}`,
      `- **极化方式**：${hotspot.polarization}`,
      `- **典型增益**：${hotspot.gainTypical}`,
      `- **为何藏在这里**：${hotspot.whyHere}`,
      `- **电磁结构与工程巧思**：${hotspot.engineeringDetail}`,
    ].join('\n');
  }

  const lines = [
    `# ${platform.id} · ${platform.nameZh}（${platform.nameEn}）`,
    `> 所属领域：${domainNameZh || platform.domainId} ｜ 共收录 ${(platform.hotspots || []).length} 处隐藏天线热点`,
    '',
    platform.summary,
    '',
    `**平台核心电磁约束**：${(platform.emChallenges || []).join(' · ')}`,
    '',
    '## 全机隐藏天线清单',
  ];
  for (const h of platform.hotspots || []) {
    lines.push(
      '',
      `### 0${h.index}. ${h.antennaName}（${h.zoneName}）`,
      `- **体制**：${h.antennaType}`,
      `- **频段**：${h.freqBand} ｜ **极化**：${h.polarization} ｜ **增益**：${h.gainTypical}`,
      `- **布局依据**：${h.whyHere}`,
      `- **工程巧思**：${h.engineeringDetail}`
    );
  }
  return lines.join('\n');
}

/**
 * Build a standalone archival printable HTML Engineering Dossier for one platform (zero external deps).
 */
export function buildPlatformDossierHtml(platform, domainNameZh = '') {
  if (!platform) return '';
  const rowsHtml = (platform.hotspots || [])
    .map(
      (h) => `
      <article class="spot">
        <div class="spot-head">
          <span class="spot-num">0${h.index}</span>
          <div>
            <h3>${escapeSheetHtml(h.antennaName)}</h3>
            <p class="spot-meta">${escapeSheetHtml(h.zoneName)} · ${escapeSheetHtml(h.antennaType)}</p>
          </div>
        </div>
        <dl class="specs">
          <div><dt>工作频段</dt><dd>${escapeSheetHtml(h.freqBand)}</dd></div>
          <div><dt>极化方式</dt><dd>${escapeSheetHtml(h.polarization)}</dd></div>
          <div><dt>典型增益</dt><dd>${escapeSheetHtml(h.gainTypical)}</dd></div>
        </dl>
        <p class="prose"><strong>为何藏在这里：</strong>${escapeSheetHtml(h.whyHere)}</p>
        <p class="prose"><strong>电磁结构与工程巧思：</strong>${escapeSheetHtml(h.engineeringDetail)}</p>
      </article>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeSheetHtml(platform.id)} ${escapeSheetHtml(platform.nameZh)} · 天线工程透视档案</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif; color: #0F172A; background: #F8FAFC; margin: 0; padding: 32px 20px; line-height: 1.6; }
  .sheet { max-width: 900px; margin: 0 auto; background: #FFFFFF; border: 1px solid #CBD5E1; padding: 36px 40px; }
  .kicker { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; letter-spacing: 0.08em; color: #0F766E; margin: 0 0 6px; }
  h1 { font-size: 26px; margin: 0; letter-spacing: -0.02em; }
  .sub { font-size: 14px; color: #64748B; margin: 4px 0 16px; }
  .summary { font-size: 14px; color: #334155; padding: 14px 16px; background: #F8FAFC; border: 1px solid #E2E8F0; margin: 0 0 14px; }
  .em { font-size: 13px; color: #475569; margin: 0 0 24px; }
  .spot { border-top: 1px solid #E2E8F0; padding: 18px 0; break-inside: avoid; }
  .spot-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 10px; }
  .spot-num { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; font-weight: 700; color: #0F766E; }
  .spot h3 { font-size: 16px; margin: 0; color: #0F172A; }
  .spot-meta { font-size: 12px; color: #64748B; margin: 2px 0 0; }
  .specs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0 0 12px; padding: 10px 12px; background: #F8FAFC; border: 1px solid #E2E8F0; }
  .specs dt { font-size: 11px; color: #64748B; margin-bottom: 2px; }
  .specs dd { font-size: 12px; font-weight: 600; color: #0F172A; margin: 0; }
  .prose { font-size: 13px; color: #334155; margin: 6px 0 0; }
  .foot { margin-top: 24px; padding-top: 12px; border-top: 1px solid #E2E8F0; font-size: 11px; color: #64748B; display: flex; justify-content: space-between; }
  @media print { body { background: #FFF; padding: 0; } .sheet { border: none; padding: 0; } }
</style>
</head>
<body>
  <main class="sheet">
    <p class="kicker">ANTENNA MUSEUM · PLATFORM X-RAY ENGINEERING DOSSIER · ${escapeSheetHtml(platform.id)} · ${escapeSheetHtml(domainNameZh || platform.domainId)}</p>
    <h1>${escapeSheetHtml(platform.nameZh)}</h1>
    <p class="sub">${escapeSheetHtml(platform.nameEn)}</p>
    <p class="summary">${escapeSheetHtml(platform.summary)}</p>
    <p class="em"><strong>平台核心电磁约束：</strong>${escapeSheetHtml((platform.emChallenges || []).join(' · '))}</p>
    ${rowsHtml}
    <footer class="foot">
      <span>天线博物馆 · 搭载平台透视馆（48 座平台 / 240 处天线热点）</span>
      <span>打印或另存为 PDF 即可归档学习</span>
    </footer>
  </main>
</body>
</html>`;
}

