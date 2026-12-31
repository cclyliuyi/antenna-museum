import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LIVE_PLATFORMS, PLATFORM_DOMAINS } from '../assets/previews/platform-xray-data.js';
import {
  CURATED_TOURS,
  resolveTourStops,
  PLATFORM_DIMENSIONS_MM,
  formatPhysicalLength,
  formatFreqLabel,
  computeWavelengthScale,
  computeWavelengthMarkerLayout,
  PROPAGATION_OBSTACLES,
  CURATED_LINK_SCENARIOS,
  extractTypicalGainDbi,
  computeObstacleLossDb,
  computeLinkBudget,
  inferHotspotBeamSpec,
  renderPlatformBeamOverlaySvg,
  NOTEBOOK_STORAGE_KEY,
  createEmptyNotebook,
  loadFieldNotebook,
  saveFieldNotebook,
  markHotspotExplored,
  markTourCompleted,
  toggleBookmark,
  updateBookmarkNote,
  computeExplorationProgress,
  buildStudyHandbookHtml,
  getFeaturedSpotlightPlatforms,
  computeTourProgress,
  renderLinkPropagationDiagramSvg,
} from '../assets/previews/platform-xray-labs.js';

describe('Upgrade 1 — Curated Guided Tours', () => {
  it('resolves every single stop in all 6 curated tours against LIVE_PLATFORMS', () => {
    assert.equal(CURATED_TOURS.length, 6);
    let totalStops = 0;
    for (const tour of CURATED_TOURS) {
      const resolved = resolveTourStops(tour, LIVE_PLATFORMS);
      assert.equal(
        resolved.length,
        tour.stops.length,
        `Tour ${tour.id} had unresolvable platform/hotspot references`
      );
      for (let i = 0; i < resolved.length; i++) {
        const stop = resolved[i];
        assert.equal(stop.step, i + 1);
        assert.equal(stop.total, tour.stops.length);
        assert.equal(stop.platform.id, tour.stops[i].platformId);
        assert.equal(stop.hotspot.id, tour.stops[i].hotspotId);
        assert.ok(stop.storyZh.length > 15, `Tour ${tour.id} stop ${i + 1} needs narrative text`);
      }
      totalStops += resolved.length;
    }
    assert.ok(totalStops >= 35, `Expected at least 35 curated stops, got ${totalStops}`);
  });
});

describe('Upgrade 2 — Physical Wavelength (λ/2) vs. Platform Scale Ruler', () => {
  it('has real physical dimension metadata for every single one of the 48 live platforms', () => {
    assert.equal(LIVE_PLATFORMS.length, 48);
    for (const p of LIVE_PLATFORMS) {
      const dim = PLATFORM_DIMENSIONS_MM[p.id];
      assert.ok(dim, `Missing PLATFORM_DIMENSIONS_MM entry for ${p.id}`);
      assert.ok(dim.lengthMm > 0, `Invalid lengthMm for ${p.id}`);
      assert.ok(dim.labelZh.length > 2, `Invalid labelZh for ${p.id}`);
    }
  });

  it('computes valid logarithmic ruler coordinates and physical regimes across all 48 platforms (240 hotspots)', () => {
    for (const p of LIVE_PLATFORMS) {
      const scale = computeWavelengthScale(p);
      assert.ok(scale, `Null scale for ${p.id}`);
      assert.equal(scale.items.length, 5, `${p.id} should have 5 hotspot wavelength items`);
      assert.ok(scale.platformPct >= 2 && scale.platformPct <= 98);
      assert.ok(scale.ticks.length >= 2);
      for (const item of scale.items) {
        assert.ok(item.halfWaveMm > 0);
        assert.ok(item.pct >= 2 && item.pct <= 98);
        assert.ok(['small', 'resonant', 'large'].includes(item.regimeId));
      }
    }

    // Sanity check smartphone P04: 700 MHz low-band λ/2 (~21.4 cm) > 16 cm phone -> electrically small
    const p04 = LIVE_PLATFORMS.find((p) => p.id === 'P04');
    const s04 = computeWavelengthScale(p04);
    const lowBand = s04.items.find((it) => it.hotspotId === 'p04-bottom-lowband');
    assert.equal(lowBand.regimeId, 'small');
    assert.ok(lowBand.halfWaveMm > 180 && lowBand.halfWaveMm < 240);

    // Optical / THz link sanity check (P31 Starlink optical ISL: 193 THz / 1550 nm)
    const p31 = LIVE_PLATFORMS.find((p) => p.id === 'P31');
    const s31 = computeWavelengthScale(p31);
    const laserIsl = s31.items.find((it) => it.hotspotId === 'p31-laser-isl');
    assert.equal(laserIsl.isOptical, true);
    assert.equal(laserIsl.freqLabel, '193 THz (红外光)');
    assert.equal(laserIsl.halfWaveLabel, '775 nm (光波)');
    assert.ok(laserIsl.halfWaveMm < 0.001);
    // Ensure RF hotspots on P31 are still spread nicely across the ruler
    const kuArray = s31.items.find((it) => it.hotspotId === 'p31-nadir-dra');
    assert.ok(kuArray.pct > 20, `Expected P31 Ku array to stay clear of optical pin, got ${kuArray.pct}`);

    // Formatting sanity checks
    assert.equal(formatPhysicalLength(5.4), '5.4 mm');
    assert.equal(formatPhysicalLength(160), '16 cm');
    assert.equal(formatPhysicalLength(155000), '155 m');
    assert.equal(formatFreqLabel(3500), '3.50 GHz');
    assert.equal(formatFreqLabel(700), '700 MHz');
    assert.equal(formatFreqLabel(0.125), '125 kHz');
  });

  it('lays out λ/2 markers into two collision-free lanes across all 48 platforms including 2.4 GHz clusters', () => {
    for (const p of LIVE_PLATFORMS) {
      const scale = computeWavelengthScale(p);
      const layout = computeWavelengthMarkerLayout(scale.items);
      assert.equal(layout.length, 5);
      for (const item of layout) {
        assert.ok(item.drawPct >= 4 && item.drawPct <= 96, `${p.id} ${item.hotspotId} out of bounds: ${item.drawPct}`);
        assert.ok(item.lane === 0 || item.lane === 1);
      }
      for (const lane of [0, 1]) {
        const laneItems = layout.filter((it) => it.lane === lane).sort((a, b) => a.drawPct - b.drawPct);
        for (let i = 1; i < laneItems.length; i++) {
          const gap = laneItems[i].drawPct - laneItems[i - 1].drawPct;
          assert.ok(
            gap >= 4.5,
            `${p.id} lane ${lane} markers collided (${laneItems[i - 1].hotspotId} & ${laneItems[i].hotspotId}, gap=${gap.toFixed(2)}%)`
          );
        }
      }
    }
    // Specifically check P08 (TWS earbuds with three 2.4 GHz antennas)
    const p08 = LIVE_PLATFORMS.find((p) => p.id === 'P08');
    const p08Layout = computeWavelengthMarkerLayout(computeWavelengthScale(p08).items);
    const lanesUsed = new Set(p08Layout.map((it) => it.lane));
    assert.equal(lanesUsed.size, 2, 'P08 clustered 2.4 GHz markers must stagger across both lanes');
  });
});

describe('Upgrade 3 — Cross-Platform Friis Link Budget & Attenuation Sandbox', () => {
  it('validates all 6 curated link scenarios against real LIVE_PLATFORMS and hotspots', () => {
    const pMap = new Map(LIVE_PLATFORMS.map((p) => [p.id, p]));
    assert.equal(CURATED_LINK_SCENARIOS.length, 6);
    for (const sc of CURATED_LINK_SCENARIOS) {
      const txP = pMap.get(sc.txPlatformId);
      const rxP = pMap.get(sc.rxPlatformId);
      assert.ok(txP, `Missing txPlatform ${sc.txPlatformId} in ${sc.id}`);
      assert.ok(rxP, `Missing rxPlatform ${sc.rxPlatformId} in ${sc.id}`);
      assert.ok(txP.hotspots.some((h) => h.id === sc.txHotspotId), `Missing txHotspot ${sc.txHotspotId}`);
      assert.ok(rxP.hotspots.some((h) => h.id === sc.rxHotspotId), `Missing rxHotspot ${sc.rxHotspotId}`);
    }
  });

  it('computes exact Friis Free-Space Path Loss and frequency-dependent rain/wall attenuation', () => {
    // Standard check: f = 1000 MHz, d = 1 km -> FSPL = 32.44 + 60 + 0 = 92.44 dB (~92.4)
    const b1 = computeLinkBudget({
      freqMHz: 1000,
      distanceKm: 1.0,
      txPowerDbm: 20,
      txGainDbi: 10,
      rxGainDbi: 0,
      obstacleId: 'los',
      miscLossDb: 0,
      rxSensitivityDbm: -80,
    });
    assert.equal(b1.fsplDb, 92.4);
    assert.equal(b1.eirpDbm, 30);
    assert.equal(b1.rxPowerDbm, -62.4);
    assert.equal(b1.linkMarginDb, 17.6);
    assert.equal(b1.statusId, 'healthy');

    // Heavy rain attenuation must increase sharply from 1 GHz to 28 GHz
    const rainLow = computeObstacleLossDb('rain', 1000);
    const rainHigh = computeObstacleLossDb('rain', 28000);
    assert.ok(rainHigh > rainLow + 15, `Expected heavy rain loss to jump at 28 GHz (${rainLow} -> ${rainHigh})`);

    // Broken link check
    const broken = computeLinkBudget({
      freqMHz: 28000,
      distanceKm: 100,
      txPowerDbm: 10,
      txGainDbi: 5,
      rxGainDbi: 0,
      obstacleId: 'concrete',
      miscLossDb: 2,
      rxSensitivityDbm: -90,
    });
    assert.equal(broken.statusId, 'broken');
    assert.ok(broken.linkMarginDb < 0);

    // Gain parser check
    assert.equal(extractTypicalGainDbi('24–26 dBi 高增益定向'), 25);
    assert.equal(extractTypicalGainDbi('-4 dBi 电小耳塞'), -4);
    assert.equal(extractTypicalGainDbi('近场磁耦非辐射'), -12);
    assert.equal(PROPAGATION_OBSTACLES.length, 7);

    // Calibrated LEO rain-fade demonstration: healthy in LOS, degrades to marginal in heavy rain
    const pMap = new Map(LIVE_PLATFORMS.map((p) => [p.id, p]));
    const leo = CURATED_LINK_SCENARIOS.find((s) => s.id === 'leo-rv-dish');
    const leoTxG = extractTypicalGainDbi(pMap.get(leo.txPlatformId).hotspots.find((h) => h.id === leo.txHotspotId).gainTypical);
    const leoRxG = extractTypicalGainDbi(pMap.get(leo.rxPlatformId).hotspots.find((h) => h.id === leo.rxHotspotId).gainTypical);
    const leoLos = computeLinkBudget({ ...leo, txGainDbi: leoTxG, rxGainDbi: leoRxG, obstacleId: 'los' });
    const leoRain = computeLinkBudget({ ...leo, txGainDbi: leoTxG, rxGainDbi: leoRxG, obstacleId: 'rain' });
    assert.equal(leoLos.statusId, 'healthy');
    assert.equal(leoRain.statusId, 'marginal');

    // Sub-MHz VLF submarine support (15 kHz)
    const vlf = computeLinkBudget({
      freqMHz: 0.015,
      distanceKm: 500,
      txPowerDbm: 70,
      txGainDbi: 0,
      rxGainDbi: -10,
      obstacleId: 'los',
      miscLossDb: 6,
      rxSensitivityDbm: -115,
    });
    assert.equal(vlf.freqMHz, 0.015);
    assert.ok(Number.isFinite(vlf.fsplDb) && vlf.fsplDb > 40 && vlf.fsplDb < 60);
  });
});

describe('Upgrade 4 — Beam Coverage & EM Blind-Spot SVG Overlay', () => {
  it('infers physically meaningful beam patterns and renders undistorted 16:9 SVG for all 48 platforms', () => {
    const seenPatterns = new Set();
    for (const p of LIVE_PLATFORMS) {
      for (const h of p.hotspots) {
        const spec = inferHotspotBeamSpec(h);
        seenPatterns.add(spec.pattern);
        assert.ok(spec.labelZh.length > 3);
        assert.ok(spec.radius > 0);
      }
      const svg = renderPlatformBeamOverlaySvg(p, p.hotspots[0].id);
      assert.ok(svg.includes('viewBox="0 0 160 90"'));
      assert.ok(svg.includes(`data-beam-hotspot="${p.hotspots[0].id}"`));
    }
    assert.equal(seenPatterns.size, 4, 'All 4 beam pattern categories should be represented across 48 platforms');
  });

  it('correctly classifies slotted-waveguide radars, choke-ring GNSS, omni collinears, and LDS consumer antennas without regex collisions', () => {
    const getSpec = (pid, hid) => {
      const p = LIVE_PLATFORMS.find((x) => x.id === pid);
      const h = p.hotspots.find((x) => x.id === hid);
      assert.ok(h, `Missing hotspot ${pid}/${hid}`);
      return inferHotspotBeamSpec(h);
    };

    // Slotted-waveguide radars must be narrow_cone (not nearfield_aura due to '波导')
    assert.equal(getSpec('P20', 'p20-nose-weather').pattern, 'narrow_cone');
    assert.equal(getSpec('P21', 'p21-rotodome-radar').pattern, 'narrow_cone');
    assert.equal(getSpec('P21', 'p21-nose-weather').pattern, 'narrow_cone');
    assert.equal(getSpec('P24', 'p24-mast-longbow').pattern, 'narrow_cone');
    assert.equal(getSpec('P26', 'p26-xband-crossbar').pattern, 'narrow_cone');

    // Filtered & choke-ring GNSS/RTK patches must be sector_fan (not nearfield_aura due to '波导'/'扼流')
    assert.equal(getSpec('P26', 'p26-gnss-epirb').pattern, 'sector_fan');
    assert.equal(getSpec('P27', 'p27-mast-gnss').pattern, 'sector_fan');
    assert.equal(getSpec('P31', 'p31-zenith-gnss').pattern, 'sector_fan');
    assert.equal(getSpec('P42', 'p42-mower-rtk').pattern, 'sector_fan');
    assert.equal(getSpec('P46', 'p46-tractor-rtk').pattern, 'sector_fan');

    // Omnidirectional high-gain collinears & DVOR omni beacon must be omni_ring (not narrow_cone)
    assert.equal(getSpec('P05', 'p05-cone-5g6g').pattern, 'omni_ring');
    assert.equal(getSpec('P26', 'p26-vhf-ais').pattern, 'omni_ring');
    assert.equal(getSpec('P36', 'p36-dvor-ring').pattern, 'omni_ring');
    assert.equal(getSpec('P45', 'p45-rear-whip').pattern, 'omni_ring');
    assert.equal(getSpec('P46', 'p46-agv-5g').pattern, 'omni_ring');

    // LDS consumer antennas must NOT match '激光' -> narrow_cone
    assert.notEqual(getSpec('P04', 'p04-top-uwb-lds').pattern, 'narrow_cone');
    assert.notEqual(getSpec('P07', 'p07-crown-lds').pattern, 'narrow_cone');
    assert.notEqual(getSpec('P08', 'p08-stem-lds').pattern, 'narrow_cone');

    // Genuine NFC/Qi coils and microwave choke door seal remain nearfield_aura
    assert.equal(getSpec('P04', 'p04-back-nfc-qi').pattern, 'nearfield_aura');
    assert.equal(getSpec('P07', 'p07-back-nfc').pattern, 'nearfield_aura');
    assert.equal(getSpec('P14', 'p14-door-choke').pattern, 'nearfield_aura');
  });
});

describe('Exhibition Spotlight, Tour Progress & Link Propagation SVG Diagram', () => {
  it('resolves curated spotlight platforms, computes per-tour progress, and renders valid RF propagation SVG for all 7 obstacles', () => {
    const spotlights = getFeaturedSpotlightPlatforms(LIVE_PLATFORMS);
    assert.equal(spotlights.length, 6);
    for (const item of spotlights) {
      assert.ok(item.platform && item.platform.hotspots.length === 5);
      assert.ok(item.headlineZh.length > 10);
    }

    const tour = CURATED_TOURS[0];
    let nb = createEmptyNotebook();
    nb = markHotspotExplored(nb, tour.stops[0].platformId, tour.stops[0].hotspotId);
    nb = markHotspotExplored(nb, tour.stops[1].platformId, tour.stops[1].hotspotId);
    const prog = computeTourProgress(tour, nb);
    assert.equal(prog.exploredStops, 2);
    assert.equal(prog.totalStops, tour.stops.length);
    assert.equal(prog.isDone, false);
    assert.ok(prog.pct > 0 && prog.pct < 100);

    nb = markTourCompleted(nb, tour.id);
    assert.equal(computeTourProgress(tour, nb).isDone, true);
    assert.equal(computeTourProgress(tour, nb).pct, 100);

    const p31 = LIVE_PLATFORMS.find((p) => p.id === 'P31');
    const p45 = LIVE_PLATFORMS.find((p) => p.id === 'P45');
    for (const ob of PROPAGATION_OBSTACLES) {
      const budget = computeLinkBudget({
        freqMHz: 11700,
        distanceKm: 550,
        txPowerDbm: 16,
        txGainDbi: 36,
        rxGainDbi: 34.5,
        obstacleId: ob.id,
        rxSensitivityDbm: -105,
      });
      const svg = renderLinkPropagationDiagramSvg({
        txPlatform: p31,
        rxPlatform: p45,
        txGainDbi: 36,
        rxGainDbi: 34.5,
        obstacleId: ob.id,
        budget,
      });
      assert.ok(svg.includes('data-testid="link-propagation-svg"'));
      assert.ok(svg.includes('P31') && svg.includes('P45'));
    }
  });
});

describe('Upgrade 5 — Personal Exploration Atlas & Field Study Notebook', () => {
  it('tracks visited platforms/hotspots, tours, bookmarks, notes, localStorage persistence, and HTML handbook export', () => {
    const mem = new Map();
    const mockStorage = {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
    };

    let nb = createEmptyNotebook();
    nb = markHotspotExplored(nb, 'P04', 'p04-bottom-lowband');
    nb = markHotspotExplored(nb, 'P04', 'p04-mmwave-aip');
    nb = markHotspotExplored(nb, 'P04', 'p04-mmwave-aip'); // idempotent
    assert.deepEqual(nb.visitedPlatforms, ['P04']);
    assert.equal(nb.visitedHotspots.length, 2);

    nb = markTourCompleted(nb, 'daily-invisible');
    assert.deepEqual(nb.completedTours, ['daily-invisible']);

    const bmRes = toggleBookmark(nb, {
      key: 'hotspot:P04:p04-bottom-lowband',
      kind: 'hotspot',
      platformId: 'P04',
      hotspotId: 'p04-bottom-lowband',
      titleZh: 'P04 · 智能手机 — 底部钛框低频天线',
      subtitleZh: '700–960 MHz',
    });
    assert.equal(bmRes.saved, true);
    nb = updateBookmarkNote(bmRes.notebook, 'hotspot:P04:p04-bottom-lowband', '利用整机边框特征模破局 <script>xss</script>');

    assert.equal(saveFieldNotebook(mockStorage, nb), true);
    assert.ok(mem.has(NOTEBOOK_STORAGE_KEY));

    const reloaded = loadFieldNotebook(mockStorage);
    assert.deepEqual(reloaded.visitedPlatforms, ['P04']);
    assert.equal(reloaded.bookmarks.length, 1);
    assert.ok(reloaded.bookmarks[0].note.includes('特征模'));

    const prog = computeExplorationProgress(reloaded, LIVE_PLATFORMS, PLATFORM_DOMAINS);
    assert.equal(prog.visitedPlatformsCount, 1);
    assert.equal(prog.totalPlatforms, 48);
    assert.equal(prog.visitedHotspotsCount, 2);
    assert.equal(prog.totalHotspots, 240);
    assert.equal(prog.byDomain.length, 7);

    const html = buildStudyHandbookHtml(reloaded, LIVE_PLATFORMS, PLATFORM_DOMAINS);
    assert.ok(html.includes('个人射频探索图鉴与学习手册'));
    assert.ok(html.includes('P04 · 智能手机'));
    assert.ok(!html.includes('<script>xss</script>'), 'User notes must be HTML-escaped in exported handbook');
    assert.ok(html.includes('&lt;script&gt;xss&lt;/script&gt;'));
  });
});
