import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  isDryGainText,
  isDryBeamText,
  isAuditNote,
  cleanInlineMath,
  formatGainBeamLine,
  applyMuseumCuration,
  MUSEUM_CURATIONS,
  FALLBACK_PLATFORMS,
} from '../assets/previews/museum-curation.js';

function loadAll179Exhibits() {
  const code = fs.readFileSync('assets/index-BeTY16-a.js', 'utf8');
  const start = code.lastIndexOf('var ', code.indexOf('review28'));
  const end = code.indexOf('var di=new Set(ui.map', 680000);
  const slice = code.slice(start, end);

  const records = [];
  const reactStub = new Proxy(function () {}, { get: () => () => ({}) });
  const baseCtx = {
    b: [], S: [], T: [], O: [], A: [], M: [], ee: [], N: [], P: [],
    v: reactStub, G: reactStub,
    __applyMuseumCuration: (e, _b, t) => {
      applyMuseumCuration(e, _b, t);
      records.push({ id: e.id, base: _b, ov: t || null, final: { ...e } });
    },
    Object, Array, Set, Map, Math, Number, String, Boolean, RegExp, JSON,
  };
  for (let attempt = 0; attempt < 25; attempt++) {
    records.length = 0;
    try {
      vm.runInNewContext(slice, { ...baseCtx });
      break;
    } catch (err) {
      const m = err.message.match(/^(\w+) is not defined$/);
      if (m) {
        baseCtx[m[1]] = [];
        continue;
      }
      throw err;
    }
  }
  return records;
}

test('isDryGainText detects dry audit placeholders and accepts quantitative gain', () => {
  assert.equal(isDryGainText('只比较归一化响应'), true);
  assert.equal(isDryGainText('仅给归一化场幅'), true);
  assert.equal(isDryGainText('图 14 给出归一化辐射功率'), true);
  assert.equal(isDryGainText(''), true);
  assert.equal(isDryGainText('7 – 16 dBi（3 至 15 单元）'), false);
  assert.equal(isDryGainText('2.15 dBi'), false);
  assert.equal(isDryGainText('1.76 dBi（方向性系数 D = 1.5）'), false);
});

test('isDryBeamText detects dry placeholders and accepts real beamwidths', () => {
  assert.equal(isDryBeamText('见交互切面及图版说明'), true);
  assert.equal(isDryBeamText('自由空间切面见图 25'), true);
  assert.equal(isDryBeamText('没有全空间实测波束宽度'), true);
  assert.equal(isDryBeamText('E 面 35° – 55° · H 面 40° – 65°'), false);
  assert.equal(isDryBeamText('E 面 78° · H 面 360° 全向'), false);
});

test('isAuditNote flags negative/audit disclaimers and accepts meaningful curatorial praise', () => {
  assert.equal(isAuditNote('安装杆与外部馈线没有进入计算。需要现场测量才能判断。'), true);
  assert.equal(isAuditNote('仅凭跟踪阵照片不能推出单副的轴比、增益和端口匹配。'), true);
  assert.equal(isAuditNote('模型省略高次模，不能用来预测高频主瓣分裂。'), true);
  assert.equal(
    isAuditNote('由 John D. Kraus 于 1946 年偶然发现。一根绕成 1λ 周长的铜管天然兼具 1.7:1 宽带纯阻匹配。'),
    false
  );
});

test('formatGainBeamLine avoids duplicate prefixes and cleanInlineMath preserves KaTeX $...$', () => {
  assert.equal(
    formatGainBeamLine('7 – 16 dBi', 'E 面 35° – 55°'),
    '增益 7 – 16 dBi · E 面 35° – 55°'
  );
  assert.equal(
    formatGainBeamLine('增益 12 dBi', '波束宽度 30°'),
    '增益 12 dBi · 波束宽度 30°'
  );
  assert.equal(
    formatGainBeamLine('2.15 dBi', '78°'),
    '增益 2.15 dBi · 波束宽度 78°'
  );
  assert.equal(cleanInlineMath('波数 $k$ 与波长 $\\lambda$'), '波数 $k$ 与波长 $\\lambda$');
});

test('applyMuseumCuration blocks audit overrides from polluting clean curatorial notes', () => {
  const base = {
    id: '010',
    freqBand: 'UHF / S 波段',
    electricalSize: '周长约 1λ',
    polarization: '圆极化',
    patternShape: '端射铅笔波束',
    gainTypical: '10 – 15 dBi',
    beamwidth: '30° – 50°',
    impedance: '约 140 Ω',
    radiationMechanism: '行波轴向模辐射',
    platforms: ['深空与卫星跟踪站'],
    curatorialNote: '由 John D. Kraus 于 1946 年偶然发现。一根绕成 1λ 周长的铜管天然兼具宽带与圆极化。',
  };
  const override = {
    gainTypical: '只比较归一化响应',
    beamwidth: '见交互切面及图版说明',
    curatorialNote: '仅凭跟踪阵照片不能推出单副的轴比、增益和端口匹配。',
  };
  const merged = { ...base, ...override };
  applyMuseumCuration(merged, base, override);

  assert.equal(merged.gainTypical, '10 – 15 dBi');
  assert.equal(merged.beamwidth, '30° – 50°');
  assert.ok(merged.curatorialNote.includes('John D. Kraus'));
  assert.ok(!merged.curatorialNote.includes('仅凭跟踪阵照片'), 'Audit disclaimer must not pollute curatorialNote');
  assert.ok(merged.curatorialStoryTitle.includes('1946'));
});

test('full 223-exhibit audit: zero audit curatorialNotes, zero dry gain/beam, zero empty platforms, zero unbalanced $', () => {
  const records = loadAll179Exhibits();
  assert.equal(records.length, 223, 'Expected all 223 exhibits');

  const auditNotes = records.filter((r) => isAuditNote(r.final.curatorialNote));
  assert.deepEqual(
    auditNotes.map((r) => `${r.id}:${r.final.curatorialNote}`),
    [],
    'Every exhibit curatorialNote must be free of negative/audit disclaimers'
  );

  const dryGains = records.filter((r) => isDryGainText(r.final.gainTypical));
  assert.deepEqual(
    dryGains.map((r) => `${r.id}:${r.final.gainTypical}`),
    [],
    'Every exhibit gainTypical must be quantitative or physically meaningful'
  );

  const dryBeams = records.filter((r) => isDryBeamText(r.final.beamwidth));
  assert.deepEqual(
    dryBeams.map((r) => `${r.id}:${r.final.beamwidth}`),
    [],
    'Every exhibit beamwidth must be physically meaningful'
  );

  const emptyPlatforms = records.filter((r) => !Array.isArray(r.final.platforms) || r.final.platforms.length === 0);
  assert.equal(emptyPlatforms.length, 0, 'Every exhibit must have populated platforms');

  for (const r of records) {
    for (const k of [
      'freqBand',
      'electricalSize',
      'polarization',
      'patternShape',
      'gainTypical',
      'beamwidth',
      'impedance',
      'radiationMechanism',
      'curatorialNote',
      'curatorialStory',
    ]) {
      const v = r.final[k];
      if (typeof v !== 'string') continue;
      const dollars = (v.match(/\$/g) || []).length;
      assert.equal(dollars % 2, 0, `Unbalanced $ delimiter in exhibit ${r.id}.${k}: ${v}`);
    }
  }
});

test('subject alignment for previously mismatched exhibits and new exhibits 180-185', () => {
  const byId = Object.fromEntries(loadAll179Exhibits().map((r) => [r.id, r.final]));

  assert.ok(byId['103'].curatorialStory.includes('AlN') || byId['103'].curatorialStory.includes('声波'));
  assert.ok(byId['109'].curatorialStory.includes('漏泄同轴') && byId['109'].platforms.some((p) => p.includes('隧道')));
  assert.ok(byId['147'].curatorialStory.includes('YIG') && byId['147'].curatorialStory.includes('自旋'));
  assert.ok(byId['155'].curatorialStory.includes('飞秒激光') && byId['155'].platforms.some((p) => p.includes('等离子体丝')));
  assert.ok(byId['160'].curatorialStory.includes('奇异点') && byId['160'].platforms.some((p) => p.includes('压力')));
  assert.ok(byId['161'].curatorialStory.includes('HAARP') && byId['161'].curatorialStory.includes('极光'));
  assert.ok(byId['169'].curatorialStory.includes('金纳米') && byId['169'].curatorialNote.includes('金纳米网'));
  assert.ok(!byId['010'].curatorialNote.includes('不能推出'));
  // New exhibits 180-185
  assert.ok(byId['180'].curatorialStory.includes('LTCC') && byId['180'].nameZh.includes('陶瓷'));
  assert.ok(byId['181'].curatorialStory.includes('ThinKom') && byId['181'].nameZh.includes('VICTS'));
  assert.ok(byId['182'].curatorialStory.includes('MarCO') && byId['182'].nameZh.includes('火星'));
  assert.ok(byId['183'].curatorialStory.includes('吴大峻') && byId['183'].nameZh.includes('探地雷达'));
  assert.ok(byId['184'].curatorialStory.includes('Auston') && byId['184'].nameZh.includes('光电导'));
  assert.ok(byId['185'].curatorialStory.includes('STAR-RIS') && byId['185'].nameZh.includes('透反一体'));
  // New / replaced exhibits: 175-179, 190, 195, 197, 209-211 (classic + ionospheric tether VLF)
  assert.ok(byId['175'].curatorialStory.includes('BWG') && byId['175'].nameZh.includes('波束波导'));
  assert.ok(byId['176'].curatorialStory.includes('Mills') && byId['176'].nameZh.includes('米尔斯十字架'));
  assert.ok(byId['177'].curatorialStory.includes('ELF') && byId['177'].nameZh.includes('接地偶极子'));
  assert.ok(byId['178'].curatorialStory.includes('ATA 23-11') && byId['178'].nameZh.includes('尾翼切口'));
  assert.ok(byId['179'].curatorialStory.includes('ESPAR') && byId['179'].nameZh.includes('电控寄生阵'));
  assert.ok(byId['186'].curatorialStory.includes('Van Atta') && byId['186'].nameZh.includes('范阿塔'));
  assert.ok(byId['187'].curatorialStory.includes('Carl E. Baum') && byId['187'].nameZh.includes('IRA'));
  assert.ok(byId['188'].curatorialStory.includes('Steven R. Best') && byId['188'].nameZh.includes('球面折叠'));
  assert.ok(byId['189'].curatorialStory.includes('Quevedo-Teruel') && byId['189'].nameZh.includes('测地线透镜'));
  assert.ok(byId['190'].curatorialStory.includes('John Huang') && byId['190'].nameZh.includes('序贯旋转'));
  assert.ok(byId['191'].curatorialStory.includes('APL Photonics') && byId['191'].nameZh.includes('甜甜圈'));
  assert.ok(byId['192'].curatorialStory.includes('Pillbox') && byId['192'].nameZh.includes('药盒'));
  assert.ok(byId['193'].curatorialStory.includes('John D. Kraus') && byId['193'].nameZh.includes('火山烟雾'));
  assert.ok(byId['194'].curatorialStory.includes('Kildal') && byId['194'].nameZh.includes('间隙波导'));
  assert.ok(byId['195'].curatorialStory.includes('Eleven') && byId['195'].nameZh.includes('十一馈源'));
  assert.ok(byId['196'].curatorialStory.includes('Rogers') && byId['196'].nameZh.includes('力学屈曲'));
  assert.ok(byId['197'].curatorialStory.includes('Moxon') && byId['197'].nameZh.includes('莫克森'));
  assert.ok(byId['198'].curatorialStory.includes('Hayes') && byId['198'].nameZh.includes('鸟笼'));
  assert.ok(byId['199'].curatorialStory.includes('Kock') && byId['199'].nameZh.includes('凹透镜'));
  assert.ok(byId['200'].curatorialStory.includes('Alford') && byId['200'].nameZh.includes('阿尔福德'));
  assert.ok(byId['201'].curatorialStory.includes('COMSAT') && byId['201'].nameZh.includes('环面'));
  assert.ok(byId['202'].curatorialStory.includes('Goubau') && byId['202'].nameZh.includes('古鲍'));
  assert.ok(byId['203'].curatorialStory.includes('Munson') && byId['203'].nameZh.includes('环绕'));
  assert.ok(byId['204'].curatorialStory.includes('浮动金属扼流') && byId['204'].nameZh.includes('消融'));
  assert.ok(byId['205'].curatorialStory.includes('Sperry') && byId['205'].nameZh.includes('穹顶'));
  assert.ok(byId['206'].curatorialStory.includes('Hannan') && byId['206'].nameZh.includes('扭转极化'));
  assert.ok(byId['207'].curatorialStory.includes('Simon') && byId['207'].nameZh.includes('雪茄'));
  assert.ok(byId['208'].curatorialStory.includes('PeriScope') && byId['208'].nameZh.includes('随钻测井'));
  assert.ok(byId['209'].curatorialStory.includes('Boyer') && byId['209'].nameZh.includes('DDRR'));
  assert.ok(byId['210'].curatorialStory.includes('Beggerow') && byId['210'].nameZh.includes('J 型'));
  assert.ok(byId['211'].curatorialStory.includes('Storey') && byId['211'].nameZh.includes('哨声波'));
  assert.ok(byId['212'].curatorialStory.includes('Alexanderson') && byId['212'].nameZh.includes('多调谐'));
  assert.ok(byId['213'].curatorialStory.includes('CHIME') && byId['213'].nameZh.includes('抛物柱面'));
  assert.ok(byId['214'].curatorialStory.includes('Clarence') && byId['214'].nameZh.includes('立方方框'));
  assert.ok(byId['215'].curatorialStory.includes('Jansky') && byId['215'].nameZh.includes('布鲁斯'));
  assert.ok(byId['216'].curatorialStory.includes('Vlasov') && byId['216'].nameZh.includes('弗拉索夫'));
  assert.ok(byId['217'].curatorialStory.includes('Ziolkowski') && byId['217'].nameZh.includes('惠更斯源'));
  assert.ok(byId['218'].curatorialStory.includes('RATAN-600') && byId['218'].nameZh.includes('变轮廓'));
  assert.ok(byId['219'].curatorialStory.includes('Hexbeam') && byId['219'].nameZh.includes('六边形'));
  assert.ok(byId['220'].curatorialStory.includes('T2FD') && byId['220'].nameZh.includes('倾斜端接'));
  assert.ok(byId['221'].curatorialStory.includes('Pylon') && byId['221'].nameZh.includes('槽式圆柱'));
  assert.ok(byId['222'].curatorialStory.includes('Alvarez') && byId['222'].nameZh.includes('变宽波导'));
  assert.ok(byId['223'].curatorialStory.includes('Antonik') && byId['223'].nameZh.includes('频率分集'));

  // Verify the 8 removed redundant/conceptual exhibits are completely gone
  const allNames = Object.values(byId).map((x) => x.nameZh).join(' | ');
  for (const banned of ['流体天线', '可移动合成孔径', '电子皮肤', '流体连续口径', '波计算超表面', '堆叠智能超表面', '无磁时空调制', '谷霍尔边界态']) {
    assert.ok(!allNames.includes(banned), `Removed exhibit title should not remain: ${banned}`);
  }
});

test('bundle wraps __MuseumArchiveSection and default observation block in KaTeX ew wrapper', () => {
  const bundle = fs.readFileSync('assets/index-BeTY16-a.js', 'utf8');
  assert.ok(bundle.startsWith('import{applyMuseumCuration as __applyMuseumCuration'));
  assert.ok(bundle.includes('__applyMuseumCuration(e,_b,t)'));
  assert.ok(
    bundle.includes('function __MuseumArchiveSection({exhibit:e,kRange:r,lambdaRange:i,kRef:a,isNearField:o}){let s=e.platforms??[],c=!o?__formatGainBeamLine(e.gainTypical,e.beamwidth):``;return(0,G.jsx)(ew,{children:'),
    '__MuseumArchiveSection must wrap its returned DOM tree in KaTeX wrapper ew'
  );
  assert.ok(
    bundle.includes('O&&C&&(0,G.jsx)(ew,{children:(0,G.jsxs)(`div`,{className:`r26info mb-4`'),
    'Default panel O&&C block must wrap in KaTeX wrapper ew'
  );
  const archCalls = bundle.match(/\(0,G\.jsx\)\(__MuseumArchiveSection,/g) || [];
  assert.equal(archCalls.length, 5, 'Expected all 5 panel renderers (uO, rL, wG, eq, default) to use __MuseumArchiveSection');
});

test('all 52 post-171 exhibits (NO.172–NO.223) have verified literature citations and locally cached reference images', async () => {
  const { EXHIBIT_REFS_172_208, EXHIBIT_EXTRA_REFS_172_208 } = await import('../assets/previews/exhibit-refs-172-208.js');
  const bundle = fs.readFileSync('assets/index-BeTY16-a.js', 'utf8');
  assert.ok(bundle.includes('...__EXHIBIT_REFS_172_208}'), 'Bundle must merge EXHIBIT_REFS_172_208 into lq');
  assert.ok(bundle.includes('tq={...__EXHIBIT_EXTRA_REFS_172_208,'), 'Bundle must merge EXHIBIT_EXTRA_REFS_172_208 into tq');
  assert.ok(bundle.includes('结构对照'), 'Bundle must expose side-by-side 结构对照 mode for NO.172+');
  assert.ok(bundle.includes('真实发明与原理对照：'), 'Bundle must display explicit real-invention provenance note');
  assert.ok(bundle.includes('FIG C · 文献实拍 / 原型结构对照（真实发明印证）'), 'Bundle must label FIG C as real published prototype proof');

  for (let id = 172; id <= 223; id++) {
    const key = String(id);
    const ref = EXHIBIT_REFS_172_208[key];
    assert.ok(ref, `Missing EXHIBIT_REFS_172_208 entry for NO.${key}`);
    assert.ok(typeof ref.title === 'string' && ref.title.length > 12, `Title too short for NO.${key}`);
    assert.ok(ref.url.startsWith('https://'), `Primary URL must be HTTPS for NO.${key}`);
    assert.ok(ref.refImage === `../assets/refs/ref_${key}.jpg`, `Unexpected refImage path for NO.${key}`);
    assert.ok(typeof ref.refSource === 'string' && ref.refSource.length > 10, `Missing refSource for NO.${key}`);
    assert.ok(typeof ref.refCaption === 'string' && ref.refCaption.length > 30, `Missing refCaption for NO.${key}`);
    assert.ok(!ref.refCaption.includes('**'), `Raw markdown ** not allowed in refCaption for NO.${key}`);
    assert.equal((ref.refCaption.match(/\$/g) || []).length % 2, 0, `Unbalanced $ in refCaption for NO.${key}`);

    const diskPath = `assets/refs/ref_${key}.jpg`;
    assert.ok(fs.existsSync(diskPath), `Missing local reference image on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size >= 10000, `Reference image too small (${stat.size} B): ${diskPath}`);

    const extras = EXHIBIT_EXTRA_REFS_172_208[key];
    assert.ok(Array.isArray(extras) && extras.length >= 1, `Missing extra literature citations for NO.${key}`);
    for (const [label, url] of extras) {
      assert.ok(typeof label === 'string' && label.includes(' · '), `Extra citation label missing tag for NO.${key}: ${label}`);
      assert.ok(typeof url === 'string' && url.startsWith('https://'), `Extra citation URL invalid for NO.${key}: ${url}`);
    }
  }
});

test('all 52 post-171 exhibits (NO.172–NO.223) have default radiation pattern cuts and S2 analytical models', () => {
  const defaultsJs = fs.readFileSync('assets/defaults-Cf-1mAbo.js', 'utf8');
  const bundle = fs.readFileSync('assets/index-BeTY16-a.js', 'utf8');
  const s2Start = bundle.indexOf('function S2(');
  const s2End = bundle.indexOf('function C2(', s2Start);
  const s2Body = bundle.slice(s2Start, s2End);

  for (let id = 172; id <= 223; id++) {
    const key = String(id);
    assert.ok(
      defaultsJs.includes(`n===\`${key}\``),
      `Missing defaultCuts analytical branch for NO.${key} in assets/defaults-Cf-1mAbo.js`
    );
    assert.ok(
      defaultsJs.includes(`${id}:\``),
      `Missing operating-condition label for NO.${key} in assets/defaults-Cf-1mAbo.js`
    );
    const exIdx = bundle.indexOf(`{"id":"${key}",`);
    assert.ok(exIdx !== -1, `Exhibit JSON not found for NO.${key}`);
    const km = /"schematic":\{"kind":"([^"]+)"/.exec(bundle.slice(exIdx, exIdx + 4000));
    assert.ok(km, `Missing schematic.kind for NO.${key}`);
    assert.ok(
      s2Body.includes(`case\`${km[1]}\``),
      `Missing S2 analytical pattern branch for NO.${key} (kind=${km[1]})`
    );
  }
});

