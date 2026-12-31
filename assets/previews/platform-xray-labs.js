// Pure domain & RF physics engine for Platform X-Ray Wing Upgrades 1–5 (zero DOM dependencies):
// - Upgrade 1: Curated Guided Tours (6 story-driven curatorial trails across 48 platforms)
// - Upgrade 2: Platform Physical Length vs. λ/2 Wavelength Logarithmic Ruler (all 48 platforms)
// - Upgrade 3: Cross-Platform Friis Link Budget & Propagation Attenuation Sandbox
// - Upgrade 4: Platform Beam Coverage & EM Blind-Spot SVG Physics Overlay
// - Upgrade 5: Personal Exploration Atlas & Field Study Notebook (localStorage + printable handbook)

import { extractFrequenciesMHz } from './platform-xray-tools.js';

// ============================================================================
// Upgrade 1 — Curated Guided Curatorial Tours (策展主题导览路线)
// ============================================================================

export const CURATED_TOURS = [
  {
    id: 'daily-invisible',
    code: 'TOUR 01',
    titleZh: '一天中擦肩而过的 7 副隐形天线',
    subtitleZh: '从早起摸起手机、戴上耳机、刷卡进地铁，到晚间逛超市与热饭——你其实全天泡在精密的射频微宇宙里。',
    durationLabel: '约 6 分钟',
    themeLabel: '日常电磁全景',
    stops: [
      {
        platformId: 'P04',
        hotspotId: 'p04-bottom-lowband',
        storyZh: '清晨醒来刷手机：700 MHz 波长达 43 cm，远超机身长度，工程师干脆用底部钛框断点激励整部手机金属框架来辐射信号。',
      },
      {
        platformId: 'P08',
        hotspotId: 'p08-nfmi-coil',
        storyZh: '通勤戴上 TWS 耳机：人脑含水 70% 会剧烈吸收 2.4 GHz 蓝牙波，部分入耳腔内置 10.5 MHz 近场磁感应线圈直接“穿颅”同步左右耳。',
      },
      {
        platformId: 'P39',
        hotspotId: 'p39-bike-lock',
        storyZh: '扫码骑走共享单车：后叉“马蹄锁”里藏着蜂窝与双频北斗天线，精准到车身停歪 20 厘米就能识别违停。',
      },
      {
        platformId: 'P16',
        hotspotId: 'p16-front-77g',
        storyZh: '开上高架打开辅助驾驶：银色前保险杠透波漆面背后藏着 77 GHz 毫米波微带雷达阵，穿透雨雾锁定百米外急刹前车。',
      },
      {
        platformId: 'P18',
        hotspotId: 'p18-tunnel-leaky',
        storyZh: '地铁钻入地下 30 米隧道依然满格刷视频：秘密不在普通基站，而是沿隧道壁铺设数公里、每隔半米开一道斜缝的漏泄同轴电缆。',
      },
      {
        platformId: 'P38',
        hotspotId: 'p38-rfid-well',
        storyZh: '下班去优衣库把整筐衣服倒进凹槽 1 秒结账：金属屏蔽槽底暗藏近场 UHF 读写盘，能量被精准锁在槽内防误扫隔壁顾客。',
      },
      {
        platformId: 'P14',
        hotspotId: 'p14-door-choke',
        storyZh: '回家用微波炉热晚餐：炉门黑框里藏着一圈深度约 30.6 mm 的 λ/4 扼流槽，不靠金属硬压就把 2.45 GHz 强微波锁死在腔内。',
      },
    ],
  },
  {
    id: 'faraday-escape',
    code: 'TOUR 02',
    titleZh: '逃出金属法拉第笼的 6 种射频巧思',
    subtitleZh: '全铝机身、钛合金表壳、全钢车身与铸铁井盖全是电磁波天敌——看工程师如何用缝隙、玻璃与谐振突破屏蔽。',
    durationLabel: '约 5 分钟',
    themeLabel: '结构共形与破局',
    stops: [
      {
        platformId: 'P03',
        hotspotId: 'p03-laptop-bezel',
        storyZh: '全铝 CNC 笔记本外壳像铁盒一样严密，Wi-Fi 7 双频天线只能借道屏幕顶框 3 毫米极窄黑边与非金属透波窗逃出屏蔽。',
      },
      {
        platformId: 'P04',
        hotspotId: 'p04-top-frame',
        storyZh: '智能手机直接把金属边框切成多段，用几道不起眼的塑料注塑断点把“屏蔽外壳”反客为主改造成高效多频辐射体。',
      },
      {
        platformId: 'P07',
        hotspotId: 'p07-bezel-loop',
        storyZh: '智能手表表盘仅 45 mm 且紧贴手腕，工程师沿钛合金圆表圈开出微米级绝缘缝，让整圈金属表壳充当环形蜂窝天线。',
      },
      {
        platformId: 'P16',
        hotspotId: 'p16-rear-glass',
        storyZh: '全封闭汽车金属车身阻隔收音机长波，于是后挡风玻璃上除了电热除霜线，还悄悄印入了透明导电银浆作为玻璃天线。',
      },
      {
        platformId: 'P20',
        hotspotId: 'p20-tail-hf',
        storyZh: '大型宽体客机跨洋短波波长达数十米，铝制机身无法拖长线，便在十米高的垂直尾翼前缘开出隐藏凹槽激励整片垂尾共振。',
      },
      {
        platformId: 'P44',
        hotspotId: 'p44-water-manhole',
        storyZh: '埋在马路厚重铸铁井盖与积水下的智能水表，依靠高穿透 850 MHz NB-IoT 贴顶抗失谐柱状天线，挤出缝隙将读数传回城里。',
      },
    ],
  },
  {
    id: 'body-water',
    code: 'TOUR 03',
    titleZh: '贴着 70% 含水人体：可穿戴与体内的射频突围',
    subtitleZh: '人体组织的高介电常数与损耗是射频设计的终极考场——从耳廓、手腕、太空服到吞进腹中的胶囊内镜。',
    durationLabel: '约 5 分钟',
    themeLabel: '生物电磁与穿戴',
    stops: [
      {
        platformId: 'P08',
        hotspotId: 'p08-stem-lds',
        storyZh: '单只 5 克的 TWS 耳机在细长耳机柄外弧内壁激光雕铜（LDS）立体倒 F 天线，尽量远离耳道皮肤以换取宝贵的辐射效率。',
      },
      {
        platformId: 'P07',
        hotspotId: 'p07-gnss-dual',
        storyZh: '智能手表在表壳上缘与表耳净空区嵌入 L1 + L5 双频环耦天线，即使跑步摆臂紧贴湿润皮肤也能锁住高楼林立间的卫星轨迹。',
      },
      {
        platformId: 'P09',
        hotspotId: 'p09-visor-60g',
        storyZh: 'VR/AR 头显面罩边角藏着 60 GHz 毫米波阵列，既要给双目 4K 画面提供千兆低时延串流，又要严格背向大脑控制比吸收率（SAR）。',
      },
      {
        platformId: 'P35',
        hotspotId: 'p35-plss-patch',
        storyZh: '舱外航天服被视为最小载人飞船：生命保障背包顶缘齐平嵌装三联 S/UHF 共形贴片，避免宇航员出舱作业时钩挂断裂。',
      },
      {
        platformId: 'P41',
        hotspotId: 'p41-mri-birdcage',
        storyZh: '医院核磁共振（MRI）不是用辐射波通信，而是靠腔内精密铜排“鸟笼线圈”在 63.87 MHz 激发均匀圆极化射频磁场“看穿”大脑。',
      },
      {
        platformId: 'P41',
        hotspotId: 'p41-capsule-helix',
        storyZh: '吞进肚里的药丸无线胶囊内镜，将微缩共形螺旋天线贴在生物相容外壳内壁，于 402 MHz 医疗频段穿透腹壁回传高清肠胃影像。',
      },
    ],
  },
  {
    id: 'mmwave-frontiers',
    code: 'TOUR 04',
    titleZh: '毫米波前沿：防撞、穿衣安检与无感看护',
    subtitleZh: '当波长缩短到 3–12 毫米，天线小如指甲却能织出厘米级三维雷达点云，悄然重塑通信、家居与自动驾驶。',
    durationLabel: '约 5 分钟',
    themeLabel: '24 – 81 GHz 毫米波',
    stops: [
      {
        platformId: 'P04',
        hotspotId: 'p04-mmwave-aip',
        storyZh: '旗舰手机右侧透波小窗内藏 28 GHz 封装天线（AiP），把 4 个毫米波贴片与移相芯片直接合封在火柴头大小的模组里。',
      },
      {
        platformId: 'P13',
        hotspotId: 'p13-ac-60g',
        storyZh: '无感智能空调与跌倒看护雷达用 60 GHz 毫米波感知胸腔微米级呼吸起伏，既不拍隐私照片，也能在老人跌倒时瞬间告警。',
      },
      {
        platformId: 'P42',
        hotspotId: 'p42-vac-radar',
        storyZh: '扫地机器人黑色亮面防撞条后藏着 60 GHz 穿透雷达，不靠光学镜片就能在漆黑床底避开数据线与地毯边缘。',
      },
      {
        platformId: 'P41',
        hotspotId: 'p41-mmwave-scanner',
        storyZh: '机场安检舱里高速旋转的 24–30 GHz 毫米波线性收发阵，轻松穿透棉麻衣物却在皮肤表面反射，零电离辐射完成全身扫描。',
      },
      {
        platformId: 'P16',
        hotspotId: 'p16-front-77g',
        storyZh: '车规 77 GHz 串馈微带阵列波长仅 3.9 mm，巴掌大一块高频板就能把波束锐化到几度，全天候测距测速。',
      },
      {
        platformId: 'P46',
        hotspotId: 'p46-tractor-77g',
        storyZh: '在尘土飞扬的黑土地与大雾自动化码头，无人农机与集卡同样靠 77 GHz 穿尘雷达弥补摄像头和激光雷达的雨雾短板。',
      },
    ],
  },
  {
    id: 'abyss-to-mars',
    code: 'TOUR 05',
    titleZh: '极端跨越：从百米深海到 4 亿公里火星',
    subtitleZh: '跨越 10 个数量级的频率与距离——看海水导电屏蔽、海面强多径、黑障尾焰与深空极弱信号如何被逐一驯服。',
    durationLabel: '约 6 分钟',
    themeLabel: '极端环境射频',
    stops: [
      {
        platformId: 'P28',
        hotspotId: 'p28-trailing-vlf',
        storyZh: '海水是良导体，几乎挡死一切高频波；潜艇只能在深海拖出数百米长的 3–30 kHz 甚低频拖曳天线，依靠趋肤深度接收岸基指令。',
      },
      {
        platformId: 'P06',
        hotspotId: 'p06-sband-aesa',
        storyZh: '宙斯盾驱逐舰舰桥四面倾斜八角相控阵全向凝视 360° 空域，毫秒级电扫同时追踪数百个掠海高速目标。',
      },
      {
        platformId: 'P48',
        hotspotId: 'p48-aft-spn46',
        storyZh: '航母舰岛后侧的 Ka 波段精密追踪双锅在狂风巨浪中锁死 15 公里外着舰战机，以厘米级精度引导全自动盲降着舰。',
      },
      {
        platformId: 'P47',
        hotspotId: 'p47-munson-wrap',
        storyZh: '重型运载火箭高速穿行大气层绝不能伸出鞭状杆，于是在级间段贴一圈金色 360° 环绕微带芒森带，全向回传遥测数据。',
      },
      {
        platformId: 'P31',
        hotspotId: 'p31-nadir-dra',
        storyZh: '距地 550 公里的低轨星链卫星底部铺满 Ku 波段直接辐射相控阵，以纯电子波束扫描无缝服务高速飞掠脚下的千万家庭。',
      },
      {
        platformId: 'P33',
        hotspotId: 'p33-xband-hga',
        storyZh: '4 亿公里外的火星车顶起 X 波段高增益平面阵/抛物面，把仅几十瓦的发射功率聚成极窄铅笔波束，跨越 20 分钟光行时连回地球。',
      },
    ],
  },
  {
    id: 'hidden-city',
    code: 'TOUR 06',
    titleZh: '城市幕后：支撑现代运转的隐形射频基建',
    subtitleZh: '抬头路过的白色方板、山顶巨型白球、机场跑道红白篱笆与高速龙门架——揭开城市公共电磁防线的真实面目。',
    durationLabel: '约 5 分钟',
    themeLabel: '城市射频基建',
    stops: [
      {
        platformId: 'P02',
        hotspotId: 'p02-5g-aau',
        storyZh: '路边宏基站塔顶的白色长方块里密布 64T64R 双极化微带振子，用大规模 MIMO 实时把信号波束像探照灯一样追着手机照。',
      },
      {
        platformId: 'P19',
        hotspotId: 'p19-am-monopole',
        storyZh: '中波广播发射塔本身就是一根百米高的垂直单极天线——整座铁塔坐落在巨大陶瓷绝缘子上，以整塔身作为辐射导体。',
      },
      {
        platformId: 'P36',
        hotspotId: 'p36-ils-localizer',
        storyZh: '大雾天飞机精准对准跑道中线，全靠跑道尽头那一排红白对数周期盲降航向阵在空中织出左右分明的 90/150 Hz 引导波瓣。',
      },
      {
        platformId: 'P37',
        hotspotId: 'p37-etc-rsu',
        storyZh: '120 km/h 疾驰过高速龙门架“嘀”一声完成扣费：斜悬白板用 5.8 GHz 圆极化窄波束在 20 毫秒内完成加密交易且不串扰邻道。',
      },
      {
        platformId: 'P40',
        hotspotId: 'p40-doppler-dish',
        storyZh: '城市最高山头的白色“大足球”内藏 8.5 米双极化多普勒天气雷达大锅，靠水平/垂直双偏振回波分辨雨滴、冰雹与龙卷风。',
      },
      {
        platformId: 'P18',
        hotspotId: 'p18-elevator-lpda',
        storyZh: '全钢轿厢与混凝土电梯井道是天然屏蔽井，工程师在井道顶部倒挂高前后比对数周期定向天线，把 5G 信号像水柱般灌满整条竖井。',
      },
    ],
  },
];

export function resolveTourStops(tour, platforms) {
  if (!tour || !Array.isArray(tour.stops)) return [];
  const pMap = new Map((platforms || []).map((p) => [p.id, p]));
  const resolved = [];
  for (let i = 0; i < tour.stops.length; i++) {
    const s = tour.stops[i];
    const platform = pMap.get(s.platformId);
    if (!platform) continue;
    const hotspot = (platform.hotspots || []).find((h) => h.id === s.hotspotId) || platform.hotspots?.[0];
    if (!hotspot) continue;
    resolved.push({
      step: i + 1,
      total: tour.stops.length,
      platform,
      hotspot,
      storyZh: s.storyZh,
    });
  }
  return resolved;
}

// ============================================================================
// Upgrade 2 — Physical Wavelength (λ/2) vs. Platform Scale Ruler (48 Platforms)
// ============================================================================

export const PLATFORM_DIMENSIONS_MM = {
  P01: { lengthMm: 20000, labelZh: '机长约 20 m' },
  P02: { lengthMm: 35000, labelZh: '铁塔高约 35 m' },
  P03: { lengthMm: 315, labelZh: '机身宽约 31.5 cm' },
  P04: { lengthMm: 160, labelZh: '机身长约 16 cm' },
  P05: { lengthMm: 240, labelZh: '机身高度约 24 cm' },
  P06: { lengthMm: 155000, labelZh: '舰体全长约 155 m' },
  P07: { lengthMm: 45, labelZh: '表盘直径 4.5 cm' },
  P08: { lengthMm: 30, labelZh: '单耳长度约 3.0 cm' },
  P09: { lengthMm: 175, labelZh: '头显前幅约 17.5 cm' },
  P10: { lengthMm: 320, labelZh: '键盘长度约 32 cm' },
  P11: { lengthMm: 150, labelZh: '手持机身约 15 cm' },
  P12: { lengthMm: 1220, labelZh: '电视幅宽约 1.22 m' },
  P13: { lengthMm: 900, labelZh: '空调内机宽约 90 cm' },
  P14: { lengthMm: 480, labelZh: '炉腔宽度约 48 cm' },
  P15: { lengthMm: 85, labelZh: '标准卡长 8.5 cm' },
  P16: { lengthMm: 4750, labelZh: '整车长度约 4.75 m' },
  P17: { lengthMm: 25000, labelZh: '单节车厢长约 25 m' },
  P18: { lengthMm: 30000, labelZh: '单段井道/隧道约 30 m' },
  P19: { lengthMm: 180000, labelZh: '发射塔高约 180 m' },
  P20: { lengthMm: 63700, labelZh: '机长约 63.7 m' },
  P21: { lengthMm: 46600, labelZh: '机长约 46.6 m' },
  P22: { lengthMm: 11000, labelZh: '机身长约 11 m' },
  P23: { lengthMm: 380, labelZh: '机臂轴距约 38 cm' },
  P24: { lengthMm: 17500, labelZh: '机身全长约 17.5 m' },
  P25: { lengthMm: 65000, labelZh: '囊体长度约 65 m' },
  P26: { lengthMm: 280000, labelZh: '船体全长约 280 m' },
  P27: { lengthMm: 8500, labelZh: '艇体全长约 8.5 m' },
  P28: { lengthMm: 110000, labelZh: '艇体全长约 110 m' },
  P29: { lengthMm: 9800, labelZh: '车体全长约 9.8 m' },
  P30: { lengthMm: 1750, labelZh: '单兵身高约 1.75 m' },
  P31: { lengthMm: 3200, labelZh: '星体展幅约 3.2 m' },
  P32: { lengthMm: 4200, labelZh: '主伞面口径 4.2 m' },
  P33: { lengthMm: 3000, labelZh: '车体全长约 3.0 m' },
  P34: { lengthMm: 37000, labelZh: '舱段跨度约 37 m' },
  P35: { lengthMm: 1850, labelZh: '航天服高约 1.85 m' },
  P36: { lengthMm: 45000, labelZh: '盲降阵宽约 45 m' },
  P37: { lengthMm: 18000, labelZh: '龙门架跨度约 18 m' },
  P38: { lengthMm: 1600, labelZh: '防盗门高约 1.6 m' },
  P39: { lengthMm: 1750, labelZh: '整车长度约 1.75 m' },
  P40: { lengthMm: 12000, labelZh: '雷达球罩直径 12 m' },
  P41: { lengthMm: 2200, labelZh: '安检/MRI 舱高约 2.2 m' },
  P42: { lengthMm: 350, labelZh: '扫地机直径 35 cm' },
  P43: { lengthMm: 32, labelZh: '防丢器直径 3.2 cm' },
  P44: { lengthMm: 700, labelZh: '井盖直径约 70 cm' },
  P45: { lengthMm: 5900, labelZh: '房车全长约 5.9 m' },
  P46: { lengthMm: 5200, labelZh: '拖拉机长约 5.2 m' },
  P47: { lengthMm: 57000, labelZh: '箭体总高约 57 m' },
  P48: { lengthMm: 333000, labelZh: '航母全长约 333 m' },
};

export function formatPhysicalLength(mm) {
  if (!Number.isFinite(mm) || mm <= 0) return '—';
  if (mm >= 1000000) return `${(mm / 1000000).toFixed(1)} km`;
  if (mm >= 1000) {
    const m = mm / 1000;
    return m >= 100 ? `${Math.round(m)} m` : `${m.toFixed(1)} m`;
  }
  if (mm >= 10) {
    const cm = mm / 10;
    return cm >= 10 ? `${Math.round(cm)} cm` : `${cm.toFixed(1)} cm`;
  }
  return mm >= 1 ? `${mm.toFixed(1)} mm` : `${mm.toFixed(2)} mm`;
}

export function formatFreqLabel(fMHz) {
  if (!Number.isFinite(fMHz) || fMHz <= 0) return '—';
  if (fMHz >= 1000) return `${(fMHz / 1000).toFixed(fMHz >= 10000 ? 1 : 2)} GHz`;
  if (fMHz >= 1) return `${fMHz >= 100 ? Math.round(fMHz) : fMHz.toFixed(1)} MHz`;
  return `${Math.round(fMHz * 1000)} kHz`;
}

/**
 * Compute logarithmic physical ruler positions comparing a platform's actual length against
 * the free-space half-wavelength (λ/2 = c / 2f) of each of its 5 hidden antennas.
 */
export function computeWavelengthScale(platform) {
  if (!platform) return null;
  const dim = PLATFORM_DIMENSIONS_MM[platform.id] || { lengthMm: 1000, labelZh: '平台尺寸约 1.0 m' };
  const platformMm = dim.lengthMm;

  const rawItems = (platform.hotspots || []).map((h) => {
    const text = `${h.freqBand || ''} ${h.antennaName || ''}`;
    const isOptical = /\bTHz\b|1550\s*nm|红外激光|光通信|光学天线/i.test(text);
    if (isOptical) {
      return {
        hotspotId: h.id,
        index: h.index,
        antennaName: h.antennaName,
        zoneName: h.zoneName,
        isOptical: true,
        primaryMHz: 193000000, // 193 THz (1550 nm)
        freqLabel: '193 THz (红外光)',
        halfWaveMm: 0.000775,
        halfWaveLabel: '775 nm (光波)',
        ratio: 0,
        regimeId: 'large',
        regimeLabel: '光波段 · 极窄激光束',
        insightZh:
          '工作于 1550 nm 近红外光波段，波长比微波短 4 个数量级，厘米级光学望远镜即可汇聚出微弧度级超窄星间光束。',
      };
    }

    const freqs = extractFrequenciesMHz(text);
    const rfFreqs = freqs.filter((f) => f > 0 && f <= 300000);
    const primaryMHz = rfFreqs.length > 0 ? rfFreqs[0] : 2450;
    // c = 299,792,458 m/s -> λ/2 in mm = 149,896.229 / fMHz
    const halfWaveMm = 149896.229 / primaryMHz;
    const ratio = halfWaveMm / platformMm;
    let regimeId = 'resonant';
    let regimeLabel = '尺度相当 · 谐振黄金区';
    let insightZh = '半波长与整机局部结构相当，可直接布设标准贴片/偶极子或缝隙谐振单元。';
    if (ratio > 0.85) {
      regimeId = 'small';
      regimeLabel = '电小受限 · 借机身/磁耦';
      insightZh = '半波长接近甚至远超平台自身尺度，必须借整机金属壳体特征模、加感线圈或近场磁耦破局。';
    } else if (ratio < 0.08) {
      regimeId = 'large';
      regimeLabel = '电大充裕 · 可排阵列/大口径';
      insightZh = '半波长远小于平台尺寸，可在局域窗口轻松排布多单元相控阵或高增益定向天线。';
    }
    return {
      hotspotId: h.id,
      index: h.index,
      antennaName: h.antennaName,
      zoneName: h.zoneName,
      isOptical: false,
      primaryMHz,
      freqLabel: formatFreqLabel(primaryMHz),
      halfWaveMm,
      halfWaveLabel: formatPhysicalLength(halfWaveMm),
      ratio: Math.round(ratio * 1000) / 1000,
      regimeId,
      regimeLabel,
      insightZh,
    };
  });

  // Compute logarithmic span from RF items + platform length (optical pins cleanly at far-left edge)
  const rfVals = [platformMm, ...rawItems.filter((it) => !it.isOptical).map((it) => it.halfWaveMm)];
  const minLog = Math.floor(Math.log10(Math.max(0.5, Math.min(...rfVals) * 0.45)));
  const maxLog = Math.ceil(Math.log10(Math.max(...rfVals) * 2.2));
  const span = Math.max(1.5, maxLog - minLog);
  const toPct = (mm) => {
    const lg = Math.log10(Math.max(0.1, mm));
    return Math.round(Math.max(3, Math.min(97, ((lg - minLog) / span) * 100)) * 10) / 10;
  };

  const ticks = [];
  for (let exp = minLog; exp <= maxLog; exp++) {
    const mm = Math.pow(10, exp);
    ticks.push({
      mm,
      pct: toPct(mm),
      label: formatPhysicalLength(mm),
    });
  }

  return {
    platformId: platform.id,
    platformLengthMm: platformMm,
    platformLengthLabel: dim.labelZh,
    platformPct: toPct(platformMm),
    ticks,
    items: rawItems.map((it) => ({
      ...it,
      pct: it.isOptical ? 3.5 : toPct(it.halfWaveMm),
    })),
  };
}

/**
 * Deterministic 2-lane collision-free horizontal marker layout for the λ/2 scale ruler.
 * Guarantees every pair of markers in the same lane stays >= minSameLaneGap apart and
 * every pair across opposite lanes stays >= minCrossGap apart, clamped to [4, 96].
 */
export function computeWavelengthMarkerLayout(items, { minSameLaneGap = 5.6, minCrossGap = 2.6 } = {}) {
  const sorted = (items || [])
    .map((it) => ({ ...it, drawPct: Math.max(4, Math.min(96, Number(it.pct) || 50)), lane: 0 }))
    .sort((a, b) => a.pct - b.pct || a.index - b.index);

  // Assign alternating lanes whenever items sit close together
  const laneLastX = [-100, -100];
  let prevX = -100;
  for (const cur of sorted) {
    // Pick the lane whose previous marker is furthest left (least congested)
    const gap0 = cur.drawPct - laneLastX[0];
    const gap1 = cur.drawPct - laneLastX[1];
    const chosenLane = gap0 >= minSameLaneGap ? 0 : gap1 >= minSameLaneGap ? 1 : gap0 >= gap1 ? 0 : 1;
    cur.lane = chosenLane;

    const minAllowed = Math.max(laneLastX[chosenLane] + minSameLaneGap, prevX + minCrossGap);
    if (cur.drawPct < minAllowed) {
      cur.drawPct = minAllowed;
    }
    laneLastX[chosenLane] = cur.drawPct;
    prevX = cur.drawPct;
  }

  // Right-to-left clamp pass if pushed beyond 96%
  if (sorted.length > 0 && sorted[sorted.length - 1].drawPct > 96) {
    const overflow = sorted[sorted.length - 1].drawPct - 96;
    for (const cur of sorted) {
      cur.drawPct = Math.max(4, cur.drawPct - overflow);
    }
    // Re-enforce monotonic spacing left-to-right within [4, 96]
    const lastByLane = [-100, -100];
    for (const cur of sorted) {
      const need = lastByLane[cur.lane] + minSameLaneGap;
      if (cur.drawPct < need) cur.drawPct = Math.min(96, need);
      lastByLane[cur.lane] = cur.drawPct;
    }
  }

  return sorted.map((it) => ({
    ...it,
    drawPct: Math.round(it.drawPct * 10) / 10,
  }));
}

// ============================================================================
// Upgrade 3 — Cross-Platform Link Budget & Propagation Attenuation Sandbox
// ============================================================================

export const PROPAGATION_OBSTACLES = [
  { id: 'los', labelZh: '晴空自由空间视距 (LOS)', baseLossDb: 0, freqSlopeDbPer10GHz: 0, noteZh: '无建筑与气象遮挡，纯 Friis 自由空间扩散损耗' },
  { id: 'brick', labelZh: '普通砖墙 / 玻璃幕墙穿透', baseLossDb: 10, freqSlopeDbPer10GHz: 2.5, noteZh: '典型室内外单层墙体穿透，高频毫米波衰减加剧' },
  { id: 'concrete', labelZh: '钢筋混凝土承重墙 / 地库', baseLossDb: 18, freqSlopeDbPer10GHz: 5, noteZh: '多层混凝土与钢筋网格形成强吸收与反射损耗' },
  { id: 'body', labelZh: '人体头部 / 躯干遮挡', baseLossDb: 16, freqSlopeDbPer10GHz: 4, noteZh: '人体 70% 水分对 GHz 微波产生强烈吸收与绕射损耗' },
  { id: 'rain', labelZh: '暴雨 / 雷达罩水膜雨衰', baseLossDb: 3, freqSlopeDbPer10GHz: 8.5, noteZh: '10 GHz 以上 Ku/Ka/毫米波遇暴雨时雨滴散射衰减骤增' },
  { id: 'manhole', labelZh: '铸铁井盖 + 潮湿土层', baseLossDb: 26, freqSlopeDbPer10GHz: 7, noteZh: '地下表井金属井盖缝隙衍射 + 湿土强吸收' },
  { id: 'foliage', labelZh: '浓密树冠 / 丛林遮挡', baseLossDb: 11, freqSlopeDbPer10GHz: 3.5, noteZh: '含水枝叶造成多径散射与树冠穿透衰减' },
];

export const CURATED_LINK_SCENARIOS = [
  {
    id: '5g-macro-phone',
    labelZh: '5G 宏基站 ↔ 旗舰手机',
    txPlatformId: 'P02',
    txHotspotId: 'p02-5g-aau',
    rxPlatformId: 'P04',
    rxHotspotId: 'p04-top-frame',
    freqMHz: 3500,
    distanceKm: 2.2,
    txPowerDbm: 33,
    obstacleId: 'brick',
    rxSensitivityDbm: -102,
    noteZh: '城区 3.5 GHz Massive MIMO 单波束覆盖室内手机——若切到钢筋混凝土墙或推高至 28 GHz 毫米波，余量会急剧跌落。',
  },
  {
    id: 'leo-rv-dish',
    labelZh: '低轨卫星 ↔ 房车星链平板',
    txPlatformId: 'P31',
    txHotspotId: 'p31-nadir-dra',
    rxPlatformId: 'P45',
    rxHotspotId: 'p45-leo-dish',
    freqMHz: 11700,
    distanceKm: 550,
    txPowerDbm: 16,
    obstacleId: 'los',
    rxSensitivityDbm: -105,
    noteZh: '550 km 轨道 Ku 波段星地高速下行（符合 ITU 功率通量限值）——试试切换「暴雨雨衰」观察余量骤降为临界预警！',
  },
  {
    id: 'water-meter-nbiot',
    labelZh: '地下井盖水表 ↔ 城市基站',
    txPlatformId: 'P44',
    txHotspotId: 'p44-water-manhole',
    rxPlatformId: 'P02',
    rxHotspotId: 'p02-4g-panel',
    freqMHz: 850,
    distanceKm: 3.5,
    txPowerDbm: 23,
    obstacleId: 'manhole',
    rxSensitivityDbm: -128,
    noteZh: 'NB-IoT 靠极窄带 −128 dBm 接收灵敏度，在铸铁井盖 26 dB 深衰下仍稳定回传；若拉高频率至 3.5 GHz 会立刻大降。',
  },
  {
    id: 'airliner-atc',
    labelZh: '万米宽体客机 ↔ 机场空管塔',
    txPlatformId: 'P20',
    txHotspotId: 'p20-spine-blades',
    rxPlatformId: 'P36',
    rxHotspotId: 'p36-dvor-ring',
    freqMHz: 128,
    distanceKm: 120,
    txPowerDbm: 44,
    obstacleId: 'los',
    rxSensitivityDbm: -107,
    noteZh: 'VHF 128 MHz 波长 2.3 m，自由空间路损远低于微波，轻松覆盖百公里视距空域。',
  },
  {
    id: 'drone-fpv',
    labelZh: '航拍无人机 ↔ 地面图传终端',
    txPlatformId: 'P23',
    txHotspotId: 'p23-leg-ocusync',
    rxPlatformId: 'P04',
    rxHotspotId: 'p04-top-uwb-lds',
    freqMHz: 5800,
    distanceKm: 5.0,
    txPowerDbm: 26,
    obstacleId: 'los',
    rxSensitivityDbm: -96,
    noteZh: '5.8 GHz 视距图传一旦飞到密林或钢筋墙后，链路余量会立刻跌破门限导致断联。',
  },
  {
    id: 'phone-tws-head',
    labelZh: '手机口袋 ↔ TWS 蓝牙耳机',
    txPlatformId: 'P04',
    txHotspotId: 'p04-top-uwb-lds',
    rxPlatformId: 'P08',
    rxHotspotId: 'p08-stem-lds',
    freqMHz: 2440,
    distanceKm: 0.002,
    txPowerDbm: -4,
    obstacleId: 'body',
    rxSensitivityDbm: -92,
    noteZh: '距离虽仅 2 米，但人体躯干遮挡 + 电小耳塞负增益会瞬间吃掉 20+ dB 预算。',
  },
];

export function extractTypicalGainDbi(gainText) {
  const s = String(gainText || '');
  if (/近场|磁耦|感应|非辐射|零辐射|屏蔽/i.test(s) && !/dBi/i.test(s)) return -12;
  const normalized = s.replace(/[−–—]/g, '-');
  const rangeMatch = normalized.match(/(-?\d+(?:\.\d+)?)\s*[-~～]\s*(-?\d+(?:\.\d+)?)\s*dBi/i);
  if (rangeMatch) {
    return Math.round(((parseFloat(rangeMatch[1]) + parseFloat(rangeMatch[2])) / 2) * 10) / 10;
  }
  const singleMatch = normalized.match(/(-?\d+(?:\.\d+)?)\s*dBi/i);
  if (singleMatch) return parseFloat(singleMatch[1]);
  return 2.0;
}

export function computeObstacleLossDb(obstacleId, freqMHz) {
  const ob = PROPAGATION_OBSTACLES.find((o) => o.id === obstacleId) || PROPAGATION_OBSTACLES[0];
  const fGHz = Math.max(0.01, Number(freqMHz) / 1000);
  const extra = ob.freqSlopeDbPer10GHz * Math.min(3.5, fGHz / 10);
  return Math.round((ob.baseLossDb + extra) * 10) / 10;
}

/**
 * Exact Friis Free-Space Path Loss & Link Budget Calculator.
 * FSPL (dB) = 32.44 + 20*log10(f_MHz) + 20*log10(d_km)
 */
export function computeLinkBudget({
  freqMHz = 3500,
  distanceKm = 1.0,
  txPowerDbm = 30,
  txGainDbi = 15,
  rxGainDbi = 0,
  obstacleId = 'los',
  miscLossDb = 2.0,
  rxSensitivityDbm = -100,
} = {}) {
  const f = Math.max(0.003, Number(freqMHz) || 1000);
  const d = Math.max(0.0005, Number(distanceKm) || 0.1);
  const ptx = Number(txPowerDbm);
  const gtx = Number(txGainDbi);
  const grx = Number(rxGainDbi);
  const misc = Math.max(0, Number(miscLossDb) || 0);
  const sens = Number(rxSensitivityDbm);

  const fsplDb = 32.44 + 20 * Math.log10(f) + 20 * Math.log10(d);
  const obstacleLossDb = computeObstacleLossDb(obstacleId, f);
  const totalLossDb = fsplDb + obstacleLossDb + misc;
  const eirpDbm = ptx + gtx;
  const rxPowerDbm = eirpDbm + grx - totalLossDb;
  const linkMarginDb = rxPowerDbm - sens;

  // Solve max distance where linkMarginDb === 0
  const maxFsplDb = eirpDbm + grx - obstacleLossDb - misc - sens;
  const maxRangeKm = Math.pow(10, (maxFsplDb - 32.44 - 20 * Math.log10(f)) / 20);

  let statusId = 'healthy';
  let statusZh = '链路余量充裕 · 稳定通信';
  if (linkMarginDb < 0) {
    statusId = 'broken';
    statusZh = '信号低于灵敏度 · 链路中断';
  } else if (linkMarginDb < 10) {
    statusId = 'marginal';
    statusZh = '临界可通 · 抗衰落余量偏紧';
  }

  return {
    freqMHz: f,
    distanceKm: d,
    eirpDbm: Math.round(eirpDbm * 10) / 10,
    fsplDb: Math.round(fsplDb * 10) / 10,
    obstacleLossDb,
    miscLossDb: misc,
    totalLossDb: Math.round(totalLossDb * 10) / 10,
    rxPowerDbm: Math.round(rxPowerDbm * 10) / 10,
    rxSensitivityDbm: sens,
    linkMarginDb: Math.round(linkMarginDb * 10) / 10,
    maxRangeKm: Number.isFinite(maxRangeKm) ? Math.min(1e9, Math.max(0.0001, maxRangeKm)) : 0,
    statusId,
    statusZh,
  };
}

// ============================================================================
// Upgrade 4 — Platform Beam Coverage & EM Blind-Spot SVG Overlay
// ============================================================================

/**
 * Infer physically appropriate radiation coverage pattern & pointing direction for a hotspot.
 * Uses exact phrase boundaries to prevent substring collisions (e.g. 滤波导航 ≠ 波导, 激光雕铜 ≠ 激光通信).
 */
export function inferHotspotBeamSpec(hotspot) {
  const nameAndType = `${hotspot?.antennaName || ''} ${hotspot?.antennaType || ''}`;
  const hay = `${nameAndType} ${hotspot?.zoneName || ''} ${hotspot?.schematicKind || ''}`;
  const x = Number(hotspot?.x ?? 50);
  const y = Number(hotspot?.y ?? 50);

  // 1. High-gain narrow pencil/scanning beams (checked BEFORE near-field so slotted-waveguide radars never collide!)
  if (
    /相控阵|AESA|抛物面|卡塞格伦|星链|长弓|多普勒.*雷达|气象雷达|航海雷达|火控雷达|避碰.*雷达|测速雷达|安检.*扫描|平板缝隙阵|波导缝隙阵|开槽波导.*雷达|77\s*GHz|60\s*GHz|28\s*GHz|毫米波|星间激光|激光通信|红外激光|盲降|航向阵|下滑道|精密追踪|精密着舰|雷达圆盘|平板阵列|通道阵列|microwave_dish|leo_multibeam_dra|isl_laser_terminal|marine_slot_bar/i.test(
      nameAndType + ' ' + (hotspot?.schematicKind || '')
    ) &&
    !/MRI|鸟笼|接收相控阵表面线圈|全向信标|全向阵|共线鞭|共线全向|立体环排/i.test(nameAndType)
  ) {
    let angleDeg = (Math.atan2(y - 52, x - 50) * 180) / Math.PI;
    if (/机头|前保险杠|车头|引擎盖|前端|前缘防撞/i.test(hay)) angleDeg = x <= 50 ? 180 : 0;
    else if (/机背|车顶|天顶|顶盖|星链|抛物面|雷达罩|朝天|风廓线|圆盘/i.test(hay)) angleDeg = -90;
    else if (/机腹|腹底|对地|下视|底盘|探地/i.test(hay)) angleDeg = 90;
    return {
      pattern: 'narrow_cone',
      labelZh: '高增益窄波束 / 电扫扇区',
      angleDeg: Math.round(angleDeg),
      beamwidthDeg: /抛物面|激光|77\s*GHz|气象|精密/i.test(nameAndType) ? 28 : 44,
      radius: 30,
      color: '#F59E0B',
    };
  }

  // 2. Genuine near-field magnetic / inductive / cavity / shielding structures (strict boundaries!)
  if (
    /\b(NFC|Qi|MagSafe|NFMI|MRI|EAS|BTM)\b|近场磁耦|近场感应|磁感应|无线充|鸟笼|多单元接收相控阵表面线圈|扼流密封槽|截止波导|金属孔网|磁控管|波导馈电口|地埋式电磁感应|埋地磁钉|防盗门|一碰连|一碰传|一碰读|一碰投屏|一碰通电|应答器查询|体外磁控|近场\s*UHF\s*读写/i.test(
      nameAndType
    )
  ) {
    return {
      pattern: 'nearfield_aura',
      labelZh: '近场磁耦 / 局部感应区',
      angleDeg: 0,
      beamwidthDeg: 360,
      radius: 13,
      color: '#A855F7',
    };
  }

  // 3. Medium-gain sector / hemisphere / directional patches & GNSS zenith antennas
  if (
    /扇区|对数周期|八木|\b(GNSS|RTK|ETC|UWB)\b|北斗|陶瓷贴片|蘑菇头|微带贴片|共形贴片|腔背缝隙|定向|槽缝|gnss_mushroom|sector_panel|lpda/i.test(
      nameAndType + ' ' + (hotspot?.schematicKind || '')
    ) &&
    !/圆筒全向阵|全向\/多扇区/i.test(nameAndType)
  ) {
    let angleDeg = (Math.atan2(y - 52, x - 50) * 180) / Math.PI;
    if (/顶|天|北斗|GNSS|RTK|蘑菇/i.test(hay)) angleDeg = -90;
    return {
      pattern: 'sector_fan',
      labelZh: '中增益定向 / 半球覆盖',
      angleDeg: Math.round(angleDeg),
      beamwidthDeg: 95,
      radius: 23,
      color: '#0D9488',
    };
  }

  // 4. Default omnidirectional (whip, blade, dipole, sharkfin, loop, frame slot, LDS IFA, helix)
  return {
    pattern: 'omni_ring',
    labelZh: '全向 / 360° 水平覆盖',
    angleDeg: 0,
    beamwidthDeg: 360,
    radius: 19,
    color: '#0EA5E9',
  };
}

function polarPt(cx, cy, rX, rY, deg) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: Math.round((cx + rX * Math.cos(rad)) * 10) / 10,
    y: Math.round((cy + rY * Math.sin(rad)) * 10) / 10,
  };
}

/**
 * Render a crisp 16:9 SVG beam-coverage & blind-spot overlay for a platform.
 */
export function renderPlatformBeamOverlaySvg(platform, activeHotspotId = null) {
  if (!platform || !Array.isArray(platform.hotspots)) return '';
  // ViewBox 160x90 matches 16:9 stage so circular rings & cones stay geometrically undistorted!
  const shapes = [];

  for (const h of platform.hotspots) {
    const spec = inferHotspotBeamSpec(h);
    const cx = Math.round(h.x * 1.6 * 10) / 10;
    const cy = Math.round(h.y * 0.9 * 10) / 10;
    const isActive = h.id === activeHotspotId;
    const fillOp = isActive ? 0.28 : 0.11;
    const strokeOp = isActive ? 0.92 : 0.45;
    const sw = isActive ? 0.85 : 0.48;

    if (spec.pattern === 'narrow_cone' || spec.pattern === 'sector_fan') {
      const half = spec.beamwidthDeg / 2;
      const r = spec.radius * (isActive ? 1.18 : 0.95);
      const p1 = polarPt(cx, cy, r, r, spec.angleDeg - half);
      const p2 = polarPt(cx, cy, r, r, spec.angleDeg + half);
      const mid = polarPt(cx, cy, r * 1.08, r * 1.08, spec.angleDeg);
      const largeArc = spec.beamwidthDeg > 180 ? 1 : 0;
      const d = `M ${cx} ${cy} L ${p1.x} ${p1.y} A ${r} ${r} 0 ${largeArc} 1 ${p2.x} ${p2.y} Z`;
      // Inner 3dB mainlobe contour
      const rIn = r * 0.62;
      const q1 = polarPt(cx, cy, rIn, rIn, spec.angleDeg - half * 0.65);
      const q2 = polarPt(cx, cy, rIn, rIn, spec.angleDeg + half * 0.65);
      const dIn = `M ${cx} ${cy} L ${q1.x} ${q1.y} A ${rIn} ${rIn} 0 0 1 ${q2.x} ${q2.y} Z`;
      shapes.push(`
        <g data-beam-hotspot="${h.id}" data-beam-pattern="${spec.pattern}">
          <path d="${d}" fill="${spec.color}" fill-opacity="${fillOp}" stroke="${spec.color}" stroke-opacity="${strokeOp}" stroke-width="${sw}" />
          <path d="${dIn}" fill="${spec.color}" fill-opacity="${fillOp * 0.85}" stroke="none" />
          ${isActive ? `<line x1="${cx}" y1="${cy}" x2="${mid.x}" y2="${mid.y}" stroke="${spec.color}" stroke-width="0.65" stroke-dasharray="2 1.6" stroke-opacity="0.95" />` : ''}
        </g>
      `);
    } else if (spec.pattern === 'nearfield_aura') {
      const r = spec.radius * (isActive ? 1.15 : 0.9);
      shapes.push(`
        <g data-beam-hotspot="${h.id}" data-beam-pattern="nearfield_aura">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="${spec.color}" fill-opacity="${fillOp}" stroke="${spec.color}" stroke-opacity="${strokeOp}" stroke-width="${sw}" stroke-dasharray="1.8 1.5" />
          <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.58 * 10) / 10}" fill="none" stroke="${spec.color}" stroke-opacity="${strokeOp * 0.85}" stroke-width="${sw * 0.8}" stroke-dasharray="1.2 1.2" />
        </g>
      `);
    } else {
      const r = spec.radius * (isActive ? 1.15 : 0.92);
      shapes.push(`
        <g data-beam-hotspot="${h.id}" data-beam-pattern="omni_ring">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="${spec.color}" fill-opacity="${fillOp * 0.85}" stroke="${spec.color}" stroke-opacity="${strokeOp}" stroke-width="${sw}" />
          <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.56 * 10) / 10}" fill="none" stroke="${spec.color}" stroke-opacity="${strokeOp * 0.7}" stroke-width="${sw * 0.7}" stroke-dasharray="2.4 1.8" />
        </g>
      `);
    }
  }

  return `<svg class="pxw-beam-svg" viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true">${shapes.join('')}</svg>`;
}

// ============================================================================
// Upgrade 5 — Personal Exploration Atlas & Field Study Notebook (localStorage)
// ============================================================================

export const NOTEBOOK_STORAGE_KEY = 'antenna_museum_field_notebook_v1';

export function createEmptyNotebook() {
  return {
    visitedPlatforms: [], // array of platformIds
    visitedHotspots: [], // array of hotspotIds
    completedTours: [], // array of tourIds
    bookmarks: [], // array of { key, kind: 'hotspot'|'exhibit', id, platformId?, hotspotId?, titleZh, subtitleZh, note, savedAt }
  };
}

export function loadFieldNotebook(storage) {
  const fallback = createEmptyNotebook();
  if (!storage || typeof storage.getItem !== 'function') return fallback;
  try {
    const raw = storage.getItem(NOTEBOOK_STORAGE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw);
    return {
      visitedPlatforms: Array.isArray(p.visitedPlatforms) ? p.visitedPlatforms : [],
      visitedHotspots: Array.isArray(p.visitedHotspots) ? p.visitedHotspots : [],
      completedTours: Array.isArray(p.completedTours) ? p.completedTours : [],
      bookmarks: Array.isArray(p.bookmarks) ? p.bookmarks : [],
    };
  } catch {
    return fallback;
  }
}

export function saveFieldNotebook(storage, notebook) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(notebook));
    return true;
  } catch {
    return false;
  }
}

export function markHotspotExplored(notebook, platformId, hotspotId) {
  const nb = notebook || createEmptyNotebook();
  const nextPlatforms =
    platformId && !nb.visitedPlatforms.includes(platformId)
      ? [...nb.visitedPlatforms, platformId]
      : nb.visitedPlatforms;
  const nextHotspots =
    hotspotId && !nb.visitedHotspots.includes(hotspotId)
      ? [...nb.visitedHotspots, hotspotId]
      : nb.visitedHotspots;
  if (nextPlatforms === nb.visitedPlatforms && nextHotspots === nb.visitedHotspots) {
    return nb;
  }
  return {
    ...nb,
    visitedPlatforms: nextPlatforms,
    visitedHotspots: nextHotspots,
  };
}

export function markTourCompleted(notebook, tourId) {
  const nb = notebook || createEmptyNotebook();
  if (!tourId || nb.completedTours.includes(tourId)) return nb;
  return {
    ...nb,
    completedTours: [...nb.completedTours, tourId],
  };
}

export function toggleBookmark(notebook, entry) {
  const nb = notebook || createEmptyNotebook();
  if (!entry || !entry.key) return { notebook: nb, saved: false };
  const exists = nb.bookmarks.some((b) => b.key === entry.key);
  if (exists) {
    return {
      notebook: { ...nb, bookmarks: nb.bookmarks.filter((b) => b.key !== entry.key) },
      saved: false,
    };
  }
  const nextItem = {
    key: entry.key,
    kind: entry.kind || 'hotspot',
    platformId: entry.platformId || null,
    hotspotId: entry.hotspotId || null,
    exhibitId: entry.exhibitId || null,
    titleZh: entry.titleZh || '',
    subtitleZh: entry.subtitleZh || '',
    note: entry.note || '',
    savedAt: entry.savedAt || new Date().toISOString().slice(0, 10),
  };
  return {
    notebook: { ...nb, bookmarks: [nextItem, ...nb.bookmarks] },
    saved: true,
  };
}

export function updateBookmarkNote(notebook, key, noteText) {
  const nb = notebook || createEmptyNotebook();
  return {
    ...nb,
    bookmarks: nb.bookmarks.map((b) => (b.key === key ? { ...b, note: String(noteText ?? '') } : b)),
  };
}

export function computeExplorationProgress(notebook, platforms, domains) {
  const nb = notebook || createEmptyNotebook();
  const visitedP = new Set(nb.visitedPlatforms || []);
  const visitedH = new Set(nb.visitedHotspots || []);
  const totalPlatforms = (platforms || []).length;
  const totalHotspots = (platforms || []).reduce((acc, p) => acc + (p.hotspots?.length || 0), 0);

  const byDomain = (domains || []).map((d) => {
    const domPlatforms = (platforms || []).filter((p) => p.domainId === d.id);
    const done = domPlatforms.filter((p) => visitedP.has(p.id)).length;
    const pct = domPlatforms.length > 0 ? Math.round((done / domPlatforms.length) * 100) : 0;
    return {
      domain: d,
      visited: done,
      total: domPlatforms.length,
      pct,
      mastered: domPlatforms.length > 0 && done >= domPlatforms.length,
    };
  });

  return {
    visitedPlatformsCount: visitedP.size,
    totalPlatforms,
    platformPct: totalPlatforms > 0 ? Math.round((visitedP.size / totalPlatforms) * 100) : 0,
    visitedHotspotsCount: visitedH.size,
    totalHotspots,
    hotspotPct: totalHotspots > 0 ? Math.round((visitedH.size / totalHotspots) * 100) : 0,
    bookmarkCount: (nb.bookmarks || []).length,
    completedToursCount: (nb.completedTours || []).length,
    byDomain,
  };
}

function escapeHandbookHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildStudyHandbookHtml(notebook, platforms, domains) {
  const prog = computeExplorationProgress(notebook, platforms, domains);
  const bookmarks = notebook?.bookmarks || [];

  const domainRows = prog.byDomain
    .map(
      (row) => `
      <tr>
        <td>${escapeHandbookHtml(row.domain.code)} · ${escapeHandbookHtml(row.domain.nameZh)}</td>
        <td style="text-align:right;font-variant-numeric:tabular-nums">${row.visited} / ${row.total} (${row.pct}%)</td>
      </tr>`
    )
    .join('');

  const bmCards =
    bookmarks.length === 0
      ? '<p class="empty">尚未添加收藏条目。在平台透视或电磁原理馆中点击「收藏笔记」即可收集到这里。</p>'
      : bookmarks
          .map(
            (b, i) => `
        <article class="bm">
          <div class="bm-meta">NOTE 0${i + 1} · ${b.kind === 'exhibit' ? '电磁原理展品' : '搭载平台热点'} · ${escapeHandbookHtml(b.savedAt || '')}</div>
          <h3>${escapeHandbookHtml(b.titleZh)}</h3>
          <p class="bm-sub">${escapeHandbookHtml(b.subtitleZh)}</p>
          ${b.note ? `<p class="bm-note"><strong>个人学习笔记：</strong>${escapeHandbookHtml(b.note)}</p>` : ''}
        </article>`
          )
          .join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>天线博物馆 · 个人射频探索图鉴与学习手册</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif; color: #0F172A; background: #F8FAFC; margin: 0; padding: 32px 20px; line-height: 1.6; }
  .sheet { max-width: 860px; margin: 0 auto; background: #FFFFFF; border: 1px solid #CBD5E1; padding: 34px 38px; }
  .kicker { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #0F766E; letter-spacing: 0.06em; margin: 0 0 6px; }
  h1 { font-size: 24px; margin: 0 0 14px; }
  .kpi { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 0 0 22px; }
  .kpi-box { border: 1px solid #E2E8F0; background: #F8FAFC; padding: 12px 14px; }
  .kpi-val { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 20px; font-weight: 700; color: #0F172A; }
  .kpi-lbl { font-size: 12px; color: #64748B; }
  h2 { font-size: 16px; margin: 24px 0 10px; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  td { padding: 7px 4px; border-bottom: 1px solid #F1F5F9; }
  .bm { border-top: 1px solid #E2E8F0; padding: 14px 0; break-inside: avoid; }
  .bm-meta { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; color: #0F766E; }
  .bm h3 { font-size: 15px; margin: 3px 0; }
  .bm-sub { font-size: 12px; color: #64748B; margin: 0; }
  .bm-note { font-size: 13px; color: #1E293B; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px 10px; margin: 8px 0 0; }
  .empty { font-size: 13px; color: #64748B; }
  @media print { body { background: #FFF; padding: 0; } .sheet { border: none; padding: 0; } }
</style>
</head>
<body>
  <main class="sheet">
    <p class="kicker">ANTENNA MUSEUM · CURATOR'S FIELD NOTEBOOK</p>
    <h1>个人射频探索图鉴与学习手册</h1>
    <div class="kpi">
      <div class="kpi-box"><div class="kpi-val">${prog.visitedPlatformsCount} / ${prog.totalPlatforms}</div><div class="kpi-lbl">已探索搭载平台 (${prog.platformPct}%)</div></div>
      <div class="kpi-box"><div class="kpi-val">${prog.visitedHotspotsCount} / ${prog.totalHotspots}</div><div class="kpi-lbl">已解剖天线热点 (${prog.hotspotPct}%)</div></div>
      <div class="kpi-box"><div class="kpi-val">${prog.bookmarkCount}</div><div class="kpi-lbl">已收藏射频笔记条目</div></div>
    </div>
    <h2>七大应用领域探索进度</h2>
    <table><tbody>${domainRows}</tbody></table>
    <h2>收藏条目与学习笔记</h2>
    ${bmCards}
  </main>
</body>
</html>`;
}

// ============================================================================
// Curatorial Spotlight, Tour Progress & Live SVG Link Propagation Diagram
// ============================================================================

export const SPOTLIGHT_CURATION = [
  {
    platformId: 'P04',
    shortLabelZh: '智能手机',
    kickerZh: '掌心里的十副隐形天线',
    headlineZh: '7.8 毫米钛合金机身如何让 5G、毫米波与卫星同时透波？',
  },
  {
    platformId: 'P01',
    shortLabelZh: '隐身战机',
    kickerZh: '零外露天线的隐身工程奇迹',
    headlineZh: '把 AESA 火控雷达与低截获数据链藏进隐身蒙皮与翼缘',
  },
  {
    platformId: 'P31',
    shortLabelZh: '星链卫星',
    kickerZh: '近地轨道的电子复眼与激光星网',
    headlineZh: '一颗星链卫星如何在 550 公里高空毫秒级切换数十道点波束？',
  },
  {
    platformId: 'P48',
    shortLabelZh: '航空母舰',
    kickerZh: '十万吨海上移动电磁中枢',
    headlineZh: '百副雷达、塔康与着舰引导如何在航母综合舰岛上互不干扰？',
  },
  {
    platformId: 'P16',
    shortLabelZh: '智能汽车',
    kickerZh: '四个轮子上的移动射频实验室',
    headlineZh: '从 77 GHz 保险杠穿透雷达、车顶鲨鱼鳍到玻璃银浆天线',
  },
  {
    platformId: 'P20',
    shortLabelZh: '宽体客机',
    kickerZh: '万米高空的三十副高可靠航电',
    headlineZh: '机头气象雷达、背脊高空 Wi-Fi 与垂尾跨洋短波凹槽全剖视',
  },
];

export function getFeaturedSpotlightPlatforms(livePlatforms) {
  const byId = new Map((livePlatforms || []).map((p) => [p.id, p]));
  return SPOTLIGHT_CURATION.map((entry) => {
    const platform = byId.get(entry.platformId);
    if (!platform) return null;
    return { ...entry, platform };
  }).filter(Boolean);
}

export function computeTourProgress(tour, notebook) {
  const stops = Array.isArray(tour?.stops) ? tour.stops : [];
  const totalStops = stops.length;
  const visitedHotspots = new Set(notebook?.visitedHotspots || []);
  const completedTours = new Set(notebook?.completedTours || []);
  const exploredStops = stops.filter(
    (st) =>
      visitedHotspots.has(st.hotspotId) ||
      visitedHotspots.has(`${st.platformId}:${st.hotspotId}`)
  ).length;
  const isDone = completedTours.has(tour?.id);
  const pct = totalStops > 0 ? Math.round((exploredStops / totalStops) * 100) : 0;
  return {
    exploredStops,
    totalStops,
    pct: isDone ? 100 : pct,
    isDone,
  };
}

function renderObstacleGlyphSvg(obstacleId) {
  switch (obstacleId) {
    case 'brick':
      return `
        <g stroke="#CBD5E1" stroke-width="1.2" fill="#1E293B">
          <rect x="298" y="34" width="44" height="72" rx="2" fill="#334155" stroke="#64748B" />
          <line x1="298" y1="52" x2="342" y2="52" /><line x1="298" y1="70" x2="342" y2="70" /><line x1="298" y1="88" x2="342" y2="88" />
          <line x1="320" y1="34" x2="320" y2="52" /><line x1="310" y1="52" x2="310" y2="70" /><line x1="330" y1="52" x2="330" y2="70" />
          <line x1="320" y1="70" x2="320" y2="88" /><line x1="310" y1="88" x2="310" y2="106" /><line x1="330" y1="88" x2="330" y2="106" />
        </g>`;
    case 'concrete':
      return `
        <g>
          <rect x="292" y="30" width="56" height="80" rx="2" fill="#1E293B" stroke="#94A3B8" stroke-width="1.4" />
          <line x1="304" y1="30" x2="304" y2="110" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3" />
          <line x1="320" y1="30" x2="320" y2="110" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3" />
          <line x1="336" y1="30" x2="336" y2="110" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3" />
          <line x1="292" y1="55" x2="348" y2="55" stroke="#64748B" stroke-width="1.2" />
          <line x1="292" y1="85" x2="348" y2="85" stroke="#64748B" stroke-width="1.2" />
        </g>`;
    case 'body':
      return `
        <g fill="#1E293B" stroke="#38BDF8" stroke-width="1.3">
          <circle cx="320" cy="48" r="11" />
          <path d="M 301 98 C 301 72 308 64 320 64 C 332 64 339 72 339 98 Z" />
          <text x="320" y="88" text-anchor="middle" fill="#7DD3FC" font-size="8.5" font-family="ui-monospace,monospace" stroke="none">70% H₂O</text>
        </g>`;
    case 'rain':
      return `
        <g>
          <path d="M 297 56 C 292 56 290 48 296 45 C 298 37 310 34 318 39 C 324 34 337 37 339 46 C 346 47 347 56 340 56 Z" fill="#334155" stroke="#94A3B8" stroke-width="1.2" />
          <g stroke="#38BDF8" stroke-width="1.4" stroke-linecap="round" opacity="0.88">
            <line x1="304" y1="64" x2="299" y2="79" /><line x1="316" y1="64" x2="311" y2="81" />
            <line x1="328" y1="64" x2="323" y2="79" /><line x1="338" y1="64" x2="333" y2="78" />
            <line x1="309" y1="86" x2="304" y2="101" /><line x1="322" y1="86" x2="317" y2="101" /><line x1="334" y1="86" x2="329" y2="100" />
          </g>
        </g>`;
    case 'manhole':
      return `
        <g>
          <rect x="288" y="42" width="64" height="10" rx="2" fill="#475569" stroke="#CBD5E1" stroke-width="1.2" />
          <rect x="292" y="52" width="56" height="52" fill="#1E293B" stroke="#64748B" stroke-width="1" stroke-dasharray="3 2" />
          <line x1="296" y1="68" x2="344" y2="68" stroke="#475569" stroke-width="1" />
          <line x1="296" y1="84" x2="344" y2="84" stroke="#475569" stroke-width="1" />
          <text x="320" y="98" text-anchor="middle" fill="#94A3B8" font-size="8" font-family="ui-monospace,monospace">IRON + SOIL</text>
        </g>`;
    case 'foliage':
      return `
        <g>
          <line x1="320" y1="82" x2="320" y2="105" stroke="#92400E" stroke-width="3.5" />
          <circle cx="320" cy="54" r="18" fill="#14532D" stroke="#22C55E" stroke-width="1.2" opacity="0.9" />
          <circle cx="305" cy="67" r="14" fill="#166534" stroke="#22C55E" stroke-width="1.1" opacity="0.85" />
          <circle cx="335" cy="67" r="14" fill="#166534" stroke="#22C55E" stroke-width="1.1" opacity="0.85" />
        </g>`;
    default:
      // Clear LOS Fresnel zone ellipse
      return `
        <g>
          <ellipse cx="320" cy="70" rx="110" ry="22" fill="rgba(20,184,166,0.08)" stroke="#14B8A6" stroke-width="1" stroke-dasharray="4 4" />
          <text x="320" y="54" text-anchor="middle" fill="#5EEAD4" font-size="8.5" font-family="ui-monospace,monospace">CLEAR LOS · 1st FRESNEL ZONE</text>
        </g>`;
  }
}

export function renderLinkPropagationDiagramSvg({
  txPlatform,
  rxPlatform,
  txGainDbi = 0,
  rxGainDbi = 0,
  obstacleId = 'los',
  budget,
}) {
  const statusColor =
    budget?.statusId === 'broken'
      ? '#FB7185'
      : budget?.statusId === 'marginal'
        ? '#FBBF24'
        : '#34D399';
  const rxWaveOpacity =
    budget?.statusId === 'broken' ? '0.28' : budget?.statusId === 'marginal' ? '0.62' : '0.92';
  const ob = PROPAGATION_OBSTACLES.find((o) => o.id === obstacleId) || PROPAGATION_OBSTACLES[0];
  const txId = escapeHandbookHtml(txPlatform?.id || 'TX');
  const rxId = escapeHandbookHtml(rxPlatform?.id || 'RX');
  const cleanNodeName = (raw) => {
    const base = String(raw || '')
      .replace(/（.*?）/g, '')
      .replace(/\(.*?\)/g, '')
      .split(/[、与/]/)[0]
      .trim();
    return escapeHandbookHtml(base.length > 8 ? `${base.slice(0, 7)}…` : base);
  };
  const txName = cleanNodeName(txPlatform?.nameZh);
  const rxName = cleanNodeName(rxPlatform?.nameZh);
  const obShort = escapeHandbookHtml(ob.labelZh.split('（')[0].split(' / ')[0]);
  const distText =
    budget?.distanceKm >= 1
      ? `${budget.distanceKm >= 100 ? Math.round(budget.distanceKm) : Number(budget.distanceKm).toFixed(1)} km`
      : `${Math.round((budget?.distanceKm || 0) * 1000)} m`;
  const freqText = escapeHandbookHtml(formatFreqLabel(budget?.freqMHz || 1000));

  return `
    <svg class="pxw-link-svg" viewBox="0 0 640 162" role="img" aria-label="无线电波传播与链路衰减实时示意图" data-testid="link-propagation-svg">
      <defs>
        <pattern id="pxw-rf-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.09)" stroke-width="0.7" />
        </pattern>
        <linearGradient id="pxw-beam-tx" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0.04" />
        </linearGradient>
        <linearGradient id="pxw-beam-rx" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${statusColor}" stop-opacity="0.06" />
          <stop offset="100%" stop-color="${statusColor}" stop-opacity="0.34" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="640" height="162" rx="8" fill="#0B1117" />
      <rect x="0" y="0" width="640" height="162" rx="8" fill="url(#pxw-rf-grid)" />

      <!-- Top telemetry hairline -->
      <text x="16" y="19" fill="#94A3B8" font-size="9.5" font-family="ui-monospace,SFMono-Regular,Menlo,monospace">TX ${txId} · EIRP ${budget?.eirpDbm ?? 0} dBm</text>
      <text x="320" y="19" text-anchor="middle" fill="#CBD5E1" font-size="9.5" font-family="ui-monospace,SFMono-Regular,Menlo,monospace">${freqText} · ${distText} · FSPL −${budget?.fsplDb ?? 0} dB</text>
      <text x="624" y="19" text-anchor="end" fill="${statusColor}" font-size="9.5" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-weight="600">RX ${rxId} · Prx ${budget?.rxPowerDbm ?? 0} dBm</text>
      <line x1="16" y1="26" x2="624" y2="26" stroke="rgba(148,163,184,0.16)" stroke-width="0.8" />

      <!-- Propagation cones -->
      <polygon points="128,70 295,38 295,102" fill="url(#pxw-beam-tx)" />
      <polygon points="345,48 512,70 345,92" fill="url(#pxw-beam-rx)" opacity="${rxWaveOpacity}" />

      <!-- Main RF propagation centerline -->
      <line x1="128" y1="70" x2="294" y2="70" stroke="#2DD4BF" stroke-width="1.5" stroke-dasharray="5 3" />
      <line x1="346" y1="70" x2="512" y2="70" stroke="${statusColor}" stroke-width="${budget?.statusId === 'broken' ? '1.1' : '1.6'}" stroke-dasharray="${budget?.statusId === 'broken' ? '2 5' : '5 3'}" opacity="${rxWaveOpacity}" />

      <!-- TX Wavefront Arcs -->
      <g fill="none" stroke="#2DD4BF" stroke-linecap="round">
        <path d="M 154 54 A 28 28 0 0 1 154 86" stroke-width="1.6" opacity="0.88" />
        <path d="M 184 46 A 42 42 0 0 1 184 94" stroke-width="1.3" opacity="0.62" />
        <path d="M 216 39 A 58 58 0 0 1 216 101" stroke-width="1.1" opacity="0.38" />
      </g>

      <!-- RX Wavefront Arcs (attenuated after obstacle) -->
      <g fill="none" stroke="${statusColor}" stroke-linecap="round" opacity="${rxWaveOpacity}">
        <path d="M 424 48 A 42 42 0 0 1 424 92" stroke-width="1.1" opacity="0.45" />
        <path d="M 456 54 A 30 30 0 0 1 456 86" stroke-width="1.3" opacity="0.7" />
        <path d="M 484 59 A 18 18 0 0 1 484 81" stroke-width="1.6" opacity="0.95" />
      </g>

      <!-- Center obstacle / propagation environment -->
      ${renderObstacleGlyphSvg(obstacleId)}

      <!-- TX Node Box -->
      <g>
        <rect x="14" y="42" width="114" height="56" rx="6" fill="#111922" stroke="#2DD4BF" stroke-width="1.2" />
        <text x="71" y="59" text-anchor="middle" fill="#5EEAD4" font-size="10.5" font-family="ui-monospace,monospace" font-weight="700">${txId}</text>
        <text x="71" y="74" text-anchor="middle" fill="#E2E8F0" font-size="9.5">${txName}</text>
        <text x="71" y="88" text-anchor="middle" fill="#94A3B8" font-size="8.5" font-family="ui-monospace,monospace">${txGainDbi >= 0 ? '+' : ''}${txGainDbi} dBi</text>
      </g>

      <!-- RX Node Box -->
      <g>
        <rect x="512" y="42" width="114" height="56" rx="6" fill="#111922" stroke="${statusColor}" stroke-width="1.2" />
        <text x="569" y="59" text-anchor="middle" fill="${statusColor}" font-size="10.5" font-family="ui-monospace,monospace" font-weight="700">${rxId}</text>
        <text x="569" y="74" text-anchor="middle" fill="#E2E8F0" font-size="9.5">${rxName}</text>
        <text x="569" y="88" text-anchor="middle" fill="#94A3B8" font-size="8.5" font-family="ui-monospace,monospace">${rxGainDbi >= 0 ? '+' : ''}${rxGainDbi} dBi</text>
      </g>

      <!-- Bottom attenuation readout footer -->
      <line x1="16" y1="120" x2="624" y2="120" stroke="rgba(148,163,184,0.16)" stroke-width="0.8" />
      <text x="16" y="142" fill="#94A3B8" font-size="9.5">信道环境：${obShort}（−${budget?.obstacleLossDb ?? 0} dB）</text>
      <text x="624" y="142" text-anchor="end" fill="${statusColor}" font-size="10.5" font-family="ui-monospace,monospace" font-weight="700">余量 ${(budget?.linkMarginDb ?? 0) >= 0 ? '+' : ''}${budget?.linkMarginDb ?? 0} dB · ${budget?.statusId === 'broken' ? '链路中断' : budget?.statusId === 'marginal' ? '临界可通' : '稳定通信'}</text>
    </svg>
  `;
}
