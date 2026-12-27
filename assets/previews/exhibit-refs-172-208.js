// Authoritative literature references (landmark + latest 2023–2026 papers)
// and locally cached open-access real hardware prototype photos / engineering diagrams for exhibits NO.172–NO.208.

export const EXHIBIT_REFS_172_208 = {
  "172": {
    title: "Sensors (2021/2026) · Broadband Omnidirectional Circular Direction-Finding Array & Multi-Channel RF Receiver Prototype",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8348474/",
    refImage: "../assets/refs/ref_172.jpg",
    refSource: "Sensors 21(15), 5048 (2021), Fig. 14 Fabricated Broadband DF Circular Array & Receiver Prototype (PMC8348474, CC-BY)",
    refCaption: "实拍对照图展示加工成型的宽带全向圆阵测向天线实物、配套射频接收前端电路板及微波暗室实测现场。馆内模型以多层垂直堆叠的水平全向测向环阵呈现多频段全向测向架构，具体机械罩与馈电细节或有差异，但多阵元圆阵相关干涉测向原理完全一致。"
  },
  "173": {
    title: "M. A. Kemp et al. (SLAC) · A High Q Piezoelectric Resonator as a Portable VLF Transmitter (Nature Commun., 2019)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6461683/",
    refImage: "../assets/refs/ref_173.jpg",
    refSource: "M. A. Kemp et al. (SLAC), Nature Commun. 10, 1715 (2019), Fig. 1 Lithium Niobate Piezoelectric Rod VLF Transmitter (PMC6461683, CC-BY)",
    refCaption: "对照图取自 SLAC 团队发表于《Nature Communications》的奠基原著图 1：圆柱形铌酸锂（LiNbO3）高 Q 压电晶体棒、中段场形环与支架结构及交流位移电流激发的偶极辐射场，与馆藏压电机械天线模型一一对应。利用声波波长比电磁波短五个数量级的物理机制，在厘米尺度突破传统甚低频天线的 Chu-Harrington 极限。"
  },
  "174": {
    title: "Sensors (2021/2023) · Planar Microstrip Patch Direction-Finding Array Prototype & Correlative Interferometer",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8348474/",
    refImage: "../assets/refs/ref_174.jpg",
    refSource: "Sensors 21(15), 5048 (2021), Fig. 6 Fabricated 4-Element Planar Microstrip Patch DF Array PCB (PMC8348474, CC-BY)",
    refCaption: "实拍对照图展示加工完成的 250 mm × 250 mm 四单元旋转排布平面微带贴片测向阵列 PCB 实物及几何尺寸，与馆藏模型采用一致的四单元旋转阵列排布。通过测量多微带贴片单元间的载波相位差并结合相关干涉仪算法，实现紧凑低剖面的二维无模糊测向。"
  },
  "175": {
    title: "W. A. Imbriale (NASA/JPL) · Large Antennas of the Deep Space Network — 34-m Beam Waveguide (BWG) Antennas (DESCANSO / IEEE, 2003)",
    url: "https://descanso.jpl.nasa.gov/monograph/series4/Descanso4_all.pdf",
    refImage: "../assets/refs/ref_175.jpg",
    refSource: "NASA/JPL Public Domain Photo PIA26454 (DSS-23 34m BWG Dish, Goldstone) & Beam Waveguide Mirror Path Schematic (Wikimedia Commons)",
    refCaption: "实拍与光路对照图左为 NASA 深空网加州戈德斯通站新建 34 米波束波导（BWG）天线 DSS-23 实景照片，右为其内部多面准光学平面/椭球反射镜逐级折转光路剖面图。电磁波自副反射面穿过主镜中央圆筒，经方位与俯仰转轴处的反射镜潜望通道直接导入地下恒温机房的低温超导接收机与多频段馈源转盘，无需在摇摆的焦点处安装沉重制冷设备。"
  },
  "176": {
    title: "B. Y. Mills & A. G. Little · A High-Resolution Aerial System of a New Type (Australian J. Phys., 1953)",
    url: "https://doi.org/10.1071/PH530272",
    refImage: "../assets/refs/ref_176.jpg",
    refSource: "CSIRO Radio Physics Archive Historical Aerial Photograph · Fleurs 85.5 MHz Mills Cross (450 m × 450 m Arms), Wikimedia Commons (CC-BY)",
    refCaption: "历史航拍对照图为澳大利亚 CSIRO 建于悉尼郊外 Fleurs 观测站的初代 85.5 MHz 米尔斯十字架（Mills Cross）射电望远镜实景：两条长达 450 米的南北与东西正交偶极子长阵在中央相敏接收机房垂直交叉。单独一条长阵只能形成宽阔扇形波束，但将两臂输出经相位开关做互相关乘积后，仅在两扇形波束正交相交的微小铅笔斑内呈现响应，以极低建造成本获得相当于全口径巨型面阵的超高角分辨率。"
  },
  "177": {
    title: "P. R. Bannister · Extremely Low Frequency (ELF) Propagation & Project ELF Ground-Dipole Antennas (IEEE J. Ocean. Eng., 1984)",
    url: "https://en.wikipedia.org/wiki/Project_Sanguine",
    refImage: "../assets/refs/ref_177.jpg",
    refSource: "US Navy Clam Lake ELF Facility Overhead Line Photo & Ground-Dipole Subterranean Return-Current Schematic (Wikimedia Commons, Public Domain)",
    refCaption: "实拍与原理对照图左为美国威斯康星州 Clam Lake 极低频（76 Hz）发信台穿越林区的 22.5 公里架空接地偶极子实景，右为其地壳岩石电流回路原理图。利用劳伦琴地盾花岗岩极低电导率（强趋肤深度可达数公里），架空高压导线两端深埋地下接地网后，回流电流被迫下潜至地下两公里深处构成巨型垂直磁偶极子环，发出能够穿透数百米海水与全球地壳—电离层波导的 76 Hz 极低频潜艇通信波。"
  },
  "178": {
    title: "Boeing / Airbus ATA 23-11 Aircraft HF Communications & Vertical-Stabilizer Leading-Edge Shunt/Notch Airframe Exciter",
    url: "https://en.wikipedia.org/wiki/Aircraft_antenna",
    refImage: "../assets/refs/ref_178.jpg",
    refSource: "Boeing 737-800 Vertical Stabilizer Leading-Edge Photograph (Wikimedia Commons, CC-BY-SA) & ATA 23-11 HF Shunt/Notch Exciter Cutaway Schematic",
    refCaption: "实拍与结构对照图左为波音 737-800 客机垂直尾翼实景（前缘玻璃钢介电切口隐蔽内置短波激励器，彻底告别老式拖曳长导线），右为民航 ATA 23-11 尾翼前缘并联切口短波天线工程剖面。在 2–30 MHz 短波段波长达 10–150 米，尾翼根部的自动调谐耦合器（ATU）经切口内的金属并联激励杆将射频电流电感耦合至整具金属尾翼与 35–70 米长机身，让整架飞机化身零气动阻力的巨型半波谐振辐射体。"
  },
  "179": {
    title: "T. Ohira & K. Gyoda · Electronically Steerable Passive Array Radiator (ESPAR) Antennas (IEEE AP-S / IEICE, 2000) & Fabricated 2.4 GHz Prototype (Sensors, 2022)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8914798/",
    refImage: "../assets/refs/ref_179.jpg",
    refSource: "Sensors 22(5), 2034 (2022), Fig. 2 Fabricated ESPAR Antenna Prototype with Central Active Monopole & Parasitic Ring (PMC8914798, CC-BY)",
    refCaption: "实拍对照图展示加工成型的 2.4 GHz 单通道电控寄生阵（ESPAR）硬件实物：圆形金属地网中央仅有一根接射频收发机的有源单极子振子，外围环绕一圈端接变容二极管/开关的无源寄生振子。无需昂贵的多通道相控阵 T/R 组件或移相器，只需通过直流偏置电压改变各寄生振子的负载电抗，即可在反射器与引向器角色间动态切换，实现单射频通道 360° 方位波束电扫与零陷抗干扰。"
  },
  "180": {
    title: "Sensors (2023) · Miniaturized On-Ground 2.4 GHz IoT LTCC Chip Antenna and Its Positioning on a Ground Plane",
    url: "https://doi.org/10.3390/s23063007",
    refImage: "../assets/refs/ref_180.jpg",
    refSource: "Sensors 23(6), 3007 (2023), Fig. 3 Fabricated LTCC Chip Antenna & Chamber Setup (PMC10059724, CC-BY)",
    refCaption: "实拍对照图展示 2.4 GHz 低温共烧陶瓷（LTCC）微型贴片芯片天线实物、焊装接头的微型陶瓷封装体及暗室测试现场。LTCC 凭借高介电常数陶瓷基片与三维多层过孔折叠走线，将波长大幅压缩至数毫米表贴器件尺寸。"
  },
  "181": {
    title: "Scientific Reports (2026) · Gradual Continuous Transverse Stub Antenna Array for True Broadside Radiation",
    url: "https://doi.org/10.1038/s41598-026-41604-w",
    refImage: "../assets/refs/ref_181.jpg",
    refSource: "Scientific Reports (2026), Fig. 1 Exploded View of Multilayer CTS Aperture (PMC13319449, CC-BY)",
    refCaption: "对照图给出多层连续横向枝节（CTS）平板天线的三维分解工程结构：顶层为渐变形横向辐射枝节（L1），中层为慢波平行板区（L2），底层为波导功分馈电网络（L3）。在机载 VICTS 系统中，旋转上层枝节盘与下层行波馈源的相对夹角即可实现低剖面无移相器二维宽角扫描。"
  },
  "182": {
    title: "R. E. Hodges, N. Chahat et al. (NASA/JPL) · A Deployable High-Gain Antenna Bound for Mars: MarCO Reflectarray (IEEE AP-M, 2017)",
    url: "https://doi.org/10.1109/MAP.2017.2655561",
    refImage: "../assets/refs/ref_182.jpg",
    refSource: "NASA/JPL-Caltech Public Domain Photo PIA22548 (Mars Cube One — MarCO-A & MarCO-B Flight Hardware)",
    refCaption: "实拍对照图为 NASA/JPL 火星立方星双机（MarCO-A/B）飞行正样照片：机背三折展开式 X 波段平板微带反射阵通过不同尺寸贴片单元对空间馈源球面波进行局部相位补偿，在 6U 立方星狭小收拢体积内实现了 29.2 dBi 深空高增益中继。"
  },
  "183": {
    title: "T. T. Wu & R. W. P. King (IEEE TAP, 1965) & Fabricated Shielded GPR Bow-Tie Transceiver Prototype (Materials, 2022)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9607569/",
    refImage: "../assets/refs/ref_183.jpg",
    refSource: "Materials 15(20), 7137 (2022), Fig. 10(d,g) Fabricated Copper Bow-Tie GPR PCB & Shielded Metallic Cavity Prototype (PMC9607569, CC-BY)",
    refCaption: "实拍对照图并排展示加工完成的探地雷达（GPR）铜箔领结天线 PCB 实物（左，含 SMA 馈口与标尺）以及装入金属屏蔽背腔与吸波隔离障板后的双领结收发探头原型（右）。通过阻性/吸波加载与屏蔽背腔协同抑制末端反射振铃，获得干净无拖尾的地下探测超宽带窄脉冲。"
  },
  "184": {
    title: "D. H. Auston et al. (APL, 1984) & Logarithmic-Spiral GaAs THz Photoconductive Antenna Electrode Structure (Micromachines, 2026)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13609888/",
    refImage: "../assets/refs/ref_184.jpg",
    refSource: "Micromachines 17, 1053 (2026), Fig. 1 Au Logarithmic-Spiral THz Photoconductive Antenna on 250 μm GaAs & 5 μm Feed Gap (PMC13609888, CC-BY)",
    refCaption: "工程结构对照图清晰展示制作于 250 μm 砷化镓（GaAs）半导体基片上的金（Au）对数螺旋太赫兹光电导天线（PCA）平面电极结构与中心 5 μm 光电导微隙放大图。飞秒激光聚焦照射偏置微隙激发超快光生载流子电流，经宽带金属螺旋臂与背面硅透镜辐射出太赫兹脉冲。"
  },
  "185": {
    title: "J. Xu, Y. Liu, X. Mu, O. A. Dobre · STAR-RISs: Simultaneous Transmitting and Reflecting Reconfigurable Intelligent Surfaces (IEEE Commun. Lett., 2021)",
    url: "https://arxiv.org/abs/2103.09104",
    refImage: "../assets/refs/ref_185.jpg",
    refSource: "Y. Liu et al., arXiv:2103.09104 (2021), NTT DOCOMO Transparent Dynamic STAR-RIS Prototype",
    refCaption: "实拍对照图为 NTT DOCOMO 研制的透明动态透反一体智能超表面（STAR-RIS）工程样机实拍图。该玻璃状超表面可同时在前后两个半空间独立调控透射与反射波束相位，彻底打破传统纯反射型 RIS 仅能覆盖 180° 半空间的死角限制。"
  },
  "186": {
    title: "Micromachines (2024) · A 2-D Fully Polarized Van Atta Array Based on Wide-Beam Tri-Polarized Antennas",
    url: "https://doi.org/10.3390/mi15111400",
    refImage: "../assets/refs/ref_186.jpg",
    refSource: "Micromachines 15(11), 1400 (2024), Fig. 10 Fabricated 2D Van Atta Prototype & Equal-Length Cross-Connect Lines (PMC11596322, CC-BY)",
    refCaption: "实拍对照图并排呈现二维范阿塔无源逆向反射阵加工实物（a）及其背面中心对称等长交叉互连馈线拓扑（b）。互为镜像的阵元通过严格等长传输线直连，无需任何移相器或来波测向算法即可使发射波前相位共轭、自动沿来波精确原路返回。"
  },
  "187": {
    title: "C. E. Baum (1989) & High-Power Parabolic Reflector Impulse Radiating Antenna Field Prototype (Sensors, 2024)",
    url: "https://doi.org/10.3390/s24196406",
    refImage: "../assets/refs/ref_187.jpg",
    refSource: "Sensors 24(19), 6406 (2024), Fig. 16 Outdoor Large-Aperture Parabolic Reflector IRA Prototype with 4-Arm TEM Feed (PMC11479138, CC-BY)",
    refCaption: "实拍对照图为外场大口径高功率抛物面冲激辐射天线（IRA）完整工程样机实景照片：四臂圆锥形 TEM 馈线从抛物面焦点延伸至边缘匹配电阻负载，将百千伏级纳秒阶跃脉冲转化为高定向、高峰值场强的类狄拉克电磁冲激波。"
  },
  "188": {
    title: "S. R. Best (IEEE TAP, 2004) & Fabricated 3D Spherical Helix Electrically Small Antenna Prototypes (PLOS ONE, 2015)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4552618/",
    refImage: "../assets/refs/ref_188.jpg",
    refSource: "PLOS ONE 10(8), e0136939 (2015), Fig. 2 Fabricated 3D Spherical Helix Electrically Small Antennas with 1 cm Scale Bar (PMC4552618, CC-BY)",
    refCaption: "实拍对照图展示三组实际制造的三维球面螺旋电小天线硬件实物（附 1 cm 实体标尺）。与 Steven R. Best 经典球面折叠螺旋天线同源：将多段导体紧贴外接 Chu 球面立体缠绕以最大化体积利用率，从而在极小电尺寸下实现低 Q 值自谐振与高辐射效率。"
  },
  "189": {
    title: "Q. Chen, N. Fonseca & O. Quevedo-Teruel · Double-Layer Geodesic Parallel-Plate Lens Antenna (Nature Commun., 2022)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9054803/",
    refImage: "../assets/refs/ref_189.jpg",
    refSource: "Q. Chen, N. J. G. Fonseca & O. Quevedo-Teruel, Nature Commun. 13, 2354 (2022), Fig. 9(a) CNC-Machined Metallic Geodesic Lens Prototype & Fig. 7 Exploded Assembly (PMC9054803, CC-BY)",
    refCaption: "实拍与装配对照图取自 KTH Quevedo-Teruel 团队发表于《Nature Communications》的原著：左为微波暗室实测的 CNC 精加工纯金属圆形测地线平行板透镜实物及拆解腔体特写，右为其三维多层圆形测地线透镜与周向多波导馈口分解图，与馆藏模型形态完全对应。"
  },
  "190": {
    title: "J. Huang (IEEE TAP, 1986) · A Technique for an Array to Generate Circular Polarization with Linearly Polarized Elements & 2×2 Sequential-Rotation Prototype (Micromachines, 2026)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13304457/",
    refImage: "../assets/refs/ref_190.jpg",
    refSource: "Micromachines 17(6), 666 (2026), Fig. 4 & Fig. 10 2×2 Sequential-Rotation Circularly Polarized Microstrip Patch Array Layout & Fabricated PCB Prototype (PMC13304457, CC-BY)",
    refCaption: "实拍与版图对照图左为 2×2 序贯旋转（0°/90°/180°/270°）宽带圆极化微带贴片阵列及渐进四分之一波长移相功分馈电网络几何版图，右为实际加工的印刷电路板与暗室实测照片。即使单个微带贴片自身圆极化轴比带宽极窄，通过物理姿态与馈电相位同步递增 90°，即可使各单元的交叉极化反射与寄生模式在远场及输入端口精确相消，将 3 dB 轴比带宽与阻抗带宽同时拓宽数倍。"
  },
  "191": {
    title: "R. Wang, B.-Z. Wang, N. I. Zheludev & Y. Shen · Free-Space Propagation and Skyrmion Topology of Toroidal Electromagnetic Pulses (APL Photonics, 2024)",
    url: "https://arxiv.org/abs/2311.01765",
    refImage: "../assets/refs/ref_191.jpg",
    refSource: "R. Wang, B.-Z. Wang, N. I. Zheludev & Y. Shen, APL Photonics 9, 026105 (2024) / arXiv:2311.01765, Fig. 1 Cylindrical Coaxial Conical Horn Prototype & Toroidal Pulse",
    refCaption: "实拍对照图取自电子科技大学与南安普顿/南洋理工团队发表于《APL Photonics》的奠基原著图 1：圆柱形超宽带径向极化同轴圆锥喇叭实物正面（a1）与背面（a2）照片及其在单周期瞬态激励（b）下辐射出的时空不可分离“飞行甜甜圈”电磁斯格明子（Skyrmion）拓扑脉冲，与馆藏同轴圆锥喇叭完全一致。"
  },
  "192": {
    title: "Sensors (2024) · Wide-Angle Beam Steering Closed-Form Pillbox Antenna Fed by Substrate-Integrated Waveguide Horn",
    url: "https://doi.org/10.3390/s24030732",
    refImage: "../assets/refs/ref_192.jpg",
    refSource: "Sensors 24(3), 732 (2024), Fig. 2 Multilayer Pillbox Parallel-Plate Parabolic Reflector Geometry (PMC10857111, CC-BY)",
    refCaption: "工程结构对照图展示现代多层基片集成药盒（Pillbox）天线内部抛物柱面反射壁、耦合槽及上下平行板波导分层架构。通过将焦点馈源与大口径辐射面折叠于薄型双层平行板中，药盒天线能以极低剖面实现宽角多波束准光赋形。"
  },
  "193": {
    title: "J. D. Kraus (Volcano Smoke Monopole) & Machined All-Metal Compact UWB Monocone/Discone Prototype (Sensors, 2024)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11435794/",
    refImage: "../assets/refs/ref_193.jpg",
    refSource: "Sensors 24(18), 5944 (2024), Fig. 7a & Fig. 1 Machined All-Metal UWB Monocone/Discone Prototype & 3D Cutaway (PMC11435794, CC-BY)",
    refCaption: "实拍与剖面对照图左为车削加工的全金属超宽带单锥/盘锥实物样机，右为其三维圆锥渐变与套筒剖面结构。该类结构与天线先驱 John D. Kraus 经典的“火山烟雾”超宽带单极子天线原理一脉相承：均通过光滑旋转体渐变轮廓实现数个倍频程内稳定的 50 Ω 阻抗过渡与水平全向辐射。"
  },
  "194": {
    title: "P.-S. Kildal (IEEE AWPL, 2009) & W-Band Fully Metallic Ridge Gap Waveguide Array (Sensors, 2026)",
    url: "https://doi.org/10.3390/s26020602",
    refImage: "../assets/refs/ref_194.jpg",
    refSource: "Sensors 26(2), 602 (2026), Fig. 5 3D Exploded View of W-Band Fully Metallic Ridge Gap Waveguide Slot Array (CC-BY)",
    refCaption: "工程结构对照图清晰呈现 W 波段全金属脊间隙波导（RGW）缝隙阵的三层立体分解结构：底层由周期性金属销钉阵（“钉床”人造磁导体 AMC）围合脊导波槽，无需层间焊死或导电胶即可在毫米波段以非接触方式完全禁绝电磁泄漏，上覆谐振腔层与辐射缝隙层。"
  },
  "195": {
    title: "R. Olsson, P.-S. Kildal & S. Weinreb · The Eleven Antenna: A Compact Low-Profile Decade Bandwidth Dual Polarized Feed (IEEE TAP, 2006) & Planar Prototype (arXiv:1804.05971)",
    url: "https://arxiv.org/abs/1804.05971",
    refImage: "../assets/refs/ref_195.jpg",
    refSource: "Chalmers University of Technology / P.-S. Kildal Group (arXiv:1804.05971, 2018), Fabricated Planar Eleven Decade-Bandwidth Feed Prototype & Folded-Dipole Geometry",
    refCaption: "实拍与结构对照图取自查尔姆斯理工学院（Chalmers）Per-Simon Kildal 课题组原著：左为加工成型的平面十一馈源（Eleven Antenna）全金属硬件实物，右为四象限对数周期折叠双偶极子排布图。因基本辐射单元形似并排数字“11”的一对折叠偶极子而得名；它在超过 10:1（十倍频程）的超宽频带内维持几乎恒定的波束宽度与固定相位中心，成为下一代甚长基线干涉仪（VGOS）与射电望远镜的明星馈源。"
  },
  "196": {
    title: "J. A. Rogers et al. (Science, 2015) & Compressive-Buckling 3D Pop-Up Stretchable W-Band Antenna (Microsyst. Nanoeng., 2025)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12075831/",
    refImage: "../assets/refs/ref_196.jpg",
    refSource: "Microsystems & Nanoengineering (2025), Fig. 4(a) 0%–35% Compressive-Buckling 3D Pop-Up Sequence & Fig. 3(e) 3D Ti/Au Arch Antenna Micrograph (PMC12075831, CC-BY)",
    refCaption: "实拍显微对照图取自《Microsystems & Nanoengineering》2025 年论文：上方连续实拍了二维平面金属条带在预拉伸弹性基底 0% 至 35% 压缩释放下力学屈曲“弹出”为三维立体拱形天线的全过程，下方为带 1 mm 标尺的三维 Ti/Au 屈曲天线实物显微照片，与馆藏压缩屈曲立体弹出天线完全对应。"
  },
  "197": {
    title: "L. A. Moxon (G6XN) · HF Antennas for All Locations (RSGB, 1982) & Moxon Folded-Rectangle High-F/B Two-Element Beam",
    url: "https://en.wikipedia.org/wiki/Moxon_antenna",
    refImage: "../assets/refs/ref_197.jpg",
    refSource: "20-m Band Moxon Folded-Rectangle Field Antenna Photograph & Critical Coupling-Gap Geometry Layout (Wikimedia Commons, CC-BY-SA)",
    refCaption: "实拍与几何对照图左为 20 米短波段实际架设的莫克森折叠矩形天线外场实景，右为 L. B. Cebik 整理的标准莫克森几何参数图（宽约 0.36λ、深仅 0.13λ）。将二元八木天线的有源振子与反射振子两端向内垂直弯折并保留精确的绝缘电容耦合间隙后，不仅把翼展压窄约 30%、自然实现 50 Ω 直接匹配，更靠末端紧密互耦在背向铸造出深达 25–35 dB 的锋利零陷。"
  },
  "198": {
    title: "C. E. Hayes et al. (J. Magn. Reson., 1985) & Fabricated Copper MRI Birdcage RF Volume Coil Prototype (2025/2026)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12857266/",
    refImage: "../assets/refs/ref_198.jpg",
    refSource: "PMC12857266 (CC-BY), Fig. 2 Fabricated Copper MRI Birdcage RF Volume Coil Prototype & 3D Assembly",
    refCaption: "实拍对照图右侧为实际加工的铜带圆柱形磁共振成像（MRI）鸟笼射频容积线圈硬件实物，左侧为其三维导体与谐振电容装配结构。上下端环与等距腿导体上的分布电容构成周期慢波梯形网络，在圆柱腔体内部激发高度均匀的圆极化横向射频磁场 B1+。"
  },
  "199": {
    title: "W. E. Kock (Bell Labs) · Metal-Lens Antennas (Proc. IRE, 1946) & Metallic Delay Lenses (Bell Syst. Tech. J., 1948)",
    url: "https://commons.wikimedia.org/wiki/File:Metallic_lens_antenna_Bell_Labs_1946_rear_view.jpg",
    refImage: "../assets/refs/ref_199.jpg",
    refSource: "Bell Telephone Laboratories Historical Photograph (1946), Wikimedia Commons (Public Domain)",
    refCaption: "历史实拍对照图为 1946 年美国贝尔实验室 Winston E. Kock 研制的 10 英尺×10 英尺金属板波导凹透镜天线珍贵照片（背面视角）。由于 TE10 模在平行金属板间的相速大于自由空间光速，等效折射率 n < 1，因此微波会聚透镜必须做成中间薄、边缘厚的“凹面”外形。"
  },
  "200": {
    title: "A. Alford & A. G. Kandoian (Trans. AIEE, 1940) · Alford Loop Element & Aviation DVOR Ground Station Array",
    url: "https://commons.wikimedia.org/wiki/File:VOR_ground_antennas.jpg",
    refImage: "../assets/refs/ref_200.jpg",
    refSource: "Wikimedia Commons · Alford Loop 4-Quadrant Structure Diagram & Real Aviation DVOR Ground Station Aerial Photograph (CC-BY-SA)",
    refCaption: "对照图左侧为经典的四象限方形阿尔福德环（Alford Loop）对称折臂与中心馈电结构图解，右侧为真实投入运行的民航多普勒甚高频全向信标（DVOR）地面台站实景航拍（中央及外圈 48 副边带阵元均由阿尔福德环构成），清晰展示单副阵元与台站整阵的对应关系。"
  },
  "201": {
    title: "G. Hyde, R. W. Kreutel & L. V. Smith · The Unattended Earth Terminal Multiple-Beam Torus Antenna (COMSAT Tech. Rev., 1974)",
    url: "https://commons.wikimedia.org/wiki/File:Torus_satellite_dish.jpg",
    refImage: "../assets/refs/ref_201.jpg",
    refSource: "Wikimedia Commons · Torus Multi-Beam Satellite Dish with Multi-LNB Feed Array (CC-BY-SA)",
    refCaption: "实拍对照图为实际在用的环面多星通信天线实物照片：其反射面在俯仰截面上为抛物线、在方位截面上为圆弧（由抛物线绕偏心轴旋转而成），从而在前方形成一整条焦弧，只需沿焦弧一字排开多组馈源高频头即可用单面主反射器同时锁定十余颗地球同步轨道卫星。"
  },
  "202": {
    title: "G. Goubau · Surface Waves and Their Application to Transmission Lines (J. Appl. Phys., 1950) & Radio & Television News (1955)",
    url: "https://commons.wikimedia.org/wiki/File:Goubau_line_antenna_lead-in_Radio_%26_Television_News_April_1955.jpg",
    refImage: "../assets/refs/ref_202.jpg",
    refSource: "Radio & Television News (April 1955), The G-Line Antenna Lead-In, Wikimedia Commons (Public Domain)",
    refCaption: "历史资料对照图为 1955 年《Radio & Television News》刊载的古鲍单导线表面波传输线（G-Line）及圆锥形喇叭激励器工程实景图解。涂覆薄层聚乙烯介质的单根铜线将电磁场径向束缚为慢波表面波，两端圆锥金属喇叭负责在 50/75 Ω 同轴线与单导线表面波模式间平滑过渡。"
  },
  "203": {
    title: "R. E. Munson · Conformal Microstrip Antennas and Microstrip Phased Arrays (IEEE TAP, 1974) & Cylindrical Conformal Array (Appl. Sci., 2025)",
    url: "https://doi.org/10.3390/app15168982",
    refImage: "../assets/refs/ref_203.jpg",
    refSource: "Applied Sciences 15(16), 8982 (2025), Fig. 1 Ka-Band Cylindrical Conformal Transceiver Array Exploded Architecture (CC-BY)",
    refCaption: "工程结构对照图展示现代 Ka 波段圆柱共形环绕式收发阵列天线的分层装配与多面体环绕布局。自 1974 年 Robert E. Munson 发明贴附于运载火箭与导弹圆柱壳体的零气动阻力环绕微带天线以来，圆柱共形阵列已发展为集全向测控与 360° 方位电扫于一体的宇航标准构型。"
  },
  "204": {
    title: "Applied Sciences (2025) · Multi-Objective Optimization Design and Numerical Study of Water-Cooled Microwave Ablation Antennas",
    url: "https://doi.org/10.3390/app152413049",
    refImage: "../assets/refs/ref_204.jpg",
    refSource: "Applied Sciences 15(24), 13049 (2025), Fig. 1 Water-Cooled 2.45 GHz Coaxial Choke-Slot MWA Needle Cross-Section (CC-BY)",
    refCaption: "工程结构对照图精细剖示了医用 2.45 GHz 水冷式微波肿瘤热消融同轴针状天线的内部构造：前端陶瓷穿刺尖端、同轴偶极/缝隙辐射区、用于彻底抑制沿针杆回流灼伤健康组织的四分之一波长金属扼流套筒（Choke）以及 PTFE 同轴循环冷却水套。"
  },
  "205": {
    title: "L. Schwartzman & J. Stangel (Sperry, 1975) & Fabricated Phase-Shifting Lens + Phased Array Wide-Scan Prototype (Sensors, 2026)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13165817/",
    refImage: "../assets/refs/ref_205.jpg",
    refSource: "Sensors 26, 2721 (2026), Fig. 22 Fabricated Phase-Shifting Transmitarray Lens & Feeding Phased Array Prototype in Chamber (PMC13165817, CC-BY)",
    refCaption: "实拍对照图展示微波暗室内实测的“底层相控阵馈源 + 顶层无源移相透射透镜”双级扩角扫描硬件样机。该构型与经典斯佩里穹顶天线（Sperry Dome Antenna）物理机制完全一致：利用外罩无源移相透镜对底层相控阵出射波进行折射放大，突破常规平面相控阵 ±60° 扫描极限。"
  },
  "206": {
    title: "P. W. Hannan (IRE TAP, 1961) & Fabricated Polarization-Twisting Folded Reflectarray / Transreflector Prototype (Micromachines, 2025)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12195364/",
    refImage: "../assets/refs/ref_206.jpg",
    refSource: "Micromachines 16(6), 711 (2025), Fig. 11 Fabricated Polarizing Grid Sub-Reflector, Twist Main Reflector & Assembled 3D Prototype (PMC12195364, CC-BY)",
    refCaption: "实拍对照图分部件与整机呈现加工完成的极化扭转双反射面（折叠反射阵/扭转卡塞格伦同源）硬件实物：包含顶层极化栅网副反射面、底层 90° 极化旋转主反射面及组装成型的紧凑型三维整机。入射波经副面反射、主面极化旋转 90° 后无遮挡直接穿透栅网出射，大幅压缩纵向剖面并消除副面遮挡。"
  },
  "207": {
    title: "J.-C. Simon & G. Weill · Un Nouveau Type d'Aérien à Rayonnement Longitudinal (Ann. Radioélectr., 1953) & Cigar Antenna Engineering Study (Uni-LJ)",
    url: "https://antena.fe.uni-lj.si/literatura/S53MV/cigar/cigar.html",
    refImage: "../assets/refs/ref_207.jpg",
    refSource: "J.-C. Simon & G. Weill (1953) Historical Photograph via University of Ljubljana Antenna Laboratory Archive",
    refCaption: "历史实拍对照图为 J.-C. Simon 与 G. Weill 1953 年原著中的经典“雪茄天线”（波纹圆盘串慢波端射天线）实测照片。沿中心金属轴周期排布的一串圆形金属盘构成轴向慢波表面波导，相较传统细振子八木天线具有更宽的工作带宽、更低的导体损耗与更易调控的端射波束。"
  },
  "208": {
    title: "Sensors (2019/2020) & Energies (2025) · Metallic LWD Drill-Collar Triaxial Electromagnetic Logging Tool Prototype",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7070431/",
    refImage: "../assets/refs/ref_208.jpg",
    refSource: "Sensors 20(4), 1070 (2020), Fig. 20 LWD Metallic Drill-Collar Coil Prototype (PMC7070431) & Sensors 19(13), 2905 (2019), Fig. 1 Triaxial Collar Layout (PMC6630284, CC-BY)",
    refCaption: "实拍与结构对照图左为实验室台上实测的金属钻铤随钻测井（LWD）电磁线圈硬件原型及外缠铜线圈总成，右为嵌入高强度无磁钢钻铤凹槽内的三轴倾斜/正交收发线圈排布工程图。该类井下天线可在数千米深井高温高压泥浆环境中实现 360° 方位电阻率成像与钻头超前地质导向。"
  },
  "209": {
    title: "J. M. Boyer (Northrop Corp.) · Hula-Hoop Antennas: A Coming Trend? (Electronics, 1963) & US Patent 3,151,328 (DDRR, 1964)",
    url: "https://patents.google.com/patent/US3151328A/en",
    refImage: "../assets/refs/ref_209.jpg",
    refSource: "Engineering Blueprint after J. M. Boyer (Northrop Corp.), Electronics (Jan 1963) & US Patent 3,151,328 (Directional Discontinuity Ring Radiator)",
    refCaption: "工程蓝图对照图分别展示方向性不连续环天线（DDRR）的顶视开口铜环布局（左）与侧视超低剖面垂直极化辐射机理（右）。它将一根四分之一波长谐振传输线弯成周长约 0.25λ、离地高度仅 λ/40 的开口铜管环，一端接地、近端 50 Ω 抽头馈电、开口末端以可调电容调谐；水平环电流被地板镜像抵消，由垂直柱与边缘位移电流向外辐射纯净的 360° 垂直极化全向波，让舰船与车辆告别高耸鞭状天线。"
  },
  "210": {
    title: "H. Beggerow (1909 Zeppelin Airship End-Fed Wire) & Modern Copper-Pipe J-Pole Quarter-Wave Stub Matching Antenna",
    url: "https://en.wikipedia.org/wiki/J-pole_antenna",
    refImage: "../assets/refs/ref_210.jpg",
    refSource: "Wikimedia Commons · J-Pole Geometric Dimensions & Voltage/Current Standing-Wave Distribution Diagrams (CC-BY-SA)",
    refCaption: "结构与驻波对照图左为 J 型端馈半波天线（J-Pole）标准几何尺寸图，右为其导体上的电压/电流驻波分布图。全高 3λ/4 的主铜管与底部并行的 λ/4 短截线构成形如英文字母“J”的集成架构：下部 λ/4 平行双线在底端短路、顶端呈极高阻抗，恰与上方 λ/2 半波振子的高阻端馈点完美匹配，底部反相电流辐射相互抵消，仅需在短截线近底端移动 50 Ω 馈电抽头即可免地网获得纯净全向垂直极化辐射。"
  },
  "211": {
    title: "H. G. James (IEEE TAP, 2000) · T. He et al. (IEEE TAP, 2019) · H. R. Zeng et al. (IEEE TAP, 2022) & NASA/ASI TSS-1R Ionospheric Tether Experiment",
    url: "https://doi.org/10.1109/TAP.2018.2883637",
    refImage: "../assets/refs/ref_211.jpg",
    refSource: "NASA Space Shuttle STS-75 / TSS-1R (1996) Orbital Deployment Photograph of the 20-km Ionospheric Electrodynamic Tether (Public Domain)",
    refCaption: "在轨实拍对照图为 1996 年 NASA 哥伦比亚号航天飞机 STS-75 任务在地球电离层中展开 20 公里长绳系卫星系统（TSS-1R）的珍贵实景照片。电离层在甚低频/低频下频率低于等离子体频率，对普通电磁波宛如良导体屏蔽层；但受地磁场 B0 磁化形成各向异性冷等离子体后，拖曳导线激发出右旋圆极化“哨声模（Whistler-Mode）”电磁波，能量被地磁场牢牢导引在 Storey 锥（半顶角约 19.5°）与谐振锥内沿磁力线长程传播。"
  },
  "212": {
    title: "E. F. W. Alexanderson · Transoceanic Radio Communication & Multiple-Tuned VLF Antenna (Proc. IRE, 1920) · Grimeton SAQ World Heritage Station",
    url: "https://doi.org/10.1109/JRPROC.1920.220073",
    refImage: "../assets/refs/ref_212.jpg",
    refSource: "Wikimedia Commons · Grimeton Radio Station (SAQ, 17.2 kHz) Six 127-m Multiple-Tuned VLF Towers, Varberg, Sweden (CC-BY-SA 4.0)",
    refCaption: "现场实景对照图为瑞典瓦尔贝里格里梅顿（Grimeton SAQ）世界文化遗产甚低频发信台一字排开的六座 127 米高钢格构铁塔实拍。每座铁塔顶挂载宽达 46 米的横向顶容网，并各自引出一根经独立调谐电感线圈接地的垂直下引线：六路并联接地使接地损耗骤降为单塔的 1/N²，同时六路同相电流叠加将甚低频 17.2 kHz 辐射效率提升一个数量级，至今每年平安夜仍在向全球播发莫尔斯电报。"
  },
  "213": {
    title: "CHIME Collaboration · An Overview of CHIME, the Canadian Hydrogen Intensity Mapping Experiment (ApJS 261, 29, 2022)",
    url: "https://arxiv.org/abs/2201.07869",
    refImage: "../assets/refs/ref_213.jpg",
    refSource: "Wikimedia Commons · CHIME Four Parallel 20 m × 100 m Parabolic-Cylinder Radio Telescope Reflectors at DRAO, Penticton, Canada (CC-BY-SA 4.0)",
    refCaption: "台站实景对照图为坐落于加拿大不列颠哥伦比亚省彭蒂克顿 DRAO 观测站的 CHIME 射电望远镜四具并行 20 m × 100 m 抛物柱面金属网反射槽实物。整套 8000 m² 口径系统完全没有任何机械转动部件：东西向靠固定抛物柱面反射聚焦，南北向由悬吊在焦线上的 1024 个双极化四叶草馈源做实时空间 FFT 数字波束成形，单次即可同时凝视 1024 个天区并捕获数千次快速射电暴（FRB）。"
  },
  "214": {
    title: "C. C. Moore (HCJB, 1942) · The Cubical Quad Antenna & Closed Full-Wave Loop Anti-Corona Beam Architecture (US Patent 2,537,191, 1951)",
    url: "https://patents.google.com/patent/US2537191A/en",
    refImage: "../assets/refs/ref_214.jpg",
    refSource: "Wikimedia Commons · Full-Scale Tower-Mounted Multi-Element Cubical Quad HF Beam Antenna (Public Domain)",
    refCaption: "外场实拍对照图展示架设在铁塔顶端的全尺寸短波立方方框（Cubical Quad）定向天线实物：八根十字交叉玻璃钢撑杆将前后平行的全波长闭合方形导线环撑成标志性的立体方框骨架。1942 年工程师 Clarence Moore 在海拔近三千米的安第斯山基多电台为根除传统八木振子尖端在稀薄空气中的高压电晕拉弧，将开路振子闭合为“没有尖端”的 1λ 全波方环，一举获得无电晕放电与高于同元数八木约 2 dB 的前向增益。"
  },
  "215": {
    title: "K. G. Jansky (Bell Labs) · Directional Studies of Atmospherics at High Frequencies & Electrical Disturbances Apparently of Extraterrestrial Origin (Proc. IRE, 1932/1933)",
    url: "https://doi.org/10.1109/JRPROC.1933.227458",
    refImage: "../assets/refs/ref_215.jpg",
    refSource: "Wikimedia Commons / NRAO Green Bank · Full-Size Operational Replica of Karl Jansky's 1931 Rotating 20.5 MHz Bruce Curtain Array on Model-T Wheels (Public Domain)",
    refCaption: "实景复原对照图为美国国家射电天文台（NRAO）绿岸站按 1:1 比例复原的卡尔·央斯基 1931 年 20.5 MHz“旋转木马”布鲁斯幕阵（Bruce Array）实物：长达 30 米的木构与黄铜管桁架架在圆形轨道上的四只福特 T 型车车轮上每 20 分钟旋转一周。这套由单根连续弯折黄铜管构成、水平段电流相消而垂直段同相叠加的定向幕阵，于 1932 年首次截获来自银河系中心人马座方向的宇宙无线电嘶声，直接宣告现代射电天文学诞生。"
  },
  "216": {
    title: "S. N. Vlasov & I. M. Orlova · Quasioptical Transformer Which Transforms the Waves in a Waveguide Having a Circular Cross Section into a Highly Directional Wave Beam (Radiophys. Quantum Electron., 1974) & Micromachines (2025)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11944899/",
    refImage: "../assets/refs/ref_216.jpg",
    refSource: "Micromachines 16(3), 308 (2025), Fig. 7 Quasi-Optical Circular Waveguide Launcher & Multi-Mirror Mode Converter Surface Current Distribution (PMC11944899, CC-BY)",
    refCaption: "工程对照图取自 2025 年《Micromachines》高功率回旋管准光学模式转换器论文图 7，清晰呈现斜切/螺旋开口圆波导发射器（Vlasov/Denisov 架构）管壁表面电流、准椭球/抛物反射镜折转光路与出射窗高斯波束斑。针对吉瓦级高功率微波源输出的圆波导轴向零点中空模（TM01 / TE01 / 高阶回旋模），仅靠全金属空心波导的精密斜切口与准光反射镜即可在零介质击穿风险下将其转换为高定向线极化铅笔波束。"
  },
  "217": {
    title: "R. W. Ziolkowski · Low Profile, Broadside Radiating, Electrically Small Huygens Source Antennas (IEEE Access / IEEE TAP, 2015–2018) & Sensors Prototype (2019)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6540370/",
    refImage: "../assets/refs/ref_217.jpg",
    refSource: "W. Lin, R. W. Ziolkowski & J. Huang, Sensors 19(9), 1998 (2019), Fig. 10 Fabricated Electrically Small Huygens Dipole Antenna Prototype in Anechoic Chamber (PMC6540370, CC-BY)",
    refCaption: "暗室实拍对照图取自 R. W. Ziolkowski 团队发表于《Sensors》的电小惠更斯源偶极子天线实测样机图 10（a 为正面埃及战斧电偶极与容性加载磁环组合结构，b 为背面紧凑馈电/整流面）。该天线在远小于半波长的电小体积（ka < 0.75）内无需任何笨重金属反射板，凭借共址电偶极子与磁偶极子等幅同相叠加，在前向相长增强、在后向严格相消，直接复现教科书级 (1 + cos θ) 惠更斯心形单向辐射。"
  },
  "218": {
    title: "Yu. N. Pariiskii · IEEE Antennas & Propagation Magazine 35(4), 7–12 (1993) RATAN-600: The World's Biggest Reflector at the 'Cross Roads' & S. E. Khaikin / N. L. Kaidanovskii Variable-Profile Antenna (1954)",
    url: "https://en.wikipedia.org/wiki/RATAN-600",
    refImage: "../assets/refs/ref_218.jpg",
    refSource: "Wikimedia Commons · Aerial View of the 576-m Diameter RATAN-600 Variable-Profile Ring Reflector Radio Telescope in Zelenchukskaya, Caucasus (CC BY 3.0)",
    refCaption: "实景航拍对照图为位于高加索泽连丘克山谷的 RATAN-600 巨型变轮廓环形射电望远镜：直径 576 米的完整圆环由 895 块可独立俯仰、偏航与径向平移的 2 m × 7.4 m 铝质反射面板拼成，环内还设有 400 米直线平面反射镜与多座沿环形钢轨移动的抛物柱面二次馈源车。它彻底绕开单体大锅的重力坍塌极限，既可全环合成超高分辨波束，也能将圆环分割成四座互不干扰的射电望远镜同时观测不同天区。"
  },
  "219": {
    title: "S. Hunt (G3TXQ) · Broadband Hexbeam Design & Modeling (2008) & M. Traffie (N1HXA), US Patent 5,831,584 (1998) Hexagonal Folded-Element Directional Beam Antenna",
    url: "https://en.wikipedia.org/wiki/Hexbeam",
    refImage: "../assets/refs/ref_219.jpg",
    refSource: "Wikimedia Commons · Multi-Band Broadband Hexbeam Inverted-Umbrella Directional HF Antenna Mounted on Tower Mast (Greg Goebel, CC BY-SA 2.0)",
    refCaption: "实景实拍对照图为架设在塔顶的经典多波段宽带六边形折叠定向天线（Broadband Hexbeam）：六根向上翘起的玻璃钢撑杆如倒撑的雨伞均匀分布每 60°，在不到四分之一波长的紧凑旋转半径内，分层悬挂 W 形折弯有源驱动振子与 M 形无源反射振子。无需任何损耗性陷波器或复杂匹配箱，即在 14–28 MHz 五个短波波段同时获得直连 50 Ω 宽带匹配与约 20 dB 前后比。"
  },
  "220": {
    title: "G. L. Countryman (W3HH) · The Terminated Folded Dipole (QST / US Navy 1940s) & J. S. Belrose, IEEE AP-M (2004) Broadband HF Terminated Folded Dipole (T2FD)",
    url: "https://en.wikipedia.org/wiki/T2FD_antenna",
    refImage: "../assets/refs/ref_220.jpg",
    refSource: "Wikimedia Commons · Rooftop Tilted Terminated Folded Dipole (T2FD) 5–30 MHz Broadband HF Installation with Highlighted Twin-Wire, Resistor & Balun (Public Domain)",
    refCaption: "实景结构标注对照图展示了实际架设于楼顶的 30° 倾斜端接折叠偶极子（T2FD）：两根平行拉紧的铜导线由等距绝缘撑杆隔离，上侧中点串入无感功率吸收端接电阻（390–800 Ω），下侧中点经宽带阻抗变换巴伦直连同轴馈线。端接电阻吸收回波将窄带驻波谐振转化为 6:1–10:1 超宽带行波工作模式，而 30° 倾斜角令一副简单线天线同时兼顾高仰角近距天波（NVIS）与低仰角洲际通信。"
  },
  "221": {
    title: "A. Alford & R. M. Sprague / RCA Pylon Broadcast Antenna (Proc. IRE, 1946–1950) & O. O. Fiet, Ultra-High-Frequency Antenna of Slotted-Cylinder Pylon Type (Broadcast News / IEEE)",
    url: "https://en.wikipedia.org/wiki/Slot_antenna",
    refImage: "../assets/refs/ref_221.jpg",
    refSource: "Wikimedia Commons · Close-Up View Along a Decommissioned 100-Foot Aviation-Orange Steel Slotted-Cylinder Pylon TV Broadcast Antenna (KXTV Channel 10, CC BY 2.0)",
    refCaption: "实物近距实拍对照图为加州萨克拉门托 KXTV 电视台退役后放倒在地的 100 英尺（30 米）航空橙色钢制槽式圆柱广播天线（Slotted-Cylinder Pylon）：沿厚壁空心金属圆柱表面清晰可见一整列精密铣削的轴向半波辐射缝隙与螺栓法兰压条。竖直狭缝按巴比涅对偶原理等价为垂直磁偶极子阵，在水平面辐射纯净的 360° 全向水平极化电视信号，同时让厚壁圆钢筒兼作百米广播铁塔顶部的抗台风承重桅杆。"
  },
  "222": {
    title: "L. W. Alvarez · MIT Radiation Laboratory AN/APQ-7 'Eagle' Variable-Width Waveguide Scanner (1943) & S. Silver (Ed.), Microwave Antenna Theory and Design (MIT Rad Lab Series Vol. 12, 1949)",
    url: "https://en.wikipedia.org/wiki/AN/APQ-7",
    refImage: "../assets/refs/ref_222.jpg",
    refSource: "Wikimedia Commons / USAAF Archival Photograph · 16-Foot Streamlined Airfoil AN/APQ-7 'Eagle' Variable-Width Waveguide Radar Scanner Mounted Beneath a B-29 Superfortress (Public Domain)",
    refCaption: "历史实拍档案照摄于二战期间美陆航第 501 轰炸机大队 B-29 机腹下方：清晰可见那片横贯机身下方、翼展达 16 英尺（4.9 米）的流线型翼形雷达舱——内部正是诺贝尔物理学奖得主路易斯·阿尔瓦雷茨（Luis W. Alvarez）于 1943 年在 MIT 辐射实验室发明的“鹰式”变宽波导机械电扫阵。它在没有电子移相器的年代，靠偏心凸轮微调矩形波导宽边尺寸 a，借导波波长色散连续扫描 0.45° 极窄 X 波段波束掠过 60° 空域。"
  },
  "223": {
    title: "P. Antonik, M. C. Wicks, H. D. Griffiths & C. J. Baker · Frequency Diverse Array Radars (IEEE Radar Conf., 2006) & Sensors Experimental BPSK-FDA Prototype (2025)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11722961/",
    refImage: "../assets/refs/ref_223.jpg",
    refSource: "Sensors 25(1), 193 (2025), Fig. 5 Coherent Frequency-Offset Transmit–Receive Architecture and Outdoor Experimental FDA Array Testbed (PMC11722961, CC-BY)",
    refCaption: "实测实验对照图取自 2025 年《Sensors》频率分集阵列（FDA）实测论文图 5（左为带微小线性频偏 Δf 的多通道相干发信与接收系统框图，右为外场实际搭建的 FDA 发射阵与接收端实拍）。与百年来所有方向图仅取决于角度 θ 的传统相控阵不同，FDA 在相邻阵元间施加极小线性频差 f_n = f_0 + nΔf，使合成波束天然呈现距离—角度—时间三维耦合的 S 形弯曲轨迹，首次实现同一方位角上按距离精准挖零抗主瓣干扰。"
  }
};

// Curated paired references for each exhibit (landmark founding paper/patent + latest 2023–2026 review/prototype)
export const EXHIBIT_EXTRA_REFS_172_208 = {
  "172": [
    ["硬件原图 · Sensors (2021) Fabricated Broadband Circular DF Array & Receiver (PMC8348474)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8348474/"],
    ["最新进展 · Sensors (2026) Multi-Octave Omnidirectional DF Array Evaluation", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13766385/"]
  ],
  "173": [
    ["奠基原著 · M. A. Kemp et al., Nature Commun. 10, 1715 (2019) (PMC6461683)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6461683/"],
    ["延伸进展 · Micromachines (2022) Mechanical-Resonance LF MEMS Magnetoelectric Antenna", "https://doi.org/10.3390/mi13060864"]
  ],
  "174": [
    ["硬件原图 · Sensors (2021) Fabricated 4-Element Planar Microstrip Patch DF Array (PMC8348474)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8348474/"],
    ["算法进展 · Sensors (2023) Correlative Interferometer 2D Direction Finding", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10650077/"]
  ],
  "175": [
    ["权威专著 · W. A. Imbriale (NASA/JPL), Large Antennas of the Deep Space Network (2003)", "https://descanso.jpl.nasa.gov/monograph/series4/Descanso4_all.pdf"],
    ["工程实拍 · NASA/JPL PIA26454 DSS-23 34-m Beam Waveguide Antenna", "https://images.nasa.gov/details/PIA26454"]
  ],
  "176": [
    ["奠基原著 · B. Y. Mills & A. G. Little, Aust. J. Phys. 6(3), 272–278 (1953) Mills Cross", "https://doi.org/10.1071/PH530272"],
    ["历史档案 · CSIRO Fleurs & Molonglo Cross Radio Telescope Archive", "https://en.wikipedia.org/wiki/Mills_Cross_Telescope"]
  ],
  "177": [
    ["权威文献 · P. R. Bannister, IEEE J. Ocean. Eng. 9(3), 179–188 (1984) ELF Ground-Dipole", "https://doi.org/10.1109/JOE.1984.1145609"],
    ["历史资料 · US Navy Clam Lake & Republic Project ELF Ground-Dipole System", "https://en.wikipedia.org/wiki/Project_Sanguine"]
  ],
  "178": [
    ["工程综述 · R. A. Burberry, VHF and UHF / HF Aircraft Antennas (IEE Electromagnetic Waves Series)", "https://en.wikipedia.org/wiki/Aircraft_antenna"],
    ["文献参考 · W. Granger & J. V. N. Bolljahn, Proc. IRE (1955) Aircraft HF Airframe Excitation", "https://doi.org/10.1109/JRPROC.1955.278186"]
  ],
  "179": [
    ["硬件实拍 · Sensors 22(5), 2034 (2022) Fabricated 2.4 GHz ESPAR Antenna Prototype (PMC8914798)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8914798/"],
    ["奠基原著 · T. Ohira & K. Gyoda, IEEE AP-S / IEICE (2000) Electronically Steerable Passive Array Radiator", "https://doi.org/10.1109/APS.2000.875398"]
  ],
  "180": [
    ["工程实测 · Sensors (2023) Miniaturized 2.4 GHz IoT LTCC Chip Antenna", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10059724/"]
  ],
  "181": [
    ["最新进展 · Scientific Reports (2026) Gradual CTS Array for Broadside Radiation", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13319449/"],
    ["奠基专利 · W. W. Milroy (ThinKom), US Patent 6,919,854 B2 (VICTS)", "https://patents.google.com/patent/US6919854B2/en"]
  ],
  "182": [
    ["工程正样 · R. E. Hodges, N. Chahat et al., IEEE AP-M (2017) MarCO Reflectarray", "https://doi.org/10.1109/MAP.2017.2655561"],
    ["NASA 档案 · JPL PIA22548 Mars Cube One Flight Hardware", "https://images.nasa.gov/details/PIA22548"]
  ],
  "183": [
    ["硬件实拍 · Materials (2022) Fabricated Shielded GPR Bow-Tie Transceiver Prototype (PMC9607569)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9607569/"],
    ["奠基原著 · T. T. Wu & R. W. P. King, IEEE TAP (1965) Nonreflecting Resistive Loading", "https://doi.org/10.1109/TAP.1965.1138429"]
  ],
  "184": [
    ["2026 原图 · Micromachines (2026) Au Logarithmic-Spiral GaAs THz PCA (PMC13609888)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13609888/"],
    ["奠基原著 · D. H. Auston et al., Appl. Phys. Lett. 45, 284 (1984)", "https://doi.org/10.1063/1.95174"],
    ["实验架构 · Nanomaterials (2021) Terahertz Photoconductive Antenna TDS", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7912262/"]
  ],
  "185": [
    ["奠基综述 · Y. Liu et al. (2021) STAR: Simultaneous Transmission & Reflection RIS", "https://arxiv.org/abs/2103.09104"],
    ["理论建模 · X. Mu, Y. Liu et al., IEEE TWC (2022) STAR-RIS Beamforming", "https://arxiv.org/abs/2104.01421"]
  ],
  "186": [
    ["奠基专利 · L. C. Van Atta, US Patent 2,908,002 (1959) Electromagnetic Reflector", "https://patents.google.com/patent/US2908002A/en"],
    ["最新样机 · Micromachines (2024) 2-D Fully Polarized Van Atta Array", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11596322/"],
    ["前沿扩展 · Nanophotonics (2026) Active Beam-Reconfigurable Retrodirective Array", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13642058/"]
  ],
  "187": [
    ["工程实拍 · Sensors (2024) Outdoor Large-Aperture Parabolic Reflector IRA Prototype (PMC11479138)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11479138/"],
    ["经典理论 · C. E. Baum & E. G. Farr, IEEE TAP / SSN 321 (1989) Impulse Radiating Antennas", "https://doi.org/10.1109/22.275248"]
  ],
  "188": [
    ["硬件实拍 · PLOS ONE (2015) Fabricated 3D Spherical Helix Electrically Small Antennas (PMC4552618)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4552618/"],
    ["奠基原著 · S. R. Best, IEEE TAP 52(4), 953–960 (2004) Folded Spherical Helix", "https://doi.org/10.1109/TAP.2004.825799"]
  ],
  "189": [
    ["硬件实拍 · Scientific Reports (2020) Fabricated Metallic Luneburg / Geodesic Lens Plates (PMC7683600)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7683600/"],
    ["顶刊原著 · Q. Chen, N. Fonseca & O. Quevedo-Teruel, Nature Commun. (2022)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9054803/"]
  ],
  "190": [
    ["硬件实拍 · Micromachines 17(6), 666 (2026) 2×2 Sequential-Rotation CP Microstrip Array (PMC13304457)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13304457/"],
    ["奠基原著 · J. Huang, IEEE TAP 34(9), 1113–1124 (1986) Sequential Rotation Technique", "https://doi.org/10.1109/TAP.1986.1143953"],
    ["理论深化 · P. S. Hall, J. S. Dahele & M. S. Smith, IEEE TAP (1989) Sequential-Rotation Bandwidth Analysis", "https://doi.org/10.1109/8.18704"]
  ],
  "191": [
    ["2026 实拍 · National Science Review (2026) CMOS Spoof Plasmonic Microwave Skyrmion Emitter (PMC12931317)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12931317/"],
    ["奠基实验 · R. Wang, B.-Z. Wang, N. Zheludev, Y. Shen, APL Photonics 9, 026105 (2024)", "https://arxiv.org/abs/2311.01765"]
  ],
  "192": [
    ["最新进展 · Sensors (2024) Closed-Form Pillbox Antenna Fed by SIW Horn", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10857111/"],
    ["经典架构 · M. Ettorre, R. Sauleau et al., IEEE TAP (2011) Single-Layer Pillbox", "https://doi.org/10.1109/TAP.2011.2165495"]
  ],
  "193": [
    ["硬件实拍 · Sensors (2024) Machined All-Metal Compact UWB Monocone/Discone Prototype (PMC11435794)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11435794/"],
    ["经典教材 · J. D. Kraus & R. J. Marhefka, Antennas (3rd Ed., McGraw-Hill) Volcano Smoke Antenna", "https://en.wikipedia.org/wiki/Biconical_antenna"]
  ],
  "194": [
    ["最新样机 · Sensors (2026) Low-Sidelobe Fully Metallic W-Band Ridge Gap Waveguide Array", "https://doi.org/10.3390/s26020602"],
    ["2025 进展 · Scientific Reports (2025) Single-Layered Gap Waveguide Slot Array", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12783754/"],
    ["奠基原著 · P.-S. Kildal, IEEE AWPL 8, 84–87 (2009) Three Metamaterial-Based Gap Waveguides", "https://doi.org/10.1109/LAWP.2008.2011147"]
  ],
  "195": [
    ["奠基原著 · R. Olsson, P.-S. Kildal & S. Weinreb, IEEE TAP 54(2), 368–375 (2006) Eleven Antenna", "https://doi.org/10.1109/TAP.2005.863392"],
    ["硬件实拍 · Chalmers Group (2018) Planar Eleven Decade-Bandwidth Feed Prototype (arXiv:1804.05971)", "https://arxiv.org/abs/1804.05971"]
  ],
  "196": [
    ["2026 实拍 · Nature Commun. (2026) 3D Kresling Origami Reconfigurable Metasurface (PMC13616965)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13616965/"],
    ["2025 前沿 · Microsyst. Nanoeng. (2025) Compressive-Buckling Stretchable W-Band Antenna", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12075831/"],
    ["奠基原著 · S. Xu, Z. Yan, Y. Huang, J. A. Rogers, Science 347, 154–159 (2015)", "https://doi.org/10.1126/science.1260960"]
  ],
  "197": [
    ["经典专著 · L. A. Moxon (G6XN), HF Antennas for All Locations (RSGB, 1982)", "https://en.wikipedia.org/wiki/Moxon_antenna"],
    ["设计建模 · L. B. Cebik (W4RNL), Modeling & Designing the Moxon Rectangle", "https://commons.wikimedia.org/wiki/File:Moxon_antenna_layout.png"]
  ],
  "198": [
    ["硬件实拍 · PMC12857266 Fabricated Copper MRI Birdcage RF Volume Coil Prototype", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12857266/"],
    ["奠基原著 · C. E. Hayes et al., J. Magn. Reson. 63(3), 622–628 (1985) Birdcage RF Coil", "https://doi.org/10.1016/0022-2364(85)90257-4"],
    ["2025 前沿 · NMR in Biomedicine (2025) 7T Whole-Body Double-Tuned Birdcage Coil", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11783138/"]
  ],
  "199": [
    ["奠基原著 · W. E. Kock, Proc. IRE 34(11), 828–836 (1946) Metal-Lens Antennas", "https://doi.org/10.1109/JRPROC.1946.232264"],
    ["历史文献 · W. E. Kock, Bell Syst. Tech. J. 27(1), 58–82 (1948) Metallic Delay Lenses", "https://doi.org/10.1002/j.1538-7305.1948.tb01331.x"]
  ],
  "200": [
    ["实景台站 · Wikimedia Commons Aviation DVOR Ground Station Alford-Loop Array", "https://commons.wikimedia.org/wiki/File:VOR_ground_antennas.jpg"],
    ["奠基原著 · A. Alford & A. G. Kandoian, Trans. AIEE 59(12), 843–848 (1940)", "https://doi.org/10.1109/T-AIEE.1940.5058059"]
  ],
  "201": [
    ["奠基文献 · G. Hyde, R. W. Kreutel & L. V. Smith, COMSAT Tech. Rev. 4(2), 231–262 (1974)", "https://en.wikipedia.org/wiki/Toroidal_reflector"],
    ["实物档案 · Wikimedia Commons Torus Multi-Beam Satellite Dish", "https://commons.wikimedia.org/wiki/File:Torus_satellite_dish.jpg"]
  ],
  "202": [
    ["奠基原著 · G. Goubau, J. Appl. Phys. 21(11), 1119–1128 (1950) Surface Waves on Single Wire", "https://doi.org/10.1063/1.1699553"],
    ["现代演进 · Scientific Reports (2018) Momentum-Reconfigurable Goubau Meta-Line Radiators", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6081474/"]
  ],
  "203": [
    ["奠基原著 · R. E. Munson, IEEE TAP 22(1), 74–78 (1974) Conformal Microstrip Antennas", "https://doi.org/10.1109/TAP.1974.1140723"],
    ["2025 前沿 · Applied Sciences (2025) Ka-Band Cylindrical Conformal Full-Azimuth Array", "https://doi.org/10.3390/app15168982"]
  ],
  "204": [
    ["2025 优化 · Applied Sciences (2025) Water-Cooled Coaxial Choke-Slot MWA Antenna", "https://doi.org/10.3390/app152413049"],
    ["2025 进展 · Science Progress (2025) Dual-Slot Coaxial Microwave Ablation Enhancement", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12743776/"],
    ["临床验证 · CVIR (2023) Fully Water-Cooled Choke Ring MWA Multicenter Report", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10382338/"]
  ],
  "205": [
    ["2026 实拍 · Sensors (2026) Phase-Shifting Lens + Phased Array Wide-Scan Prototype (PMC13165817)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13165817/"],
    ["奠基专利 · J. J. Stangel & P. A. Valentino (Sperry Rand), US Patent 3,755,815 (1973)", "https://patents.google.com/patent/US3755815A/en"]
  ],
  "206": [
    ["硬件实拍 · Micromachines (2025) Polarization-Twisting Folded Reflectarray / Transreflector (PMC12195364)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12195364/"],
    ["奠基综述 · P. W. Hannan, IRE TAP 9(2), 140–153 (1961) Cassegrain Microwave Antennas", "https://doi.org/10.1109/TAP.1961.1144976"]
  ],
  "207": [
    ["工程档案 · J.-C. Simon & G. Weill (1953) Cigar Disc-on-Rod Surface-Wave Antenna Study", "https://antena.fe.uni-lj.si/literatura/S53MV/cigar/cigar.html"],
    ["经典延伸 · F. J. Zucker, Surface-Wave Antennas in Antenna Engineering Handbook", "https://en.wikipedia.org/wiki/Surface-wave_antenna"]
  ],
  "208": [
    ["硬件实拍 · Sensors (2020) Metallic LWD Drill-Collar Coil Prototype (PMC7070431)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7070431/"],
    ["三轴结构 · Sensors (2019) Triaxial LWD Borehole Antenna Layout (PMC6630284)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6630284/"],
    ["2025 前沿 · Energies (2025) Look-Ahead Electromagnetic LWD Triaxial Sensitive Areas", "https://doi.org/10.3390/en18123014"]
  ],
  "209": [
    ["奠基专利 · J. M. Boyer (Northrop Corp.), US Patent 3,151,328 (1964) Directional Discontinuity Ring Radiator", "https://patents.google.com/patent/US3151328A/en"],
    ["经典文献 · J. M. Boyer, Electronics (Jan 1963) Hula-Hoop Antennas & IEEE TAP (1964) DDRR Theory", "https://en.wikipedia.org/wiki/DDRR_antenna"]
  ],
  "210": [
    ["历史源头 · H. Beggerow (1909) Zeppelin Airship End-Fed Half-Wave Wire & Stub Matching", "https://en.wikipedia.org/wiki/J-pole_antenna"],
    ["工程教材 · ARRL Antenna Book — The J-Pole & End-Fed Half-Wave Quarter-Wave Matching Section", "https://commons.wikimedia.org/wiki/File:J-pole_antenna_diagram.svg"]
  ],
  "211": [
    ["IEEE TAP 经典 · H. G. James, IEEE TAP 48(9), 1340–1348 (2000) Electrostatic Resonance-Cone Waves in the Ionosphere", "https://doi.org/10.1109/8.898766"],
    ["IEEE TAP 理论 · T. He, X.-W. Zhang, W. Y. Pan & K. Li, IEEE TAP 67(3), 1519–1526 (2019) VLF Linear Antenna in Anisotropic Plasma", "https://doi.org/10.1109/TAP.2018.2883637"],
    ["IEEE TAP 进展 · H. R. Zeng et al., IEEE TAP 70(8), 7124–7129 (2022) Arbitrarily Oriented VLF Linear Antennas in Ionospheric Plasma", "https://doi.org/10.1109/TAP.2022.3161448"],
    ["在轨实拍 · NASA STS-75 / TSS-1R 20-km Ionospheric Electrodynamic Tether Deployment", "https://en.wikipedia.org/wiki/TSS-1R"]
  ],
  "212": [
    ["奠基原著 · E. F. W. Alexanderson, Proc. IRE 8(4), 263–285 (1920) Transoceanic Radio Communication", "https://doi.org/10.1109/JRPROC.1920.220073"],
    ["世界遗产 · UNESCO Grimeton Radio Station (SAQ, 17.2 kHz, Varberg, Sweden)", "https://en.wikipedia.org/wiki/Grimeton_Radio_Station"]
  ],
  "213": [
    ["系统总述 · CHIME Collaboration, ApJS 261, 29 (2022) An Overview of CHIME (arXiv:2201.07869)", "https://arxiv.org/abs/2201.07869"],
    ["自然封面 · CHIME/FRB Collaboration, Nature 566, 230–234 (2019) Observations of Fast Radio Bursts at 400–800 MHz", "https://doi.org/10.1038/s41586-018-0867-7"]
  ],
  "214": [
    ["奠基专利 · C. C. Moore, US Patent 2,537,191 (1951) Loop-Type Directional Radio Antenna (HCJB Quito, 1942)", "https://patents.google.com/patent/US2537191A/en"],
    ["工程经典 · W. I. Orr (W6SAI), All About Cubical Quad Antennas & ARRL Antenna Book", "https://en.wikipedia.org/wiki/Quad_antenna"]
  ],
  "215": [
    ["奠基原著 · K. G. Jansky, Proc. IRE 21(10), 1387–1398 (1933) Electrical Disturbances Apparently of Extraterrestrial Origin", "https://doi.org/10.1109/JRPROC.1933.227458"],
    ["阵列原理 · E. Bruce (Bell Labs), Proc. IRE 19(8), 1406–1433 (1931) Developments in Short-Wave Directive Antennas", "https://doi.org/10.1109/JRPROC.1931.222473"]
  ],
  "216": [
    ["奠基原著 · S. N. Vlasov & I. M. Orlova, Radiophys. Quantum Electron. 17(1), 115–119 (1974) Quasioptical Waveguide Transformer", "https://doi.org/10.1007/BF01037072"],
    ["2025 前沿 · Micromachines 16(3), 308 (2025) Optimized Quasi-Optical Mode Converter for 210 GHz Gyrotron (PMC11944899)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11944899/"]
  ],
  "217": [
    ["硬件实拍 · W. Lin, R. W. Ziolkowski & J. Huang, Sensors 19(9), 1998 (2019) Electrically Small Huygens Dipole Prototype (PMC6540370)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6540370/"],
    ["IEEE TAP 经典 · M.-C. Tang, H. Wang & R. W. Ziolkowski, IEEE TAP 64(12), 5007–5016 (2016) Design and Testing of Simple, Electrically Small Huygens Dipole Antennas", "https://doi.org/10.1109/TAP.2016.2618854"]
  ],
  "218": [
    ["IEEE AP-M 经典 · Yu. N. Pariiskii, IEEE Antennas Propag. Mag. 35(4), 7–12 (1993) RATAN-600 Variable-Profile Reflector", "https://doi.org/10.1109/74.229840"],
    ["天文台档案 · Special Astrophysical Observatory (SAO RAS) 576-m RATAN-600 Radio Telescope", "https://en.wikipedia.org/wiki/RATAN-600"]
  ],
  "219": [
    ["奠基专利 · M. Traffie (N1HXA), US Patent 5,831,584 (1998) Compact Hexagonal Folded-Element Directional Antenna", "https://patents.google.com/patent/US5831584A/en"],
    ["宽带演进 · S. Hunt (G3TXQ), Broadband Hexbeam Geometry & Impedance Optimization", "https://en.wikipedia.org/wiki/Hexbeam"]
  ],
  "220": [
    ["经典综述 · J. S. Belrose, IEEE Antennas Propag. Mag. 46(3), 135–140 (2004) Terminated Folded Dipole (T2FD)", "https://en.wikipedia.org/wiki/T2FD_antenna"],
    ["历史源流 · G. L. Countryman (W3HH), QST (1949) & US Navy Broadband Ship-to-Shore HF Wire", "https://commons.wikimedia.org/wiki/File:T2FD_Antenna--highlighted_components.png"]
  ],
  "221": [
    ["奠基原著 · A. Alford, Proc. IRE (1946) & G. Sinclair, Proc. IRE 36(12), 1487–1492 (1948) Patterns of Slotted-Cylinder Antennas", "https://doi.org/10.1109/JRPROC.1948.232950"],
    ["工程实物 · Wikimedia Commons 100-Foot UHF/VHF Slotted-Cylinder Broadcast Pylon Antenna", "https://commons.wikimedia.org/wiki/File:2021_09_18_kmax-kovr-kxtv_24.jpg"]
  ],
  "222": [
    ["历史专著 · S. Silver (Ed.), Microwave Antenna Theory and Design (MIT Rad Lab Series Vol. 12, 1949) Variable-Width Waveguide Scanner", "https://en.wikipedia.org/wiki/AN/APQ-7"],
    ["雷达档案 · L. W. Alvarez (1943) AN/APQ-7 Eagle 16-ft X-Band Electromechanical Waveguide Scanner", "https://commons.wikimedia.org/wiki/File:Eagle_antenna_under_B-29_of_501BG.jpg"]
  ],
  "223": [
    ["奠基原著 · P. Antonik, M. C. Wicks, H. D. Griffiths & C. J. Baker, IEEE Radar Conf. (2006) Frequency Diverse Array Radars", "https://doi.org/10.1109/RADAR.2006.1631800"],
    ["2025 实拍 · Sensors 25(1), 193 (2025) Design and Implementation of a BPSK Frequency Diverse Array (PMC11722961)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11722961/"],
    ["2026 前沿 · Sensors 26 (2026) Enhanced Range Resolution Beamforming for Subarray-Based FDA (PMC13074320)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13074320/"]
  ]
};
