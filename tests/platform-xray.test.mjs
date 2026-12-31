import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PLATFORM_DOMAINS,
  PLATFORM_CATALOG_35,
  LIVE_PLATFORMS,
  filterPlatforms,
  getDomainCounts,
  getPlatformProgress,
  findHotspot,
} from '../assets/previews/platform-xray-data.js';
import {
  renderPlatformWireframeSvg,
  renderAntennaCloseupSvg,
} from '../assets/previews/platform-xray-schematics.js';
import {
  ANTENNA_CLOSEUP_RENDERS,
  HOTSPOT_CLOSEUP_OVERRIDES,
  getAntennaCloseupRender,
  getCloseupRenderProgress,
} from '../assets/previews/platform-closeup-renders.js';
import {
  SPECTRUM_BANDS,
  POLARIZATION_FILTERS,
  CURATED_COMPARE_PAIRS,
  extractFrequenciesMHz,
  classifyHotspotBands,
  classifyHotspotPolarizations,
  querySpectrumHotspots,
  getSpectrumBandCounts,
  buildPlatformComparison,
  clampSplitPercent,
  computeZoomOrigin,
  computeCutawayOverlayLayout,
  createDetectiveDeck,
  evaluateDetectiveGuess,
  loadDetectiveStats,
  saveDetectiveStats,
  buildExhibitPlatformIndex,
  parsePlatformDeepLink,
  buildPlatformDeepLink,
  buildPlatformDossierMarkdown,
  buildPlatformDossierHtml,
} from '../assets/previews/platform-xray-tools.js';

test('PLATFORM_DOMAINS and PLATFORM_CATALOG_35 cover all 7 domains and 48 unique platforms', () => {
  assert.equal(PLATFORM_DOMAINS.length, 7);
  assert.equal(PLATFORM_CATALOG_35.length, 48);

  const domainIds = new Set(PLATFORM_DOMAINS.map((d) => d.id));
  const ids = new Set();
  for (const item of PLATFORM_CATALOG_35) {
    assert.ok(!ids.has(item.id), `Duplicate platform id: ${item.id}`);
    ids.add(item.id);
    assert.ok(domainIds.has(item.domainId), `Unknown domainId ${item.domainId} on ${item.id}`);
    assert.ok(item.nameZh.length >= 3, `Short nameZh on ${item.id}`);
    assert.ok(Array.isArray(item.keyAntennas) && item.keyAntennas.length >= 3, `Need >=3 keyAntennas on ${item.id}`);
  }

  // Sum of domain planned counts equals 48 and matches catalog distribution
  const plannedSum = PLATFORM_DOMAINS.reduce((acc, d) => acc + d.plannedCount, 0);
  assert.equal(plannedSum, 48);
  const counts = getDomainCounts();
  assert.equal(counts.all.total, 48);
  assert.equal(counts.all.live, LIVE_PLATFORMS.length);
  for (const d of PLATFORM_DOMAINS) {
    assert.equal(counts[d.id].total, d.plannedCount, `Domain ${d.id} catalog count mismatch`);
  }
});

test('all 48 live platforms (Batches 1-8, 100% complete) have valid images, 240 hotspots, SVG cutaways, no raw LaTeX, and verified 223-exhibit cross-links', () => {
  assert.equal(LIVE_PLATFORMS.length, 48);
  const progress = getPlatformProgress();
  assert.deepEqual(progress, { liveCount: 48, totalCount: 48, remainingCount: 0 });

  // Verify catalog status === 'live' matches LIVE_PLATFORMS exactly
  const liveIds = new Set(LIVE_PLATFORMS.map((p) => p.id));
  const catalogLiveIds = new Set(PLATFORM_CATALOG_35.filter((c) => c.status === 'live').map((c) => c.id));
  assert.deepEqual(catalogLiveIds, liveIds);

  const bundle = fs.readFileSync('assets/index-BeTY16-a.js', 'utf8');
  assert.ok(
    bundle.includes('window.__openMuseumExhibitById'),
    'Museum bundle must expose window.__openMuseumExhibitById for platform hotspot cross-links'
  );

  const hotspotIds = new Set();
  let totalHotspots = 0;

  for (const p of LIVE_PLATFORMS) {
    const diskPath = p.image.replace(/^\.\.\//, '');
    assert.ok(fs.existsSync(diskPath), `Missing platform render on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size >= 20000, `Platform render too small (${stat.size} B): ${diskPath}`);

    const wireframe = renderPlatformWireframeSvg(p, p.hotspots[0].id);
    assert.ok(wireframe.includes('<svg') && wireframe.includes('</svg>'), `Invalid wireframe SVG for ${p.id}`);

    assert.equal(p.hotspots.length, 5, `Expected 5 hotspots on ${p.id}`);
    for (const h of p.hotspots) {
      totalHotspots++;
      assert.ok(!hotspotIds.has(h.id), `Duplicate hotspot id: ${h.id}`);
      hotspotIds.add(h.id);
      assert.ok(h.x >= 5 && h.x <= 95, `Hotspot x out of bounds on ${h.id}: ${h.x}`);
      assert.ok(h.y >= 5 && h.y <= 95, `Hotspot y out of bounds on ${h.id}: ${h.y}`);
      assert.ok(h.whyHere.length >= 25, `whyHere too short on ${h.id}`);
      assert.ok(h.engineeringDetail.length >= 25, `engineeringDetail too short on ${h.id}`);
      assert.ok(!/\$/.test(h.gainTypical + h.whyHere + h.engineeringDetail), `Raw LaTeX $ found in ${h.id}`);

      const closeup = renderAntennaCloseupSvg(h.schematicKind);
      assert.ok(closeup.includes('<svg') && closeup.includes('</svg>'), `Invalid closeup SVG for ${h.id}`);

      assert.ok(Array.isArray(h.relatedExhibits) && h.relatedExhibits.length >= 1, `Missing cross-links on ${h.id}`);
      for (const rel of h.relatedExhibits) {
        const exists =
          bundle.includes(`id:\`${rel.id}\``) ||
          bundle.includes(`"id":"${rel.id}"`);
        assert.ok(exists, `Cross-linked exhibit NO.${rel.id} from ${h.id} not found in 223-exhibit bundle`);
      }
    }
  }

  assert.equal(totalHotspots, 240);
});

test('filterPlatforms and findHotspot work accurately across domains, Chinese keywords, and frequency queries', () => {
  assert.equal(filterPlatforms(LIVE_PLATFORMS, { domainId: 'all', query: '' }).length, 48);
  assert.equal(filterPlatforms(LIVE_PLATFORMS, { domainId: 'consumer', query: '' }).length, 9);
  assert.equal(filterPlatforms(LIVE_PLATFORMS, { domainId: 'smart_home', query: '' }).length, 9);
  assert.equal(filterPlatforms(LIVE_PLATFORMS, { domainId: 'infra', query: '' }).length, 10);
  assert.equal(filterPlatforms(LIVE_PLATFORMS, { domainId: 'aviation', query: '' }).length, 7);
  assert.equal(filterPlatforms(LIVE_PLATFORMS, { domainId: 'maritime', query: '' }).length, 5);
  assert.equal(filterPlatforms(LIVE_PLATFORMS, { domainId: 'land_tactical', query: '' }).length, 2);
  assert.equal(filterPlatforms(LIVE_PLATFORMS, { domainId: 'space', query: '' }).length, 6);

  // Search by hidden location or frequency across all 48 platforms (Batches 1-8)
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '77 GHz' }).map((p) => p.id), ['P16', 'P37', 'P46']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: 'NFMI' }).map((p) => p.id), ['P08']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '磁控管' }).map((p) => p.id), ['P14', 'P27']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '微波炉' }).map((p) => p.id), ['P14']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '应答器' }).map((p) => p.id), ['P17']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '漏泄同轴' }).map((p) => p.id), ['P17', 'P18']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '电梯井道' }).map((p) => p.id), ['P18']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '中波整塔' }).map((p) => p.id), ['P19']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: 'AWACS' }).map((p) => p.id), ['P21']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: 'CRPA' }).map((p) => p.id), ['P22', 'P29']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: 'OcuSync' }).map((p) => p.id), ['P23']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '毛巾架' }).map((p) => p.id), ['P24']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '探空仪' }).map((p) => p.id), ['P25']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: 'GMDSS' }).map((p) => p.id), ['P26']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '无人水面艇' }).map((p) => p.id), ['P27']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '浮标拖曳线' }).map((p) => p.id), ['P28']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '主动防御' }).map((p) => p.id), ['P29']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '钢卷尺' }).map((p) => p.id), ['P30']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '星间激光' }).map((p) => p.id), ['P31']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '鹊桥' }).map((p) => p.id), ['P32']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '探地雷达' }).map((p) => p.id), ['P33']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '防热瓦' }).map((p) => p.id), ['P34']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '史努比帽' }).map((p) => p.id), ['P35']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '航向信标' }).map((p) => p.id), ['P36']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '地感线圈' }).map((p) => p.id), ['P37']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '防盗门' }).map((p) => p.id), ['P13', 'P38']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '马蹄锁' }).map((p) => p.id), ['P39']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '风廓线' }).map((p) => p.id), ['P40']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '鸟笼' }).map((p) => p.id), ['P41']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '割草机' }).map((p) => p.id), ['P42']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '电子价签' }).map((p) => p.id), ['P43']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '铸铁井盖' }).map((p) => p.id), ['P44']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '房车' }).map((p) => p.id), ['P45']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '无人集卡' }).map((p) => p.id), ['P46']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: '芒森' }).map((p) => p.id), ['P47']);
  assert.deepEqual(filterPlatforms(LIVE_PLATFORMS, { query: 'SPN-46' }).map((p) => p.id), ['P48']);

  const p01 = LIVE_PLATFORMS[0];
  assert.equal(findHotspot(p01, null).id, 'p01-nose-aesa');
  assert.equal(findHotspot(p01, 'p01-wing-le').index, 2);
  assert.equal(findHotspot(p01, 'nonexistent').id, 'p01-nose-aesa');
});

test('Phase 2 photorealistic antenna close-up renders achieve 100% coverage across all 110 antenna families, 240 hotspots, and 48 platforms', () => {
  const entries = Object.entries(ANTENNA_CLOSEUP_RENDERS);
  assert.equal(entries.length, 110);

  for (const [kind, meta] of entries) {
    assert.ok(meta.image.startsWith('../assets/platforms/closeups/'), `Unexpected image path for ${kind}`);
    const diskPath = meta.image.replace(/^\.\.\//, '');
    assert.ok(fs.existsSync(diskPath), `Missing closeup render on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size >= 50000, `Closeup render too small (${stat.size} B): ${diskPath}`);
    assert.ok(meta.titleZh.length >= 6, `Short titleZh on ${kind}`);
    assert.ok(meta.captionZh.length >= 15, `Short captionZh on ${kind}`);
    assert.deepEqual(getAntennaCloseupRender(kind), meta);
  }

  assert.equal(getAntennaCloseupRender('nonexistent_kind'), null);

  const prog = getCloseupRenderProgress(LIVE_PLATFORMS);
  assert.equal(prog.renderedKinds, 110);
  assert.equal(prog.platformSpecificOverrides, Object.keys(HOTSPOT_CLOSEUP_OVERRIDES).length);
  assert.equal(prog.matchedOverrides, prog.platformSpecificOverrides);
  assert.equal(prog.totalUniqueAssets, 110 + prog.platformSpecificOverrides);
  assert.equal(prog.totalUniqueKinds, 110);
  assert.equal(prog.totalHotspots, 240);
  assert.equal(prog.renderedHotspots, 240);
  assert.equal(prog.totalPlatforms, 48);
  assert.equal(prog.coveredPlatforms, 48, `Expected 48/48 covered platforms, got ${prog.coveredPlatforms}`);
});

test('platform-specific hotspot cutaway overrides provide distinct hardware renders from shared family defaults', () => {
  const hotspotMap = new Map();
  for (const p of LIVE_PLATFORMS) {
    for (const h of p.hotspots) hotspotMap.set(h.id, h);
  }

  const overrideEntries = Object.entries(HOTSPOT_CLOSEUP_OVERRIDES);
  assert.ok(overrideEntries.length >= 16, `Expected >=16 platform-specific overrides, got ${overrideEntries.length}`);

  for (const [hotspotId, meta] of overrideEntries) {
    const hotspot = hotspotMap.get(hotspotId);
    assert.ok(hotspot, `Override hotspotId not found in LIVE_PLATFORMS: ${hotspotId}`);
    assert.equal(meta.baseKind, hotspot.schematicKind, `baseKind mismatch on ${hotspotId}`);
    assert.ok(meta.image.startsWith('../assets/platforms/closeups/'), `Unexpected override image path for ${hotspotId}`);
    const diskPath = meta.image.replace(/^\.\.\//, '');
    assert.ok(fs.existsSync(diskPath), `Missing override closeup render on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size >= 50000, `Override closeup render too small (${stat.size} B): ${diskPath}`);
    assert.ok(meta.titleZh.length >= 6, `Short titleZh on override ${hotspotId}`);
    assert.ok(meta.captionZh.length >= 20, `Short captionZh on override ${hotspotId}`);

    const familyDefault = getAntennaCloseupRender(hotspot.schematicKind);
    const resolved = getAntennaCloseupRender(hotspot.schematicKind, hotspotId);
    assert.ok(resolved && resolved.isPlatformSpecific, `Expected isPlatformSpecific=true for ${hotspotId}`);
    assert.notEqual(
      resolved.image,
      familyDefault.image,
      `Override image for ${hotspotId} must differ from shared family default ${hotspot.schematicKind}`
    );
  }

  // Verify user-highlighted cross-platform distinctness pairs explicitly
  assert.notEqual(
    getAntennaCloseupRender('mmwave_aip', 'p04-mmwave-aip').image,
    getAntennaCloseupRender('mmwave_aip', 'p09-visor-60g').image
  );
  assert.notEqual(
    getAntennaCloseupRender('das_ufo_cone', 'p18-ufo-ceiling').image,
    getAntennaCloseupRender('das_ufo_cone', 'p29-uav-link').image
  );
  assert.notEqual(
    getAntennaCloseupRender('wearable_textile', 'p30-fabric-patch').image,
    getAntennaCloseupRender('wearable_textile', 'p35-dcm-telemetry').image
  );
  assert.notEqual(
    getAntennaCloseupRender('gnss_mushroom', 'p02-gnss-timing').image,
    getAntennaCloseupRender('gnss_mushroom', 'p47-gnss-patch').image
  );
  assert.notEqual(
    getAntennaCloseupRender('airliner_blade_vhf', 'p20-spine-blades').image,
    getAntennaCloseupRender('airliner_blade_vhf', 'p17-roof-5gr').image
  );
  assert.notEqual(
    getAntennaCloseupRender('mimo_aau', 'p02-5g-aau').image,
    getAntennaCloseupRender('mimo_aau', 'p25-gondola-relay').image
  );
  assert.notEqual(
    getAntennaCloseupRender('car_sharkfin', 'p16-sharkfin').image,
    getAntennaCloseupRender('car_sharkfin', 'p46-agv-5g').image
  );
  assert.notEqual(
    getAntennaCloseupRender('nfc_coil', 'p04-back-nfc').image,
    getAntennaCloseupRender('nfc_coil', 'p35-wrist-cuff').image
  );
  assert.notEqual(
    getAntennaCloseupRender('sector_panel', 'p02-4g-panel').image,
    getAntennaCloseupRender('sector_panel', 'p19-fm-bay').image
  );
  // Batch 41 newly completed distinct hotspot pairs
  assert.notEqual(
    getAntennaCloseupRender('frame_slot', 'p04-top-frame').image,
    getAntennaCloseupRender('frame_slot', 'p04-bottom-lowband').image
  );
  assert.notEqual(
    getAntennaCloseupRender('watch_bezel_loop', 'p07-bezel-loop').image,
    getAntennaCloseupRender('watch_bezel_loop', 'p07-gnss-dual').image
  );
  assert.notEqual(
    getAntennaCloseupRender('microwave_choke_door', 'p14-door-mesh').image,
    getAntennaCloseupRender('microwave_choke_door', 'p14-door-choke').image
  );
  assert.notEqual(
    getAntennaCloseupRender('uhf_rfid_tag', 'p15-uhf-dipole').image,
    getAntennaCloseupRender('uhf_rfid_tag', 'p15-uhf-tmatch').image
  );
  assert.notEqual(
    getAntennaCloseupRender('weather_radome_dish', 'p40-doppler-dish').image,
    getAntennaCloseupRender('weather_radome_dish', 'p40-geodesic-radome').image
  );
});

test('Spectrum band & polarization classifier covers all 240 live hotspots across every RF band', () => {
  assert.ok(extractFrequenciesMHz('13.56 MHz NFC').includes(13.56));
  assert.ok(extractFrequenciesMHz('76 – 81 GHz 毫米波').some((f) => f >= 76000 && f <= 81000));
  assert.ok(extractFrequenciesMHz('125 kHz 胎压').some((f) => Math.abs(f - 0.125) < 1e-6));

  const allItems = querySpectrumHotspots(LIVE_PLATFORMS);
  assert.equal(allItems.length, 240);
  for (const item of allItems) {
    assert.ok(item.bands.length >= 1, `No band classified for ${item.hotspot.id}`);
    assert.ok(item.pols.length >= 1, `No polarization classified for ${item.hotspot.id}`);
  }

  const bandCounts = getSpectrumBandCounts(LIVE_PLATFORMS);
  assert.equal(bandCounts.all, 240);
  for (const band of SPECTRUM_BANDS) {
    if (band.id === 'all') continue;
    assert.ok(bandCounts[band.id] >= 10, `Expected >=10 hotspots in band ${band.id}, got ${bandCounts[band.id]}`);
  }

  const mmwAuto = querySpectrumHotspots(LIVE_PLATFORMS, { bandId: 'k_ka_mmw', query: '77 GHz' });
  assert.ok(mmwAuto.length >= 3);
  assert.ok(mmwAuto.every((x) => x.bands.includes('k_ka_mmw')));

  const circ = querySpectrumHotspots(LIVE_PLATFORMS, { polId: 'circular' });
  assert.ok(circ.length >= 20);
  assert.ok(POLARIZATION_FILTERS.length === 5);
});

test('Platform side-by-side comparator validates all curated pairs and computes spectrum overlap', () => {
  const byId = new Map(LIVE_PLATFORMS.map((p) => [p.id, p]));
  assert.ok(CURATED_COMPARE_PAIRS.length >= 6);
  for (const pair of CURATED_COMPARE_PAIRS) {
    const pA = byId.get(pair.a);
    const pB = byId.get(pair.b);
    assert.ok(pA && pB, `Curated pair ${pair.id} references missing platform`);
    const cmp = buildPlatformComparison(pA, pB);
    assert.equal(cmp.bandMatrix.length, 6);
    assert.ok(cmp.bandCountA >= 1 && cmp.bandCountB >= 1);
  }

  const phoneVsAwacs = buildPlatformComparison(byId.get('P04'), byId.get('P21'));
  assert.ok(phoneVsAwacs.sharedBands.length >= 1);
});

test('X-Ray scanner split clamp, closeup magnifier origin, and Antenna Detective scoring work accurately', () => {
  assert.equal(clampSplitPercent(-10), 4);
  assert.equal(clampSplitPercent(120), 96);
  assert.equal(clampSplitPercent('bad'), 54);
  assert.equal(clampSplitPercent(42.34), 42.3);

  assert.deepEqual(computeZoomOrigin(150, 100, { left: 100, top: 50, width: 200, height: 100 }), {
    xPct: 25,
    yPct: 50,
  });

  // Deterministic RNG deck generation with unique platforms
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const deck = createDetectiveDeck(LIVE_PLATFORMS, { count: 5, rng });
  assert.equal(deck.length, 5);
  assert.equal(new Set(deck.map((d) => d.platform.id)).size, 5);
  assert.ok(deck.every((d) => d.clue.antennaName && d.clue.hint));

  const target = { x: 50, y: 50 };
  assert.equal(evaluateDetectiveGuess(target, 51, 51).tier, 'bullseye');
  assert.equal(evaluateDetectiveGuess(target, 51, 51).points, 100);
  assert.equal(evaluateDetectiveGuess(target, 58, 55).tier, 'close');
  assert.equal(evaluateDetectiveGuess(target, 58, 55).points, 60);
  assert.equal(evaluateDetectiveGuess(target, 10, 10).tier, 'miss');
  assert.equal(evaluateDetectiveGuess(target, 10, 10).points, 0);

  // Storage round-trip
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, v),
  };
  assert.equal(loadDetectiveStats(mockStorage).bestScore, 0);
  saveDetectiveStats(mockStorage, {
    bestScore: 420,
    bestStreak: 4,
    gamesPlayed: 2,
    totalHits: 8,
    totalQuestions: 10,
  });
  assert.equal(loadDetectiveStats(mockStorage).bestScore, 420);
  assert.equal(loadDetectiveStats(mockStorage).bestStreak, 4);
});

test('computeCutawayOverlayLayout keeps all 5 cutaway portholes in-bounds and non-overlapping across all 48 platforms', () => {
  for (const p of LIVE_PLATFORMS) {
    const layout = computeCutawayOverlayLayout(p.hotspots);
    assert.equal(layout.length, 5, `Expected 5 layout nodes on ${p.id}`);
    for (const n of layout) {
      assert.ok(n.cx >= 8.5 && n.cx <= 91.5, `cx out of safe bounds on ${p.id}/${n.id}: ${n.cx}`);
      assert.ok(n.cy >= 20.5 && n.cy <= 86.5, `cy out of safe bounds on ${p.id}/${n.id}: ${n.cy}`);
    }
    for (let i = 0; i < layout.length; i++) {
      for (let j = i + 1; j < layout.length; j++) {
        const a = layout[i];
        const b = layout[j];
        const overlapX = Math.abs(a.cx - b.cx) < 14.4;
        const overlapY = Math.abs(a.cy - b.cy) < 23.0;
        assert.ok(
          !(overlapX && overlapY),
          `Cutaway porthole overlap on ${p.id} between #${a.index}(${a.cx},${a.cy}) and #${b.index}(${b.cx},${b.cy})`
        );
      }
    }
  }
});
test('Feature 5: reverse exhibit-to-platform index, deep-link codec, and engineering dossier builders work accurately', () => {
  const rev = buildExhibitPlatformIndex(LIVE_PLATFORMS);
  assert.ok(rev.size >= 100, `Expected >=100 exhibits with reverse platform links, got ${rev.size}`);
  const ex066 = rev.get('066');
  assert.ok(Array.isArray(ex066) && ex066.length >= 20, 'NO.066 should link to >=20 real-world placements');
  assert.ok(ex066.every((s) => s.platformId && s.hotspotId && s.platformImage && s.zoneName));

  // Deep-link round-trips
  assert.deepEqual(parsePlatformDeepLink('#platforms'), {
    isPlatforms: true,
    platformId: null,
    hotspotId: null,
    viewMode: null,
  });
  assert.deepEqual(parsePlatformDeepLink('#platforms/P16/p16-sharkfin?mode=scan'), {
    isPlatforms: true,
    platformId: 'P16',
    hotspotId: 'p16-sharkfin',
    viewMode: 'scan',
  });
  assert.deepEqual(parsePlatformDeepLink('#066'), {
    isPlatforms: false,
    platformId: null,
    hotspotId: null,
    viewMode: null,
  });
  assert.equal(
    buildPlatformDeepLink({ platformId: 'P16', hotspotId: 'p16-sharkfin', viewMode: 'scan' }),
    '#platforms/P16/p16-sharkfin?mode=scan'
  );
  assert.equal(
    buildPlatformDeepLink({ platformId: 'P16', hotspotId: 'p16-sharkfin', viewMode: 'xray' }),
    '#platforms/P16/p16-sharkfin'
  );

  // Dossier Markdown & HTML export
  const p16 = LIVE_PLATFORMS.find((p) => p.id === 'P16');
  const mdFull = buildPlatformDossierMarkdown(p16, '地面基建与现代交通');
  assert.ok(mdFull.includes('P16') && mdFull.includes('全机隐藏天线清单') && mdFull.includes(p16.hotspots[0].antennaName));
  const mdSpot = buildPlatformDossierMarkdown(p16, '地面基建与现代交通', p16.hotspots[0]);
  assert.ok(mdSpot.includes('工作频段') && mdSpot.includes(p16.hotspots[0].zoneName));

  const html = buildPlatformDossierHtml(p16, '地面基建与现代交通');
  assert.ok(html.startsWith('<!doctype html>') && html.includes('P16') && html.includes(p16.hotspots[4].antennaName));
});
