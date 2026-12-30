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
});


