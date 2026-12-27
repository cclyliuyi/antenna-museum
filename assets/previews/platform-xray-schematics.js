// Precision SVG X-Ray Cutaway Blueprint Overlays & Antenna Close-Up Cross-Section Schematics
// Pure string-returning functions (zero DOM dependencies, unit-testable).

export function renderPlatformWireframeSvg(platform, activeHotspotId = null) {
  const kind = platform?.wireframeKind || '';
  const hotspots = platform?.hotspots || [];

  // Build platform-specific subtle structural X-ray blueprint vectors (viewBox 1600x900 = 16:9)
  let blueprint = '';
  if (kind === 'stealth_fighter') {
    blueprint = `
      <!-- Subtle airframe structural X-ray lines -->
      <path d="M1395 688 L1245 628 L1045 535 L760 400 L545 312 L430 345 L260 398 L410 432 L292 548 L672 528 L985 620 L1275 684 Z"
            fill="none" stroke="rgba(45,212,191,0.42)" stroke-width="2" stroke-dasharray="8 6"/>
      <!-- Nose FSS Radome & tilted AESA plane -->
      <path d="M1280 612 Q1322 650 1308 696" fill="none" stroke="rgba(251,191,36,0.9)" stroke-width="3.5"/>
      <path d="M1316 636 L1382 676 M1312 656 L1392 688 M1306 674 L1375 696" stroke="rgba(45,212,191,0.55)" stroke-width="1.6"/>
      <!-- Wing leading-edge internal Vivaldi bus -->
      <path d="M312 562 L690 524" stroke="rgba(251,191,36,0.85)" stroke-width="3" stroke-dasharray="10 5"/>
      <path d="M770 302 L995 270" stroke="rgba(45,212,191,0.45)" stroke-width="2" stroke-dasharray="8 5"/>
      <!-- Dorsal conformal MADL aperture -->
      <polygon points="815,392 910,418 892,442 798,415" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.85)" stroke-width="2"/>
      <!-- Side chine cavity slot -->
      <rect x="965" y="534" width="64" height="22" transform="rotate(14 997 545)" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.85)" stroke-width="2"/>
      <!-- Vertical tail leading-edge HF notch -->
      <path d="M625 245 L685 110 L718 145 L672 252" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.85)" stroke-width="2.2"/>
    `;
  } else if (kind === 'cell_tower') {
    blueprint = `
      <!-- Monopole RF feeder spine & sector radome cutaways -->
      <line x1="800" y1="68" x2="800" y2="768" stroke="rgba(45,212,191,0.45)" stroke-width="2" stroke-dasharray="8 6"/>
      <!-- 5G AAU patch matrix glow -->
      <rect x="838" y="82" width="44" height="64" rx="3" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.9)" stroke-width="2"/>
      <path d="M848 96 H872 M848 110 H872 M848 124 H872 M848 138 H872" stroke="rgba(251,191,36,0.75)" stroke-width="1.5"/>
      <!-- 4G Sector dipole column -->
      <rect x="720" y="205" width="32" height="118" rx="3" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.9)" stroke-width="2"/>
      <path d="M726 226 L746 244 M746 226 L726 244 M726 262 L746 280 M746 262 L726 280 M726 296 L746 314 M746 296 L726 314" stroke="rgba(251,191,36,0.85)" stroke-width="1.6"/>
      <!-- Microwave dish beam cone -->
      <ellipse cx="722" cy="388" rx="36" ry="48" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.9)" stroke-width="2"/>
      <path d="M685 388 L560 356 M685 388 L560 420" stroke="rgba(45,212,191,0.65)" stroke-width="1.8" stroke-dasharray="6 5"/>
      <!-- GPS upward sky hemisphere -->
      <path d="M845 368 Q880 326 915 368" fill="none" stroke="rgba(45,212,191,0.85)" stroke-width="2" stroke-dasharray="4 4"/>
      <!-- RRU feeder bus -->
      <rect x="742" y="512" width="118" height="58" rx="4" fill="rgba(45,212,191,0.14)" stroke="rgba(45,212,191,0.75)" stroke-width="2" stroke-dasharray="6 4"/>
    `;
  } else if (kind === 'laptop_tablet') {
    blueprint = `
      <!-- Laptop bezel FPC PIFA left & right of webcam -->
      <path d="M315 212 L428 202 M476 198 L592 188" stroke="rgba(251,191,36,0.92)" stroke-width="4" stroke-linecap="round"/>
      <path d="M315 212 L345 595 M592 188 L645 568" stroke="rgba(45,212,191,0.48)" stroke-width="1.6" stroke-dasharray="6 5"/>
      <!-- Laptop dielectric clutch hinge window -->
      <path d="M298 632 L726 572" stroke="rgba(45,212,191,0.88)" stroke-width="6" stroke-dasharray="14 6"/>
      <!-- Palmrest NFC coil -->
      <ellipse cx="722" cy="676" rx="56" ry="22" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.85)" stroke-width="2"/>
      <!-- Tablet frame antenna splits -->
      <path d="M1384 316 L1432 325 M1332 548 L1378 558" stroke="rgba(251,191,36,0.95)" stroke-width="4"/>
      <path d="M1426 332 L1356 544" stroke="rgba(45,212,191,0.82)" stroke-width="2.6" stroke-dasharray="10 5"/>
      <!-- Tablet top stylus wireless dock -->
      <rect x="1142" y="232" width="212" height="22" rx="8" transform="rotate(8 1248 243)" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.88)" stroke-width="2"/>
    `;
  } else if (kind === 'smartphone') {
    blueprint = `
      <!-- Left phone titanium frame slot radiator segments -->
      <line x1="688" y1="186" x2="722" y2="186" stroke="rgba(251,191,36,0.95)" stroke-width="4.5"/>
      <line x1="688" y1="726" x2="722" y2="726" stroke="rgba(251,191,36,0.95)" stroke-width="4.5"/>
      <path d="M704 190 L704 340 M704 645 L704 722" stroke="rgba(45,212,191,0.82)" stroke-width="3" stroke-dasharray="8 5"/>
      <!-- Left phone mmWave side AiP capsule window -->
      <rect x="692" y="492" width="24" height="96" rx="10" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <path d="M722 540 L785 516 M722 540 L785 564" stroke="rgba(45,212,191,0.7)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Right phone top UWB & LDS frame zone -->
      <rect x="928" y="152" width="142" height="145" rx="22" fill="rgba(45,212,191,0.12)" stroke="rgba(45,212,191,0.82)" stroke-width="2" stroke-dasharray="7 4"/>
      <!-- Right phone back Qi / NFC coil -->
      <circle cx="1014" cy="452" r="74" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.9)" stroke-width="2.6"/>
      <circle cx="1014" cy="452" r="56" fill="none" stroke="rgba(251,191,36,0.65)" stroke-width="1.8" stroke-dasharray="6 4"/>
    `;
  } else if (kind === 'aesthetic_router') {
    blueprint = `
      <!-- Conical mountain-peak internal 3D dipole axis -->
      <polygon points="802,135 612,670 992,670" fill="none" stroke="rgba(45,212,191,0.5)" stroke-width="2" stroke-dasharray="8 6"/>
      <!-- Stacked 5/6 GHz coaxial dipole elements inside cone -->
      <line x1="802" y1="215" x2="802" y2="435" stroke="rgba(251,191,36,0.92)" stroke-width="4"/>
      <path d="M755 275 L730 415 M849 275 L874 415" stroke="rgba(251,191,36,0.75)" stroke-width="2.4" stroke-dasharray="8 4"/>
      <!-- Omnidirectional azimuthal ring waves -->
      <ellipse cx="802" cy="310" rx="145" ry="34" fill="none" stroke="rgba(45,212,191,0.65)" stroke-width="1.8" stroke-dasharray="8 6"/>
      <!-- Lower skirt 2.4 GHz conformal ring -->
      <ellipse cx="802" cy="540" rx="168" ry="38" fill="rgba(45,212,191,0.1)" stroke="rgba(45,212,191,0.85)" stroke-width="2"/>
      <!-- Base shield & NFC -->
      <ellipse cx="802" cy="672" rx="225" ry="34" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.85)" stroke-width="2"/>
      <!-- Right foreground PCB meander highlight -->
      <polygon points="1032,745 1170,680 1365,768 1255,868" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4"/>
      <circle cx="1392" cy="648" r="44" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.9)" stroke-width="2"/>
    `;
  } else if (kind === 'aegis_destroyer') {
    blueprint = `
      <!-- Superstructure & integrated RF mast X-ray contour -->
      <polygon points="722,386 832,386 832,482 722,482" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.92)" stroke-width="2.6"/>
      <!-- Faceted integrated mast X-band / EW panels -->
      <polygon points="782,198 848,198 872,332 758,332" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.88)" stroke-width="2.2"/>
      <!-- Mast peak TACAN omni azimuth ring -->
      <ellipse cx="818" cy="105" rx="74" ry="18" fill="none" stroke="rgba(251,191,36,0.85)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Aft twin SATCOM domes & satellite uplink rays -->
      <circle cx="1098" cy="286" r="30" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.9)" stroke-width="2"/>
      <circle cx="1152" cy="294" r="30" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.9)" stroke-width="2"/>
      <path d="M1122 260 L1182 145" stroke="rgba(45,212,191,0.7)" stroke-width="2" stroke-dasharray="6 5"/>
      <!-- Forward tilted HF whips -->
      <path d="M412 385 L478 552 M458 396 L520 558" stroke="rgba(45,212,191,0.9)" stroke-width="2.6"/>
      <path d="M405 462 Q462 435 516 462" fill="none" stroke="rgba(251,191,36,0.75)" stroke-width="1.8" stroke-dasharray="5 4"/>
    `;
  } else if (kind === 'smartwatch_band') {
    blueprint = `
      <!-- Left smartwatch titanium bezel ring radiator & splits -->
      <circle cx="318" cy="456" r="142" fill="none" stroke="rgba(251,191,36,0.9)" stroke-width="3.2" stroke-dasharray="18 8"/>
      <line x1="312" y1="304" x2="312" y2="332" stroke="rgba(45,212,191,0.95)" stroke-width="4"/>
      <line x1="448" y1="406" x2="472" y2="394" stroke="rgba(45,212,191,0.95)" stroke-width="4"/>
      <!-- Crown & side LDS bracket -->
      <path d="M430 355 Q466 396 456 455" fill="none" stroke="rgba(45,212,191,0.88)" stroke-width="3"/>
      <!-- Center smartwatch rear NFC / Qi hollow coil -->
      <circle cx="832" cy="452" r="92" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.92)" stroke-width="2.8"/>
      <circle cx="832" cy="452" r="68" fill="none" stroke="rgba(45,212,191,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Upper GNSS case coupling arc -->
      <path d="M722 365 Q768 312 836 312" fill="none" stroke="rgba(45,212,191,0.88)" stroke-width="2.8" stroke-dasharray="7 4"/>
      <!-- Right sports band curved FPC strip -->
      <rect x="1282" y="295" width="54" height="285" rx="22" fill="rgba(45,212,191,0.12)" stroke="rgba(251,191,36,0.85)" stroke-width="2.4" stroke-dasharray="9 5"/>
    `;
  } else if (kind === 'tws_earbuds') {
    blueprint = `
      <!-- Left earbud stem LDS IFA trace -->
      <path d="M366 380 V612 H402 V420" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.92)" stroke-width="2.8"/>
      <path d="M372 440 H396 M372 480 H396 M372 520 H396" stroke="rgba(45,212,191,0.75)" stroke-width="1.8"/>
      <!-- Left earbud top dome ceramic chip -->
      <ellipse cx="384" cy="342" rx="46" ry="30" fill="rgba(45,212,191,0.15)" stroke="rgba(45,212,191,0.88)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Center earbud NFMI head-crossing magnetic field lines -->
      <circle cx="656" cy="422" r="40" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4"/>
      <path d="M615 405 Q520 355 435 395 M615 445 Q520 495 435 445" fill="none" stroke="rgba(45,212,191,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Center earbud stem tail choke / touch decoupling -->
      <path d="M555 585 L625 535" stroke="rgba(45,212,191,0.9)" stroke-width="3.2" stroke-dasharray="8 4"/>
      <!-- Charging case base Qi & UWB coil -->
      <ellipse cx="1088" cy="580" rx="145" ry="44" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.88)" stroke-width="2.4"/>
      <ellipse cx="1088" cy="580" rx="102" ry="28" fill="none" stroke="rgba(45,212,191,0.75)" stroke-width="1.8" stroke-dasharray="5 4"/>
    `;
  } else if (kind === 'xr_glasses') {
    blueprint = `
      <!-- Headset upper aluminum forehead Wi-Fi 7 MIMO slot -->
      <path d="M475 378 Q615 332 762 325" fill="none" stroke="rgba(251,191,36,0.95)" stroke-width="4" stroke-dasharray="14 5"/>
      <!-- Front glass visor 60 GHz AiP array & scan beams -->
      <rect x="576" y="476" width="96" height="46" rx="8" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4"/>
      <path d="M676 498 L792 456 M676 498 L802 498 M676 498 L792 540" stroke="rgba(45,212,191,0.72)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Side audio strap BT / UWB zone -->
      <rect x="214" y="456" width="118" height="58" rx="22" transform="rotate(14 273 485)" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.9)" stroke-width="2.2"/>
      <!-- AR Smart Glasses right sculpted temple FPC dipole -->
      <path d="M1310 558 L1495 488" stroke="rgba(251,191,36,0.95)" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M1325 572 L1505 504" stroke="rgba(45,212,191,0.68)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- AR Glasses nose bridge LCP interconnect -->
      <path d="M982 478 Q1105 505 1265 556" fill="none" stroke="rgba(45,212,191,0.88)" stroke-width="2.6" stroke-dasharray="7 4"/>
    `;
  } else if (kind === 'smart_home_trio') {
    blueprint = `
      <!-- OLED TV bottom chin dual-band FPC MIMO antennas -->
      <path d="M312 628 L525 596 M610 584 L865 546" stroke="rgba(251,191,36,0.94)" stroke-width="4.5" stroke-linecap="round"/>
      <!-- TV stand NFC / BT hub -->
      <ellipse cx="566" cy="672" rx="82" ry="20" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.88)" stroke-width="2.2"/>
      <!-- Smart Speaker top touch ring omni dipole array -->
      <ellipse cx="1176" cy="372" rx="108" ry="26" fill="rgba(251,191,36,0.15)" stroke="rgba(251,191,36,0.94)" stroke-width="2.6"/>
      <ellipse cx="1176" cy="372" rx="148" ry="36" fill="none" stroke="rgba(45,212,191,0.65)" stroke-width="1.8" stroke-dasharray="7 5"/>
      <!-- Smart Speaker mid-body vertical Thread/Zigbee mesh radiator -->
      <rect x="1142" y="458" width="68" height="114" rx="8" fill="rgba(45,212,191,0.12)" stroke="rgba(45,212,191,0.88)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Remote control front PCB meander zone -->
      <polygon points="902,718 1022,702 1148,754 1035,786" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4"/>
    `;
  } else if (kind === 'smart_ev_car') {
    blueprint = `
      <!-- Roof shark-fin multi-band dome & roof ground plane -->
      <polygon points="1038,274 1102,250 1114,278" fill="rgba(251,191,36,0.28)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <ellipse cx="1078" cy="264" rx="92" ry="22" fill="none" stroke="rgba(45,212,191,0.75)" stroke-width="1.8" stroke-dasharray="6 4"/>
      <!-- Front bumper 77 GHz forward radar & cone -->
      <rect x="242" y="552" width="58" height="44" rx="5" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
      <path d="M242 574 L74 522 M242 574 L68 574 M242 574 L74 626" stroke="rgba(45,212,191,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Rear fastback glass printed silver antenna grid -->
      <path d="M1132 308 L1288 372 M1152 330 L1272 378 M1172 350 L1254 384" stroke="rgba(251,191,36,0.9)" stroke-width="2.6"/>
      <!-- Door handle & B-pillar UWB / NFC anchor -->
      <rect x="954" y="422" width="76" height="34" rx="6" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.92)" stroke-width="2.2"/>
      <circle cx="992" cy="439" r="52" fill="none" stroke="rgba(45,212,191,0.55)" stroke-width="1.6" stroke-dasharray="5 4"/>
      <!-- Front wheel TPMS rotating 433 MHz link -->
      <circle cx="608" cy="624" r="96" fill="none" stroke="rgba(251,191,36,0.85)" stroke-width="2.4" stroke-dasharray="10 6"/>
    `;
  } else if (kind === 'widebody_airliner') {
    blueprint = `
      <!-- Fuselage spine X-ray line -->
      <path d="M350 432 L1445 556" stroke="rgba(45,212,191,0.42)" stroke-width="2" stroke-dasharray="8 6"/>
      <!-- Nose radome weather radar & forward scan cone -->
      <path d="M1425 538 Q1475 568 1445 612" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.95)" stroke-width="3"/>
      <path d="M1482 576 L1582 544 M1482 576 L1588 576 M1482 576 L1582 608" stroke="rgba(45,212,191,0.75)" stroke-width="2" stroke-dasharray="5 4"/>
      <!-- Dorsal SATCOM hump & sky uplink -->
      <ellipse cx="632" cy="420" rx="58" ry="18" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
      <path d="M632 402 L688 265 M632 402 L605 262" stroke="rgba(45,212,191,0.72)" stroke-width="1.8" stroke-dasharray="6 4"/>
      <!-- Dorsal VHF / ATC / TCAS blade series -->
      <path d="M742 428 L748 408 M864 434 L870 412 M1112 454 L1118 432" stroke="rgba(45,212,191,0.95)" stroke-width="3.2"/>
      <!-- Tall vertical tail leading-edge HF notch -->
      <path d="M325 224 L438 416 L402 424 L305 234 Z" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.9)" stroke-width="2.4"/>
      <!-- Belly radar altimeter downward beam -->
      <rect x="626" y="576" width="66" height="18" rx="3" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.92)" stroke-width="2.2"/>
      <path d="M659 596 L625 712 M659 596 L693 712" stroke="rgba(251,191,36,0.72)" stroke-width="1.8" stroke-dasharray="5 4"/>
    `;
  } else if (kind === 'wireless_peripherals') {
    blueprint = `
      <!-- Keyboard top-right plastic RF window & aluminum shell outline -->
      <rect x="615" y="294" width="112" height="44" rx="6" transform="rotate(-14 671 316)" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
      <!-- Mouse front edge PCB meander zone -->
      <ellipse cx="978" cy="396" rx="54" ry="26" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4"/>
      <!-- USB Nano dongle link arc to mouse -->
      <circle cx="928" cy="548" r="28" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.2"/>
      <path d="M936 520 Q952 468 968 422" fill="none" stroke="rgba(45,212,191,0.85)" stroke-width="2" stroke-dasharray="5 4"/>
      <!-- Gamepad top bumper diversity array & center NFC -->
      <path d="M1238 358 Q1312 316 1404 334" fill="none" stroke="rgba(251,191,36,0.95)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="1408" cy="450" r="46" fill="rgba(45,212,191,0.14)" stroke="rgba(45,212,191,0.86)" stroke-width="2" stroke-dasharray="6 4"/>
    `;
  } else if (kind === 'satphone_walkie') {
    blueprint = `
      <!-- Satellite phone top QHA helix & upward hemisphere -->
      <rect x="556" y="92" width="46" height="196" rx="14" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
      <path d="M476 150 Q579 34 682 150" fill="none" stroke="rgba(45,212,191,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Beidou top rear patch -->
      <rect x="612" y="346" width="84" height="58" rx="6" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.9)" stroke-width="2"/>
      <!-- Walkie-talkie rubber-duck helical whip & azimuth pattern -->
      <line x1="920" y1="86" x2="920" y2="412" stroke="rgba(251,191,36,0.94)" stroke-width="4" stroke-dasharray="8 4"/>
      <ellipse cx="920" cy="225" rx="108" ry="26" fill="none" stroke="rgba(45,212,191,0.78)" stroke-width="1.8" stroke-dasharray="6 4"/>
      <!-- Walkie-talkie chassis counterpoise -->
      <rect x="898" y="422" width="142" height="335" rx="18" fill="rgba(45,212,191,0.1)" stroke="rgba(45,212,191,0.72)" stroke-width="2" stroke-dasharray="7 5"/>
      <!-- Satphone bottom cellular fallback -->
      <rect x="570" y="688" width="136" height="44" rx="8" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.86)" stroke-width="2"/>
    `;
  } else if (kind === 'mmwave_appliances') {
    blueprint = `
      <!-- Wall AC bottom 60 GHz sensor bar & downward fan scan -->
      <rect x="498" y="348" width="108" height="24" rx="4" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <path d="M552 374 L436 510 M552 374 L552 522 M552 374 L668 510" stroke="rgba(45,212,191,0.74)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- AC left plastic shell Wi-Fi module -->
      <rect x="218" y="220" width="76" height="62" rx="6" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.88)" stroke-width="2"/>
      <!-- Ceiling presence light center radar cone -->
      <circle cx="800" cy="632" r="44" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.92)" stroke-width="2.2"/>
      <path d="M768 666 L690 795 M832 666 L910 795" stroke="rgba(45,212,191,0.74)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Smart door lock top glass NFC + UWB zone -->
      <rect x="1220" y="254" width="72" height="145" rx="10" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
      <!-- Smart lock lower Wi-Fi/BLE zone -->
      <rect x="1220" y="535" width="72" height="118" rx="10" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.88)" stroke-width="2"/>
    `;
  } else if (kind === 'microwave_oven') {
    blueprint = `
      <!-- Right side housing magnetron & waveguide channel -->
      <rect x="1285" y="346" width="84" height="170" rx="8" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
      <path d="M1285 420 H1042" stroke="rgba(251,191,36,0.95)" stroke-width="4" stroke-dasharray="10 5"/>
      <!-- Cavity right-wall mica waveguide aperture -->
      <rect x="936" y="342" width="132" height="148" rx="6" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <!-- Standing wave modes inside resonant chamber -->
      <path d="M620 430 Q715 350 810 430 T980 430 M620 530 Q715 610 810 530 T980 530" fill="none" stroke="rgba(251,191,36,0.75)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Open door perforated cutoff waveguide mesh -->
      <rect x="268" y="286" width="232" height="362" rx="10" fill="rgba(45,212,191,0.12)" stroke="rgba(45,212,191,0.9)" stroke-width="2.2" stroke-dasharray="6 4"/>
      <!-- Door perimeter lambda/4 choke seal -->
      <rect x="218" y="232" width="322" height="476" rx="14" fill="none" stroke="rgba(251,191,36,0.92)" stroke-width="3.2" stroke-dasharray="14 6"/>
    `;
  } else if (kind === 'rfid_nfc_etc') {
    blueprint = `
      <!-- Left UHF RFID meander dipole & T-match center -->
      <rect x="115" y="384" width="398" height="206" rx="10" transform="rotate(-4 314 487)" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4"/>
      <circle cx="314" cy="486" r="34" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.94)" stroke-width="2.2"/>
      <!-- Center smart card perimeter NFC coil loop -->
      <rect x="618" y="324" width="362" height="232" rx="12" fill="none" stroke="rgba(251,191,36,0.95)" stroke-width="3.5"/>
      <rect x="634" y="340" width="330" height="200" rx="8" fill="none" stroke="rgba(45,212,191,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Right ETC OBU top 5.8 GHz circular patch & upward beam -->
      <polygon points="1182,272 1352,294 1326,356 1158,334" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <path d="M1255 292 L1296 155 M1255 292 L1220 158" stroke="rgba(45,212,191,0.78)" stroke-width="2" stroke-dasharray="5 4"/>
      <!-- ETC lower BLE / solar panel zone -->
      <rect x="1098" y="420" width="218" height="162" rx="10" transform="rotate(11 1207 501)" fill="rgba(45,212,191,0.12)" stroke="rgba(45,212,191,0.85)" stroke-width="2"/>
    `;
  } else if (kind === 'hsr_train') {
    blueprint = `
      <!-- Roof 5G-R / GSM-R streamlined shark-fin series -->
      <path d="M372 346 L422 308 L442 346 M452 346 L496 312 L522 346 M678 346 L716 314 L734 346" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <!-- Roof GNSS / 5G broadband dome -->
      <ellipse cx="784" cy="324" rx="44" ry="20" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <path d="M784 304 L784 210 M784 304 L832 222" stroke="rgba(45,212,191,0.72)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Cabin interior ceiling DAS patches -->
      <path d="M250 434 H845" stroke="rgba(45,212,191,0.8)" stroke-width="3" stroke-dasharray="14 8"/>
      <!-- Front bogie underbody 27 MHz Balise interrogation coil -->
      <rect x="965" y="576" width="118" height="44" rx="6" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <path d="M1024 622 L994 676 M1024 622 L1054 676" stroke="rgba(45,212,191,0.85)" stroke-width="2" stroke-dasharray="4 3"/>
      <!-- Pantograph 25 kV EMC isolation zone -->
      <circle cx="322" cy="278" r="64" fill="none" stroke="rgba(251,191,36,0.78)" stroke-width="2" stroke-dasharray="8 5"/>
    `;
  } else if (kind === 'das_tunnel') {
    blueprint = `
      <!-- Left subway tunnel wall leaky-feeder coax slot runs -->
      <path d="M180 230 V350 L565 445 M215 470 L565 562" fill="none" stroke="rgba(251,191,36,0.95)" stroke-width="4" stroke-dasharray="14 6"/>
      <path d="M295 452 L390 540 M355 468 L445 556 M420 486 L505 572" stroke="rgba(45,212,191,0.78)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Center ceiling UFO omnidirectional DAS dome & cone rays -->
      <ellipse cx="882" cy="278" rx="92" ry="30" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <path d="M882 308 L735 480 M882 308 L882 495 M882 308 L1030 480" stroke="rgba(45,212,191,0.75)" stroke-width="1.8" stroke-dasharray="6 4"/>
      <!-- Atrium right wall directional sector panel -->
      <rect x="1085" y="286" width="44" height="145" rx="6" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <path d="M1082 356 L925 320 M1082 356 L920 398" stroke="rgba(251,191,36,0.72)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Right elevator shaft top downward LPDA/Yagi beam -->
      <rect x="1256" y="216" width="84" height="148" rx="8" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.94)" stroke-width="2.2"/>
      <path d="M1298 368 L1245 560 M1298 368 L1298 565 M1298 368 L1352 560" stroke="rgba(45,212,191,0.85)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Mall lower corridor pRRU node -->
      <ellipse cx="896" cy="522" rx="68" ry="18" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.9)" stroke-width="2"/>
    `;
  } else if (kind === 'broadcast_tower') {
    blueprint = `
      <!-- Left TV tower top slotted-cylinder pylon & omnidirectional waves -->
      <rect x="386" y="42" width="28" height="156" rx="4" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <path d="M350 112 Q280 112 240 132 M450 112 Q520 112 560 132" fill="none" stroke="rgba(45,212,191,0.85)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Left TV tower FM stacked dipole bay -->
      <rect x="372" y="198" width="56" height="80" rx="6" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.92)" stroke-width="2"/>
      <!-- Left TV tower STL microwave relay link -->
      <circle cx="400" cy="324" r="38" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.88)" stroke-width="2"/>
      <path d="M438 324 H610" stroke="rgba(251,191,36,0.75)" stroke-width="2" stroke-dasharray="8 4"/>
      <!-- Center guyed AM monopole tower + base ceramic insulator & ground radials -->
      <line x1="800" y1="168" x2="800" y2="790" stroke="rgba(251,191,36,0.92)" stroke-width="4" stroke-dasharray="14 6"/>
      <rect x="772" y="772" width="56" height="58" rx="6" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <path d="M800 830 L640 855 M800 830 L960 855 M800 830 L710 865 M800 830 L890 865" stroke="rgba(45,212,191,0.78)" stroke-width="1.8" stroke-dasharray="5 3"/>
      <!-- Right HF rotatable LPDA array -->
      <polygon points="1010,232 1380,224 1365,332 1030,322" fill="rgba(45,212,191,0.14)" stroke="rgba(45,212,191,0.92)" stroke-width="2.4"/>
      <path d="M1200 228 L1080 120 M1200 228 L1320 120" stroke="rgba(251,191,36,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
    `;
  } else if (kind === 'awacs_jet') {
    blueprint = `
      <!-- Dorsal massive circular rotodome radar & 360° scan ring -->
      <ellipse cx="928" cy="236" rx="208" ry="44" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.96)" stroke-width="2.8"/>
      <ellipse cx="928" cy="236" rx="275" ry="62" fill="none" stroke="rgba(45,212,191,0.72)" stroke-width="1.8" stroke-dasharray="10 6"/>
      <path d="M902 280 L885 436 M964 280 L990 456" stroke="rgba(45,212,191,0.8)" stroke-width="2.4" stroke-dasharray="6 4"/>
      <!-- Forward cheek conformal ESM interferometer blister -->
      <rect x="448" y="544" width="138" height="46" rx="14" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <!-- Nose dielectric weather radar -->
      <path d="M170 600 Q206 560 250 572 V642 Q200 648 170 600 Z" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.92)" stroke-width="2.2"/>
      <!-- Dorsal SATCOM & Link-16 spine -->
      <path d="M460 456 H740" stroke="rgba(45,212,191,0.88)" stroke-width="3" stroke-dasharray="10 6"/>
      <!-- Tall vertical tail HF probe & notch -->
      <path d="M1140 120 H1240 L1212 330 L1145 330 Z" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.88)" stroke-width="2.2" stroke-dasharray="8 5"/>
    `;
  } else if (kind === 'male_uav') {
    blueprint = `
      <!-- Bulbous forward upper nose SATCOM dome & upward satellite beam -->
      <path d="M425 466 Q455 376 588 386 Q632 418 632 468 Z" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.95)" stroke-width="2.6"/>
      <path d="M530 382 L495 190 M530 382 L565 190" stroke="rgba(45,212,191,0.82)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Dorsal CRPA 7-element anti-jam disc -->
      <ellipse cx="688" cy="390" rx="46" ry="18" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.95)" stroke-width="2.2"/>
      <!-- Ventral elongated SAR radar pod & side-looking swath -->
      <rect x="656" y="502" width="272" height="72" rx="18" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.95)" stroke-width="2.6"/>
      <path d="M792 574 L680 725 M792 574 L905 725" stroke="rgba(45,212,191,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Ventral forward C-band LOS teardrop pod -->
      <circle cx="642" cy="534" r="24" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.94)" stroke-width="2"/>
      <!-- Right V-tail conformal VHF/UHF fin leading edge -->
      <path d="M1046 426 L1248 258 L1272 276 L1082 440 Z" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.9)" stroke-width="2.2" stroke-dasharray="8 4"/>
    `;
  } else if (kind === 'multirotor_drone') {
    blueprint = `
      <!-- Top white cylindrical RTK GNSS dome & skyward cone -->
      <rect x="756" y="190" width="112" height="92" rx="18" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M812 188 L715 72 M812 188 L812 58 M812 188 L910 72" stroke="rgba(45,212,191,0.82)" stroke-width="2" stroke-dasharray="5 4"/>
      <!-- Front-left hollow carbon landing leg hidden OcuSync dipole -->
      <path d="M726 520 L656 765" stroke="rgba(251,191,36,0.96)" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 6"/>
      <ellipse cx="690" cy="656" rx="74" ry="26" fill="none" stroke="rgba(45,212,191,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Opposite carbon arm / MIMO spatial diversity dipole -->
      <path d="M1110 380 L1375 346" stroke="rgba(45,212,191,0.92)" stroke-width="5" stroke-dasharray="12 6"/>
      <!-- Belly downward 24/60 GHz mmWave terrain-follow radar -->
      <rect x="838" y="492" width="84" height="58" rx="8" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.94)" stroke-width="2.2"/>
      <path d="M880 552 L820 690 M880 552 L940 690" stroke="rgba(45,212,191,0.8)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Front nose 5G cellular & ADS-B patch -->
      <rect x="975" y="366" width="94" height="56" rx="10" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.92)" stroke-width="2"/>
    `;
  } else if (kind === 'helicopter') {
    blueprint = `
      <!-- Mast-mounted 35 GHz Longbow millimeter-wave radar dome -->
      <ellipse cx="772" cy="152" rx="86" ry="38" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <ellipse cx="772" cy="152" rx="146" ry="52" fill="none" stroke="rgba(45,212,191,0.76)" stroke-width="1.8" stroke-dasharray="8 5"/>
      <!-- Tail boom horizontal HF towel-bar antenna rail -->
      <rect x="1032" y="520" width="256" height="32" rx="8" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M1160 516 L1160 365 M1160 516 L1100 385 M1160 516 L1220 385" stroke="rgba(45,212,191,0.8)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Vertical tail top VHF whip -->
      <line x1="1384" y1="120" x2="1384" y2="320" stroke="rgba(45,212,191,0.95)" stroke-width="4" stroke-dasharray="10 5"/>
      <!-- Aft nacelle anti-rotor-chop GPS / SATCOM dome -->
      <circle cx="1056" cy="368" r="34" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.94)" stroke-width="2.2"/>
      <!-- Ventral VHF/UHF/IFF blade zone -->
      <rect x="938" y="608" width="76" height="52" rx="8" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.92)" stroke-width="2"/>
    `;
  } else if (kind === 'airship_balloon') {
    blueprint = `
      <!-- Airship internal translucent envelope huge UHF phased array frame -->
      <rect x="478" y="302" width="278" height="178" rx="14" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.95)" stroke-width="2.6" stroke-dasharray="10 5"/>
      <path d="M510 350 H724 M510 392 H724 M510 434 H724 M564 316 V466 M618 316 V466 M672 316 V466" stroke="rgba(45,212,191,0.72)" stroke-width="1.6"/>
      <!-- Gondola ventral SATCOM dome & HAPS 5G multi-beam cone -->
      <circle cx="672" cy="642" r="46" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
      <path d="M672 688 L556 835 M672 688 V842 M672 688 L788 835" stroke="rgba(45,212,191,0.78)" stroke-width="1.8" stroke-dasharray="6 4"/>
      <!-- Weather balloon radiosonde box & dangling 403 MHz monopole wire -->
      <rect x="1302" y="556" width="56" height="52" rx="8" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.94)" stroke-width="2.2"/>
      <line x1="1344" y1="612" x2="1344" y2="778" stroke="rgba(251,191,36,0.96)" stroke-width="4" stroke-dasharray="10 5"/>
      <ellipse cx="1344" cy="706" rx="84" ry="26" fill="none" stroke="rgba(45,212,191,0.75)" stroke-width="1.8" stroke-dasharray="5 4"/>
    `;
  } else if (kind === 'ocean_vessel') {
    blueprint = `
      <!-- Bridge mast top X/S rotating slotted waveguide crossbar radar -->
      <rect x="1156" y="106" width="118" height="44" rx="8" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.4"/>
      <ellipse cx="1216" cy="128" rx="145" ry="28" fill="none" stroke="rgba(45,212,191,0.78)" stroke-width="1.8" stroke-dasharray="8 5"/>
      <!-- Twin white spherical maritime SATCOM radomes -->
      <circle cx="1150" cy="206" r="28" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.95)" stroke-width="2.2"/>
      <circle cx="1256" cy="212" r="28" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.95)" stroke-width="2.2"/>
      <path d="M1150 176 L1110 68 M1256 182 L1296 72" stroke="rgba(251,191,36,0.8)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Bridge wing VHF/AIS fiberglass whips -->
      <line x1="1306" y1="126" x2="1306" y2="250" stroke="rgba(251,191,36,0.92)" stroke-width="3.2" stroke-dasharray="8 4"/>
      <!-- Bow mast GMDSS MF/HF whip -->
      <line x1="292" y1="382" x2="292" y2="560" stroke="rgba(45,212,191,0.92)" stroke-width="3.5" stroke-dasharray="10 5"/>
    `;
  } else if (kind === 'usv_boat') {
    blueprint = `
      <!-- Deckhouse low-profile FMCW solid-state marine radar disc -->
      <ellipse cx="802" cy="380" rx="82" ry="26" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <ellipse cx="802" cy="380" rx="142" ry="42" fill="none" stroke="rgba(45,212,191,0.72)" stroke-width="1.8" stroke-dasharray="8 5"/>
      <!-- Aft deck tilted flat-panel LEO SATCOM phased array -->
      <polygon points="1070,406 1152,306 1212,324 1134,424" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.96)" stroke-width="2.6"/>
      <path d="M1142 360 L1220 182 M1142 360 L1142 170" stroke="rgba(251,191,36,0.82)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Dual carbon mast MIMO whips & RTK puck -->
      <line x1="892" y1="74" x2="892" y2="290" stroke="rgba(251,191,36,0.92)" stroke-width="3.5" stroke-dasharray="10 5"/>
      <line x1="998" y1="84" x2="998" y2="298" stroke="rgba(45,212,191,0.92)" stroke-width="3.5" stroke-dasharray="10 5"/>
      <rect x="886" y="220" width="60" height="44" rx="10" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.92)" stroke-width="2"/>
    `;
  } else if (kind === 'submarine') {
    blueprint = `
      <!-- Conning tower sail raised ESM / UHF-SATCOM / LPI masts -->
      <rect x="676" y="76" width="118" height="180" rx="12" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.94)" stroke-width="2.4"/>
      <line x1="772" y1="54" x2="772" y2="220" stroke="rgba(251,191,36,0.95)" stroke-width="4" stroke-dasharray="10 5"/>
      <path d="M772 82 L875 24 M772 82 L670 24" stroke="rgba(251,191,36,0.75)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Aft tail fin trailing buoyant VLF/ELF floating-wire antenna -->
      <path d="M1332 414 Q1448 468 1592 480" fill="none" stroke="rgba(251,191,36,0.98)" stroke-width="5" stroke-dasharray="14 6"/>
      <path d="M1380 390 Q1475 436 1585 450 M1365 446 Q1465 492 1585 506" fill="none" stroke="rgba(45,212,191,0.76)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Hull slot buoy launch zone -->
      <rect x="815" y="535" width="130" height="62" rx="10" fill="rgba(45,212,191,0.14)" stroke="rgba(45,212,191,0.88)" stroke-width="2" stroke-dasharray="6 4"/>
    `;
  } else if (kind === 'mbt_tank') {
    blueprint = `
      <!-- Turret front/side angular APS millimeter-wave phased array panels -->
      <polygon points="782,364 892,368 906,450 778,446" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.8"/>
      <path d="M840 406 L690 310 M840 406 L700 470" stroke="rgba(45,212,191,0.82)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Rear turret twin spring-mounted tactical VHF/UHF & MANET whips -->
      <line x1="1018" y1="312" x2="1088" y2="54" stroke="rgba(251,191,36,0.96)" stroke-width="4" stroke-dasharray="12 5"/>
      <line x1="1208" y1="322" x2="1282" y2="42" stroke="rgba(45,212,191,0.96)" stroke-width="4" stroke-dasharray="12 5"/>
      <!-- Armored roof anti-jam CRPA dome & UAV datalink stub -->
      <rect x="896" y="256" width="76" height="62" rx="12" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.95)" stroke-width="2.2"/>
      <line x1="1114" y1="242" x2="1114" y2="332" stroke="rgba(251,191,36,0.94)" stroke-width="4"/>
    `;
  } else if (kind === 'soldier_kit') {
    blueprint = `
      <!-- Left vest shoulder folding tape-measure blade antenna -->
      <line x1="636" y1="68" x2="572" y2="516" stroke="rgba(251,191,36,0.96)" stroke-width="6" stroke-dasharray="14 6"/>
      <!-- Vest chest wearable conductive-fabric conformal patch -->
      <rect x="296" y="344" width="66" height="148" rx="8" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.94)" stroke-width="2.4"/>
      <!-- Chest radio pouch & coax feed path -->
      <rect x="424" y="472" width="106" height="114" rx="10" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.9)" stroke-width="2.2"/>
      <!-- Center handheld Mesh & BeiDou emergency beacon -->
      <rect x="790" y="378" width="98" height="236" rx="12" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.92)" stroke-width="2.2"/>
      <!-- Right tripod foldable umbrella mesh parabolic SATCOM dish -->
      <ellipse cx="1186" cy="326" rx="176" ry="188" transform="rotate(24 1186 326)" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.96)" stroke-width="2.8"/>
      <path d="M1132 308 L992 146 M1132 308 L1060 98" stroke="rgba(45,212,191,0.84)" stroke-width="2.2" stroke-dasharray="6 4"/>
    `;
  } else if (kind === 'leo_sat') {
    blueprint = `
      <!-- Earth-facing flat underside Ka/Ku direct radiating phased array tiles -->
      <polygon points="480,582 992,402 1322,522 818,708" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.96)" stroke-width="2.8"/>
      <path d="M896 558 L770 842 M896 558 L955 868 M896 558 L1132 824" stroke="rgba(45,212,191,0.82)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Front underside twin gimbaled Ka gateway dishes -->
      <circle cx="486" cy="698" r="68" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.94)" stroke-width="2.4"/>
      <circle cx="634" cy="744" r="64" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.94)" stroke-width="2.4"/>
      <!-- Side optical ISL laser communication turrets -->
      <rect x="822" y="286" width="584" height="142" rx="14" fill="rgba(251,191,36,0.1)" stroke="rgba(45,212,191,0.88)" stroke-width="2" stroke-dasharray="7 4"/>
      <path d="M1146 348 L1582 292 M1278 402 L1590 368" stroke="rgba(251,191,36,0.85)" stroke-width="2.2" stroke-dasharray="8 4"/>
      <!-- Left S-band TT&C stub & upper zenith GNSS ceramic patch -->
      <rect x="424" y="472" width="112" height="62" rx="10" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.94)" stroke-width="2.2"/>
      <rect x="1182" y="176" width="116" height="64" rx="10" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.94)" stroke-width="2.2"/>
    `;
  } else if (kind === 'lunar_relay') {
    blueprint = `
      <!-- 4.2 m deployable gold-plated molybdenum wire-mesh umbrella parabolic dish -->
      <ellipse cx="536" cy="442" rx="284" ry="372" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.98)" stroke-width="3"/>
      <path d="M446 442 L110 278 M446 442 L80 442 M446 442 L118 612" stroke="rgba(45,212,191,0.86)" stroke-width="2.2" stroke-dasharray="8 5"/>
      <!-- Side solid white S/X Earth-link dish -->
      <ellipse cx="1028" cy="442" rx="76" ry="126" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.6"/>
      <path d="M1066 442 L1495 368 M1066 442 L1495 512" stroke="rgba(251,191,36,0.72)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Upper corner white helical S-band TT&C boom -->
      <line x1="988" y1="248" x2="1074" y2="140" stroke="rgba(251,191,36,0.95)" stroke-width="4.5" stroke-dasharray="9 4"/>
      <!-- Lower-right 3 orthogonal NCLE lunar farside radio whips -->
      <path d="M1076 602 L1382 574 M1076 616 L1366 654 M1076 632 L1312 722" stroke="rgba(45,212,191,0.94)" stroke-width="3" stroke-dasharray="10 5"/>
      <!-- Lower bus VLBI precision beacon bay -->
      <rect x="862" y="618" width="114" height="86" rx="10" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.9)" stroke-width="2"/>
    `;
  } else if (kind === 'mars_rover') {
    blueprint = `
      <!-- Gimbaled hexagonal X-band high-gain microstrip flat phased array -->
      <polygon points="1016,66 1236,88 1266,274 1146,380 998,224" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.96)" stroke-width="2.8"/>
      <path d="M1134 226 L1490 92 M1134 226 L1510 198" stroke="rgba(45,212,191,0.86)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Vertical white UHF orbiter-relay helical mast -->
      <rect x="902" y="52" width="46" height="256" rx="14" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <path d="M925 84 L818 14 M925 84 L1032 14" stroke="rgba(251,191,36,0.78)" stroke-width="2" stroke-dasharray="5 4"/>
      <!-- Mid-deck X-band omnidirectional mushroom LGA -->
      <ellipse cx="820" cy="326" rx="68" ry="44" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.92)" stroke-width="2.2"/>
      <!-- Rear under-chassis subsurface GPR dipole bar -->
      <rect x="968" y="660" width="292" height="58" rx="10" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.96)" stroke-width="2.6"/>
      <path d="M1040 726 L1012 868 M1114 726 L1114 876 M1188 726 L1218 868" stroke="rgba(251,191,36,0.85)" stroke-width="2.2" stroke-dasharray="6 4"/>
      <!-- Front remote-sensing mast & Mars drone 900 MHz link -->
      <rect x="466" y="88" width="156" height="128" rx="12" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.9)" stroke-width="2"/>
    `;
  } else if (kind === 'shuttle_station') {
    blueprint = `
      <!-- Deployed white Ku-band payload-bay radar & relay dish -->
      <circle cx="818" cy="312" r="76" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.96)" stroke-width="2.8"/>
      <path d="M840 278 L1080 120 M840 278 L1120 218" stroke="rgba(45,212,191,0.86)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Nose thermal-tile recessed S-band microstrip window -->
      <polygon points="880,564 1044,580 1072,672 864,650" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4" stroke-dasharray="8 4"/>
      <!-- Station docking node Kurs rendezvous radar & cross arms -->
      <circle cx="1434" cy="592" r="118" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M1354 584 L1124 624" stroke="rgba(45,212,191,0.9)" stroke-width="2.4" stroke-dasharray="8 5"/>
      <!-- Station roof omnidirectional cross-dipole UHF/S EVA boom -->
      <rect x="1312" y="374" width="128" height="82" rx="10" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.94)" stroke-width="2.2"/>
      <!-- Vertical tail TACAN / MSBLS landing nav window -->
      <polygon points="270,84 362,102 414,332 324,332" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.92)" stroke-width="2.2" stroke-dasharray="7 4"/>
    `;
  } else if (kind === 'eva_spacesuit') {
    blueprint = `
      <!-- PLSS backpack top-left 3-bay conformal UHF/S patch radomes -->
      <rect x="498" y="198" width="204" height="142" rx="12" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M498 268 L286 190 M498 268 L272 288" stroke="rgba(45,212,191,0.84)" stroke-width="2.2" stroke-dasharray="6 4"/>
      <!-- Backpack top-right vertical flexible ruggedized UHF whip -->
      <line x1="744" y1="32" x2="736" y2="392" stroke="rgba(45,212,191,0.96)" stroke-width="6" stroke-dasharray="14 6"/>
      <path d="M742 132 L928 84 M742 132 L564 84" stroke="rgba(251,191,36,0.78)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Gold-visored helmet internal headset & side HD camera comms -->
      <circle cx="988" cy="276" r="106" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4" stroke-dasharray="7 4"/>
      <!-- Chest DCM biometric WBAN telemetry transponder -->
      <rect x="954" y="424" width="144" height="196" rx="12" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.92)" stroke-width="2.2"/>
      <!-- Right wrist cuff airlock NFC & tool RFID coil -->
      <rect x="1068" y="636" width="96" height="102" rx="12" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.92)" stroke-width="2.2"/>
    `;
  } else if (kind === 'airport_ils') {
    blueprint = `
      <!-- Runway threshold ILS Localizer LPDA row -->
      <polygon points="36,554 556,642 544,704 28,618" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M294 616 L760 444 M294 616 L662 426" stroke="rgba(45,212,191,0.85)" stroke-width="2.2" stroke-dasharray="8 5"/>
      <!-- ILS Glide-Slope lattice tower stacked antennas -->
      <rect x="594" y="196" width="76" height="156" rx="10" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <path d="M632 276 L280 184 M632 276 L260 250" stroke="rgba(251,191,36,0.8)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- DVOR circular counterpoise ring with 48 Alford loops -->
      <ellipse cx="1182" cy="596" rx="258" ry="86" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.96)" stroke-width="2.8" stroke-dasharray="10 5"/>
      <!-- ATC tower ASR open-mesh dish & SSR top bar -->
      <ellipse cx="1338" cy="196" rx="134" ry="72" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <rect x="1234" y="76" width="256" height="44" rx="8" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.96)" stroke-width="2.4"/>
    `;
  } else if (kind === 'highway_gantry') {
    blueprint = `
      <!-- Overhead gantry 5.8 GHz ETC phased-array reader panels -->
      <polygon points="434,186 558,208 576,312 454,292" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <polygon points="658,214 786,236 804,344 678,322" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M732 332 L630 578 M732 332 L818 594" stroke="rgba(45,212,191,0.82)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- 24/77 GHz traffic speed enforcement radars -->
      <rect x="854" y="246" width="212" height="84" rx="10" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.94)" stroke-width="2.4"/>
      <!-- Right pole C-V2X RSU & pole-top 5G/GNSS -->
      <rect x="1142" y="348" width="118" height="162" rx="12" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
      <rect x="1192" y="42" width="144" height="156" rx="12" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <!-- Embedded road asphalt inductive loop coil -->
      <polygon points="814,756 916,704 1066,728 966,784" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.98)" stroke-width="3"/>
    `;
  } else if (kind === 'retail_rfid') {
    blueprint = `
      <!-- Left twin EAS anti-theft security gate pedestals & figure-8 coils -->
      <rect x="150" y="108" width="166" height="588" rx="12" fill="rgba(251,191,36,0.1)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4"/>
      <rect x="424" y="114" width="164" height="612" rx="12" fill="rgba(251,191,36,0.1)" stroke="rgba(251,191,36,0.92)" stroke-width="2.4"/>
      <path d="M316 360 H424 M316 490 H424" stroke="rgba(45,212,191,0.85)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Center self-checkout UHF RFID well & POS NFC coil -->
      <rect x="658" y="464" width="160" height="132" rx="10" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <rect x="832" y="330" width="76" height="92" rx="10" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.95)" stroke-width="2.2"/>
      <!-- Right parcel conveyor UHF portal archway & handheld gun -->
      <rect x="1064" y="118" width="388" height="72" rx="10" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.96)" stroke-width="2.6"/>
      <path d="M1258 190 L1146 472 M1258 190 L1258 492 M1258 190 L1370 472" stroke="rgba(251,191,36,0.8)" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="1316" y="452" width="182" height="176" rx="12" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.92)" stroke-width="2.2"/>
    `;
  } else if (kind === 'shared_ebike') {
    blueprint = `
      <!-- Shared bike horseshoe rear smart lock (4G/NB-IoT + dual-band BeiDou) -->
      <rect x="548" y="408" width="96" height="98" rx="12" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M596 408 L552 248 M596 408 L642 248" stroke="rgba(45,212,191,0.84)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Front basket solar strip & BLE unlock stem -->
      <rect x="164" y="314" width="206" height="106" rx="10" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.94)" stroke-width="2.4"/>
      <!-- Smart e-scooter dashboard NFC coil -->
      <rect x="996" y="196" width="104" height="78" rx="12" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <!-- Front plastic apron hidden 433 MHz / 4G T-Box -->
      <polygon points="944,296 1068,312 1032,506 894,486" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.94)" stroke-width="2.4" stroke-dasharray="8 4"/>
      <!-- Under-seat BMS & BLE keyless proximity zone -->
      <rect x="1196" y="378" width="256" height="122" rx="14" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.92)" stroke-width="2.2" stroke-dasharray="7 4"/>
    `;
  } else if (kind === 'weather_radar') {
    blueprint = `
      <!-- Cutaway geodesic dome & 8.5 m S-band dual-pol Doppler dish -->
      <circle cx="526" cy="252" r="214" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.96)" stroke-width="2.8" stroke-dasharray="10 5"/>
      <path d="M518 242 L226 42 M518 242 L292 22" stroke="rgba(45,212,191,0.86)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Ground fenced UHF wind-profiler upward phased-array grid -->
      <polygon points="738,674 962,592 1326,640 1172,786" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.96)" stroke-width="2.6"/>
      <path d="M1030 670 L1030 430 M1030 670 L936 456 M1030 670 L1124 456" stroke="rgba(251,191,36,0.84)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Right mast crossed-loop lightning detector & radiometer box -->
      <ellipse cx="1156" cy="346" rx="84" ry="26" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.4"/>
      <rect x="1146" y="416" width="84" height="72" rx="8" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.94)" stroke-width="2.2"/>
    `;
  } else if (kind === 'med_security') {
    blueprint = `
      <!-- Left cylindrical mmWave airport security scanner rotating linear array -->
      <rect x="336" y="252" width="92" height="378" rx="18" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M368 440 L214 348 M368 440 L214 440 M368 440 L214 532" stroke="rgba(45,212,191,0.84)" stroke-width="2.2" stroke-dasharray="6 4"/>
      <!-- Center MRI superconducting bore cutaway birdcage RF volume coil -->
      <path d="M768 446 A224 224 0 1 1 1178 446" fill="none" stroke="rgba(251,191,36,0.96)" stroke-width="6" stroke-dasharray="14 6"/>
      <!-- MRI patient table head-coil phased array -->
      <rect x="928" y="432" width="134" height="106" rx="14" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.96)" stroke-width="2.4"/>
      <!-- Right enlarged wireless capsule endoscope internal golden helix & micro-coil -->
      <ellipse cx="1412" cy="492" rx="84" ry="136" transform="rotate(14 1412 492)" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M1382 546 L1246 618 M1458 474 L1568 424" stroke="rgba(45,212,191,0.85)" stroke-width="2" stroke-dasharray="6 4"/>
    `;
  } else if (kind === 'robot_mower') {
    blueprint = `
      <!-- Left robot vacuum top Wi-Fi patch & front 60 GHz bumper radar -->
      <ellipse cx="468" cy="634" rx="224" ry="74" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4"/>
      <path d="M358 686 Q518 712 676 668" fill="none" stroke="rgba(45,212,191,0.96)" stroke-width="4" stroke-dasharray="10 4"/>
      <path d="M544 698 L612 764 M544 698 L544 776 M544 698 L476 764" stroke="rgba(45,212,191,0.82)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Right robotic lawn mower top white cylindrical RTK dome -->
      <rect x="1008" y="438" width="124" height="96" rx="16" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M1070 434 L1006 286 M1070 434 L1070 264 M1070 434 L1134 286" stroke="rgba(45,212,191,0.85)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Center tripod RTK base station LoRa stick -->
      <rect x="844" y="114" width="68" height="178" rx="12" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <path d="M878 214 L1046 446" stroke="rgba(251,191,36,0.85)" stroke-width="2.2" stroke-dasharray="8 4"/>
      <!-- Far right UWB boundary garden beacon stake -->
      <rect x="1434" y="556" width="76" height="184" rx="10" fill="rgba(251,191,36,0.18)" stroke="rgba(251,191,36,0.94)" stroke-width="2.4"/>
    `;
  } else if (kind === 'micro_trackers') {
    blueprint = `
      <!-- Left AirTag coin tracker cutaway BLE ring, UWB microstrip & NFC coil -->
      <circle cx="318" cy="452" r="172" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.95)" stroke-width="2.8" stroke-dasharray="10 5"/>
      <circle cx="318" cy="452" r="118" fill="none" stroke="rgba(45,212,191,0.94)" stroke-width="2.4"/>
      <!-- Center wireless lapel mic anti-body LTCC ceramic antenna -->
      <rect x="620" y="276" width="166" height="354" rx="22" fill="rgba(45,212,191,0.14)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <path d="M704 388 L792 318 M704 388 L814 388 M704 388 L792 458" stroke="rgba(251,191,36,0.85)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Right e-ink electronic shelf label corner gold PCB meander trace -->
      <rect x="1296" y="294" width="152" height="156" rx="12" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <rect x="1080" y="284" width="382" height="352" rx="16" fill="none" stroke="rgba(45,212,191,0.72)" stroke-width="2" stroke-dasharray="7 5"/>
    `;
  } else if (kind === 'utility_meters') {
    blueprint = `
      <!-- Left smart electric meter 470 MHz module & top magnetic 4G concentrator whip -->
      <rect x="336" y="366" width="118" height="106" rx="10" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.4"/>
      <rect x="378" y="114" width="60" height="152" rx="12" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
      <!-- Center manhole cutaway NB-IoT waterproof vertical water-meter antenna -->
      <rect x="692" y="296" width="76" height="296" rx="14" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <ellipse cx="798" cy="452" rx="206" ry="38" fill="none" stroke="rgba(45,212,191,0.92)" stroke-width="2.4" stroke-dasharray="8 4"/>
      <!-- Right smart gas meter internal copper spring & solar inverter dongle -->
      <rect x="1178" y="352" width="76" height="184" rx="10" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.96)" stroke-width="2.4"/>
      <rect x="1370" y="498" width="60" height="106" rx="10" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.96)" stroke-width="2.4"/>
    `;
  } else if (kind === 'starlink_rv') {
    blueprint = `
      <!-- Front roof tilted consumer Starlink Ku-band flat-panel phased array -->
      <polygon points="502,166 672,62 712,92 544,196" fill="rgba(251,191,36,0.24)" stroke="rgba(251,191,36,0.98)" stroke-width="2.8"/>
      <path d="M598 118 L516 14 M598 118 L598 10 M598 118 L688 18" stroke="rgba(45,212,191,0.88)" stroke-width="2.2" stroke-dasharray="6 4"/>
      <!-- Rear roof glossy black 5G/Wi-Fi combo dome -->
      <rect x="786" y="182" width="188" height="68" rx="16" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.96)" stroke-width="2.4"/>
      <!-- Rear bumper tall dual-band VHF/UHF overland whip -->
      <rect x="1136" y="46" width="48" height="538" rx="12" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.94)" stroke-width="2.2" stroke-dasharray="8 4"/>
      <!-- Right foreground BeiDou handheld satellite box & camping weather mast -->
      <rect x="1194" y="584" width="96" height="176" rx="14" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.96)" stroke-width="2.4"/>
      <rect x="1324" y="472" width="124" height="278" rx="14" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.94)" stroke-width="2.2"/>
    `;
  } else if (kind === 'agri_port_agv') {
    blueprint = `
      <!-- Tractor twin roof RTK GNSS baseline mushrooms -->
      <rect x="352" y="198" width="246" height="72" rx="14" fill="rgba(251,191,36,0.2)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <line x1="392" y1="234" x2="558" y2="234" stroke="rgba(45,212,191,0.96)" stroke-width="2.6" stroke-dasharray="6 4"/>
      <!-- Tractor front hood 77 GHz dust-penetrating mmWave radar -->
      <rect x="272" y="366" width="90" height="58" rx="8" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.96)" stroke-width="2.4"/>
      <path d="M276 395 L138 344 M276 395 L124 395 M276 395 L138 446" stroke="rgba(45,212,191,0.82)" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Tractor rear cab 4G/900 MHz LoRa whip -->
      <rect x="654" y="132" width="52" height="184" rx="10" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.94)" stroke-width="2.2"/>
      <!-- Port AGV front deck cylindrical 5G private-network dome -->
      <rect x="998" y="394" width="84" height="132" rx="14" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <!-- Pier concrete cutaway embedded magnetic/UWB pucks -->
      <polygon points="748,718 1152,718 1118,798 712,798" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.96)" stroke-width="2.4" stroke-dasharray="8 4"/>
    `;
  } else if (kind === 'heavy_rocket') {
    blueprint = `
      <!-- Munson 360-degree gold wraparound conformal telemetry band -->
      <polygon points="1064,306 1126,298 1152,472 1088,480" fill="rgba(251,191,36,0.26)" stroke="rgba(251,191,36,0.98)" stroke-width="3"/>
      <ellipse cx="1112" cy="390" rx="18" ry="96" transform="rotate(-8 1112 390)" fill="none" stroke="rgba(45,212,191,0.92)" stroke-width="2.4" stroke-dasharray="7 4"/>
      <!-- Mid core stage recessed FTS cavity slot & flush GNSS ceramic patch -->
      <rect x="802" y="408" width="70" height="52" rx="8" fill="rgba(45,212,191,0.22)" stroke="rgba(45,212,191,0.96)" stroke-width="2.4"/>
      <circle cx="920" cy="422" r="34" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.96)" stroke-width="2.4"/>
      <!-- Lower core stage dual C-band radar transponder conformal windows -->
      <rect x="460" y="416" width="90" height="148" rx="10" fill="rgba(45,212,191,0.16)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4" stroke-dasharray="7 4"/>
      <!-- Payload fairing flush RF-transparent reradiation test window -->
      <rect x="1248" y="326" width="104" height="66" rx="10" fill="rgba(251,191,36,0.24)" stroke="rgba(251,191,36,0.96)" stroke-width="2.6"/>
      <path d="M1300 324 L1300 218 M1300 324 L1238 232 M1300 324 L1362 232" stroke="rgba(45,212,191,0.84)" stroke-width="2" stroke-dasharray="6 4"/>
    `;
  } else if (kind === 'aircraft_carrier') {
    blueprint = `
      <!-- Integrated stealth island dual-band S+X AESA faces -->
      <polygon points="932,276 1044,276 1058,378 924,378" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.98)" stroke-width="2.6"/>
      <!-- Mast-top solid-state TACAN omni drum -->
      <circle cx="984" cy="172" r="46" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.96)" stroke-width="2.6" stroke-dasharray="7 4"/>
      <!-- Aft sponson twin SPN-46 precision automatic carrier landing dishes -->
      <rect x="1048" y="330" width="70" height="72" rx="10" fill="rgba(251,191,36,0.24)" stroke="rgba(251,191,36,0.96)" stroke-width="2.4"/>
      <path d="M1118 366 L1466 476 M1118 366 L1484 422" stroke="rgba(45,212,191,0.86)" stroke-width="2.2" stroke-dasharray="7 4"/>
      <!-- Flight-deck edge motorized fold-down horizontal-tilted HF whip array -->
      <polygon points="1220,446 1444,446 1456,548 1212,548" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.95)" stroke-width="2.4" stroke-dasharray="8 4"/>
      <!-- Aft sponson & island UHF / Link-16 datalink domes -->
      <rect x="1016" y="492" width="164" height="68" rx="12" fill="rgba(45,212,191,0.18)" stroke="rgba(45,212,191,0.95)" stroke-width="2.4"/>
    `;
  }

  // Add subtle crosshairs and radar pulse rings at every hotspot position
  const markers = hotspots
    .map((h) => {
      const cx = (h.x / 100) * 1600;
      const cy = (h.y / 100) * 900;
      const isActive = h.id === activeHotspotId;
      const rOuter = isActive ? 34 : 22;
      const stroke = isActive ? 'rgba(251,191,36,0.95)' : 'rgba(45,212,191,0.75)';
      return `
        <g class="pxw-svg-marker ${isActive ? 'is-active' : ''}">
          <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="${stroke}" stroke-width="${isActive ? 2.5 : 1.5}" stroke-dasharray="${isActive ? 'none' : '5 4'}"/>
          <line x1="${cx - rOuter - 8}" y1="${cy}" x2="${cx - rOuter + 6}" y2="${cy}" stroke="${stroke}" stroke-width="1.5"/>
          <line x1="${cx + rOuter - 6}" y1="${cy}" x2="${cx + rOuter + 8}" y2="${cy}" stroke="${stroke}" stroke-width="1.5"/>
          <line x1="${cx}" y1="${cy - rOuter - 8}" x2="${cx}" y2="${cy - rOuter + 6}" stroke="${stroke}" stroke-width="1.5"/>
          <line x1="${cx}" y1="${cy + rOuter - 6}" x2="${cx}" y2="${cy + rOuter + 8}" stroke="${stroke}" stroke-width="1.5"/>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="pxw-wireframe-svg" aria-hidden="true">
      <defs>
        <pattern id="pxw-grid-${platform.id}" width="64" height="64" patternUnits="userSpaceOnUse">
          <path d="M 64 0 L 0 0 0 64" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="1600" height="900" fill="url(#pxw-grid-${platform.id})"/>
      ${blueprint}
      ${markers}
    </svg>
  `;
}

export function renderAntennaCloseupSvg(kind) {
  const frame = (title, body) => `
    <svg viewBox="0 0 320 148" class="pxw-closeup-svg" role="img" aria-label="${title}">
      <rect x="0" y="0" width="320" height="148" fill="#F8FAFC"/>
      <g opacity="0.35">
        <line x1="0" y1="37" x2="320" y2="37" stroke="#CBD5E1" stroke-width="0.7" stroke-dasharray="3 3"/>
        <line x1="0" y1="74" x2="320" y2="74" stroke="#CBD5E1" stroke-width="0.7" stroke-dasharray="3 3"/>
        <line x1="0" y1="111" x2="320" y2="111" stroke="#CBD5E1" stroke-width="0.7" stroke-dasharray="3 3"/>
        <line x1="80" y1="0" x2="80" y2="148" stroke="#CBD5E1" stroke-width="0.7" stroke-dasharray="3 3"/>
        <line x1="160" y1="0" x2="160" y2="148" stroke="#CBD5E1" stroke-width="0.7" stroke-dasharray="3 3"/>
        <line x1="240" y1="0" x2="240" y2="148" stroke="#CBD5E1" stroke-width="0.7" stroke-dasharray="3 3"/>
      </g>
      ${body}
      <text x="10" y="139" font-size="9.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" fill="#64748B">${title}</text>
    </svg>
  `;

  switch (kind) {
    case 'aesa_tilted':
      return frame('CROSS-SECTION · FSS RADOME + TILTED AESA T/R ARRAY', `
        <path d="M55 24 Q205 24 268 74 Q205 124 55 124" fill="#E2E8F0" fill-opacity="0.4" stroke="#334155" stroke-width="2"/>
        <g transform="rotate(-16 140 74)">
          <rect x="112" y="34" width="16" height="80" fill="#1E293B"/>
          <rect x="128" y="36" width="14" height="14" fill="#B45309"/>
          <rect x="128" y="54" width="14" height="14" fill="#B45309"/>
          <rect x="128" y="72" width="14" height="14" fill="#B45309"/>
          <rect x="128" y="90" width="14" height="14" fill="#B45309"/>
          <path d="M144 43 L152 38 L152 48 Z M144 61 L152 56 L152 66 Z M144 79 L152 74 L152 84 Z M144 97 L152 92 L152 102 Z" fill="#0F766E"/>
        </g>
        <path d="M175 68 L286 44 M175 74 L294 64 M175 80 L284 84" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="5 3"/>
        <text x="172" y="26" font-size="9" fill="#0F766E" font-weight="600">FSS 透波罩 + 18° 仰倾阵面</text>
        <text x="26" y="76" font-size="9" fill="#334155">液冷背板</text>
      `);

    case 'wing_vivaldi':
      return frame('CROSS-SECTION · WING LEADING-EDGE VIVALDI ARRAY', `
        <path d="M292 26 L108 42 Q34 56 34 74 Q34 92 108 106 L292 122" fill="#E2E8F0" fill-opacity="0.45" stroke="#334155" stroke-width="2"/>
        <path d="M188 46 L112 46 Q78 52 60 66 L188 66 Z" fill="#B45309" fill-opacity="0.88"/>
        <path d="M188 102 L112 102 Q78 96 60 82 L188 82 Z" fill="#B45309" fill-opacity="0.88"/>
        <circle cx="174" cy="74" r="6" fill="#0F766E"/>
        <path d="M44 74 L12 58 M44 74 L10 74 M44 74 L12 90" stroke="#0F766E" stroke-width="1.7"/>
        <text x="196" y="68" font-size="9" fill="#334155" font-weight="600">翼梁承力盒</text>
        <text x="196" y="83" font-size="9" fill="#B45309">指数渐变槽阵元</text>
      `);

    case 'conformal_tile':
      return frame('CROSS-SECTION · FLUSH CONFORMAL TILE PHASED ARRAY', `
        <rect x="20" y="68" width="280" height="10" fill="#475569"/>
        <rect x="82" y="64" width="156" height="8" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.2"/>
        <rect x="92" y="72" width="136" height="30" fill="#1E293B"/>
        <g fill="#B45309">
          <rect x="100" y="69" width="22" height="5"/>
          <rect x="130" y="69" width="22" height="5"/>
          <rect x="160" y="69" width="22" height="5"/>
          <rect x="190" y="69" width="22" height="5"/>
        </g>
        <path d="M160 62 L212 16 M160 62 L186 14 M160 62 L234 26" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="24" y="57" font-size="9" fill="#334155">吸波蒙皮</text>
        <text x="95" y="116" font-size="9" fill="#0F766E" font-weight="600">瓦片式三维集成 T/R + 齐平透波窗</text>
      `);

    case 'cavity_slot':
      return frame('CROSS-SECTION · CAVITY-BACKED CONFORMAL SLOT', `
        <rect x="24" y="54" width="106" height="10" fill="#334155"/>
        <rect x="190" y="54" width="106" height="10" fill="#334155"/>
        <rect x="130" y="54" width="60" height="7" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.2"/>
        <path d="M98 64 V112 H222 V64" fill="#E2E8F0" stroke="#1E293B" stroke-width="2.5"/>
        <line x1="160" y1="112" x2="160" y2="74" stroke="#B45309" stroke-width="3"/>
        <line x1="142" y1="74" x2="178" y2="74" stroke="#B45309" stroke-width="3"/>
        <path d="M132 48 Q160 12 188 48 M116 44 Q160 0 204 44" fill="none" stroke="#0F766E" stroke-width="1.6"/>
        <text x="232" y="96" font-size="9" fill="#334155">λ/4 金属背腔</text>
      `);

    case 'tail_notch':
      return frame('CROSS-SECTION · VERTICAL FIN HF NOTCH EXCITER', `
        <path d="M92 120 L146 20 L218 20 L204 120 Z" fill="#CBD5E1" stroke="#334155" stroke-width="2"/>
        <path d="M124 62 L162 62 L156 84 L112 84 Z" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.8"/>
        <rect x="162" y="64" width="26" height="18" fill="#B45309"/>
        <path d="M108 73 Q72 73 56 106 M148 34 Q188 26 248 48" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="224" y="75" font-size="9" fill="#334155">透波切口 + ATU</text>
        <text x="224" y="90" font-size="9" fill="#0F766E">整片垂尾共振辐射</text>
      `);

    case 'mimo_aau':
      return frame('CROSS-SECTION · 5G 64T64R MASSIVE MIMO AAU', `
        <rect x="52" y="20" width="96" height="104" rx="4" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.8"/>
        <g stroke="#B45309" stroke-width="1.7">
          ${[34, 54, 74, 94, 110].map((y) =>
            [68, 88, 108, 128].map((x) => `<path d="M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x + 5} ${y - 5} L${x - 5} ${y + 5}"/>`).join('')
          ).join('')}
        </g>
        <rect x="158" y="26" width="18" height="92" fill="#334155"/>
        <path d="M176 32 H190 M176 44 H190 M176 56 H190 M176 68 H190 M176 80 H190 M176 92 H190 M176 104 H190" stroke="#64748B" stroke-width="2.2"/>
        <path d="M214 72 L292 40 M214 72 L298 68 M214 72 L292 98" stroke="#0F766E" stroke-width="1.7"/>
        <text x="206" y="26" font-size="9" fill="#0F766E" font-weight="600">独立数字赋形多波束</text>
      `);

    case 'sector_panel':
      return frame('CROSS-SECTION · 4G ±45° DUAL-POL SECTOR PANEL', `
        <rect x="92" y="14" width="66" height="114" rx="5" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
        <line x1="125" y1="22" x2="125" y2="120" stroke="#94A3B8" stroke-width="2"/>
        <g stroke="#B45309" stroke-width="2.2">
          ${[32, 56, 80, 104].map((y) => `<path d="M113 ${y - 8} L137 ${y + 8} M137 ${y - 8} L113 ${y + 8}"/>`).join('')}
        </g>
        <path d="M162 66 L284 78 L162 90 Z" fill="#0F766E" fill-opacity="0.16" stroke="#0F766E" stroke-width="1.6"/>
        <text x="174" y="48" font-size="9" fill="#334155">RET 电调下倾 2°–12°</text>
        <text x="174" y="62" font-size="9" fill="#0F766E">垂直窄扇面贴地覆盖</text>
      `);

    case 'microwave_dish':
      return frame('CROSS-SECTION · SHROUDED MICROWAVE BACKHAUL DISH', `
        <path d="M88 24 Q146 74 88 124" fill="none" stroke="#334155" stroke-width="3.2"/>
        <path d="M88 24 H166 V124 H88" fill="none" stroke="#64748B" stroke-width="1.8"/>
        <line x1="166" y1="24" x2="166" y2="124" stroke="#0F766E" stroke-width="2.5" stroke-dasharray="4 3"/>
        <line x1="118" y1="74" x2="148" y2="74" stroke="#B45309" stroke-width="3.2"/>
        <polygon points="148,66 156,74 148,82" fill="#B45309"/>
        <path d="M172 64 L294 64 M172 74 L298 74 M172 84 L294 84" stroke="#0F766E" stroke-width="1.8"/>
        <text x="178" y="42" font-size="9" fill="#0F766E" font-weight="600">1°–3° 针状接力波束</text>
        <text x="20" y="76" font-size="9" fill="#334155">ODU</text>
      `);

    case 'gnss_mushroom':
      return frame('CROSS-SECTION · RHCP CERAMIC GNSS TIMING DOME', `
        <path d="M98 86 Q160 12 222 86 Z" fill="#CCFBF1" fill-opacity="0.55" stroke="#0F766E" stroke-width="1.8"/>
        <rect x="114" y="86" width="92" height="14" fill="#334155"/>
        <rect x="134" y="72" width="52" height="14" fill="#E2E8F0" stroke="#64748B"/>
        <polygon points="140,70 176,70 182,76 182,72 140,72" fill="#B45309"/>
        <rect x="138" y="67" width="44" height="5" fill="#B45309"/>
        <path d="M160 20 V54 M144 26 Q160 36 176 26" fill="none" stroke="#0F766E" stroke-width="1.6"/>
        <text x="226" y="64" font-size="9" fill="#334155">切角陶瓷贴片</text>
        <text x="226" y="78" font-size="9" fill="#0F766E">RHCP 纳秒授时</text>
      `);

    case 'rru_feeder':
      return frame('SYSTEM DIAGRAM · FIBER RRU + SHORT COAX JUMPER', `
        <rect x="34" y="42" width="58" height="62" rx="4" fill="#1E293B"/>
        <text x="48" y="77" font-size="11" fill="#F8FAFC" font-weight="700">RRU</text>
        <path d="M92 64 C132 64 132 108 168 108 C202 108 202 52 238 52" fill="none" stroke="#B45309" stroke-width="3.2"/>
        <rect x="238" y="24" width="44" height="84" rx="4" fill="#FFFFFF" stroke="#0F766E" stroke-width="2"/>
        <line x1="168" y1="108" x2="168" y2="124" stroke="#334155" stroke-width="2"/>
        <line x1="156" y1="124" x2="180" y2="124" stroke="#334155" stroke-width="2"/>
        <text x="128" y="96" font-size="9" fill="#B45309">防水滴水弯 + 接地</text>
        <text x="247" y="70" font-size="9.5" fill="#0F766E" font-weight="600">面板</text>
      `);

    case 'laptop_pifa':
      return frame('CROSS-SECTION · 3.5 MM BEZEL FPC MULTI-BAND PIFA', `
        <rect x="24" y="92" width="272" height="14" fill="#334155"/>
        <path d="M58 92 V64 H158 V76 H96 V50 H246" fill="none" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="96" cy="92" r="4" fill="#0F766E"/>
        <text x="36" y="40" font-size="9.5" fill="#B45309" font-weight="600">2.4 GHz 长枝节 + 5/6 GHz 短枝节 (FPC)</text>
        <text x="176" y="102" font-size="8.5" fill="#F8FAFC">屏幕金属背板地</text>
      `);

    case 'hinge_slot':
      return frame('CROSS-SECTION · ALUMINUM CLUTCH HINGE SLOT', `
        <path d="M36 24 L118 92 L134 92 L54 24 Z" fill="#64748B"/>
        <rect x="134" y="92" width="152" height="16" fill="#475569"/>
        <rect x="116" y="84" width="24" height="24" rx="3" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.8"/>
        <path d="M122 96 H134 V90" fill="none" stroke="#B45309" stroke-width="2.5"/>
        <path d="M128 80 Q128 38 184 36" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="158" y="64" font-size="9" fill="#0F766E" font-weight="600">塑胶转轴透波缝隙</text>
      `);

    case 'nfc_coil':
      return frame('CROSS-SECTION · FERRITE-BACKED NFC / QI COIL', `
        <rect x="44" y="34" width="232" height="10" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.2"/>
        <g fill="none" stroke="#B45309" stroke-width="2.8">
          <line x1="76" y1="54" x2="244" y2="54"/>
          <line x1="92" y1="62" x2="228" y2="62"/>
        </g>
        <rect x="64" y="70" width="192" height="10" fill="#1E293B"/>
        <rect x="44" y="88" width="232" height="20" fill="#94A3B8"/>
        <path d="M116 50 Q160 6 204 50" fill="none" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="48" y="28" font-size="9" fill="#0F766E">玻璃背板 / 触摸板</text>
        <text x="184" y="101" font-size="8.5" fill="#FFFFFF">电池 / 金属壳</text>
        <text x="206" y="78" font-size="8" fill="#FDE68A">铁氧体隔磁</text>
      `);

    case 'frame_slot':
      return frame('CROSS-SECTION · METAL FRAME DIELECTRIC BREAK SLOT', `
        <rect x="26" y="54" width="96" height="16" fill="#475569"/>
        <rect x="122" y="54" width="14" height="16" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.4"/>
        <rect x="136" y="54" width="106" height="16" fill="#B45309"/>
        <rect x="242" y="54" width="14" height="16" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.4"/>
        <rect x="256" y="54" width="38" height="16" fill="#475569"/>
        <line x1="162" y1="70" x2="162" y2="104" stroke="#0F766E" stroke-width="2.5"/>
        <rect x="148" y="102" width="58" height="14" rx="2" fill="#0F766E"/>
        <text x="155" y="112" font-size="8.5" fill="#FFFFFF">调谐开关</text>
        <path d="M150 48 Q189 16 228 48" fill="none" stroke="#0F766E" stroke-width="1.8"/>
        <text x="140" y="42" font-size="9" fill="#B45309" font-weight="600">断点间中框本体辐射</text>
      `);

    case 'stylus_coil':
      return frame('CROSS-SECTION · MAGNETIC STYLUS CHARGE + BT LINK', `
        <rect x="46" y="28" width="228" height="24" rx="12" fill="#475569"/>
        <rect x="108" y="34" width="72" height="12" fill="#B45309"/>
        <rect x="216" y="35" width="36" height="10" fill="#0F766E"/>
        <rect x="46" y="66" width="228" height="36" fill="#CBD5E1" stroke="#334155" stroke-width="1.5"/>
        <rect x="96" y="66" width="96" height="10" fill="#CCFBF1" stroke="#0F766E"/>
        <path d="M120 62 Q144 48 168 62" fill="none" stroke="#B45309" stroke-width="1.8" stroke-dasharray="3 2"/>
        <text x="206" y="22" font-size="8.5" fill="#0F766E">笔端微缩 BT 天线</text>
        <text x="98" y="92" font-size="9" fill="#334155">平板透波窗 + 无线充线圈</text>
      `);

    case 'mmwave_aip':
      return frame('CROSS-SECTION · 28 GHz 1×4 mmWAVE AiP MODULE', `
        <rect x="42" y="44" width="236" height="10" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.4"/>
        <rect x="64" y="60" width="192" height="26" fill="#E2E8F0" stroke="#475569" stroke-width="1.4"/>
        <g fill="#B45309">
          <rect x="78" y="56" width="28" height="6"/>
          <rect x="122" y="56" width="28" height="6"/>
          <rect x="166" y="56" width="28" height="6"/>
          <rect x="210" y="56" width="28" height="6"/>
        </g>
        <rect x="108" y="86" width="104" height="20" fill="#1E293B"/>
        <text x="122" y="99" font-size="8.5" fill="#F8FAFC">mmWave 移相 RFIC</text>
        <path d="M160 40 L214 10 M160 40 L160 8 M160 40 L106 10" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 3"/>
      `);

    case 'uwb_lds':
      return frame('CROSS-SECTION · UWB AoA DUAL-PATCH + LDS TRACE', `
        <rect x="42" y="84" width="236" height="14" fill="#334155"/>
        <rect x="74" y="66" width="44" height="18" fill="#E2E8F0" stroke="#64748B"/>
        <rect x="82" y="62" width="28" height="4" fill="#B45309"/>
        <rect x="174" y="66" width="44" height="18" fill="#E2E8F0" stroke="#64748B"/>
        <rect x="182" y="62" width="28" height="4" fill="#B45309"/>
        <line x1="96" y1="48" x2="196" y2="48" stroke="#0F766E" stroke-width="1.5"/>
        <text x="116" y="42" font-size="9" fill="#0F766E" font-weight="600">基线 d ≈ λ/2 测角 AoA</text>
        <text x="64" y="114" font-size="9" fill="#475569">相位差 Δφ = (2πd/λ) sinθ 精准定向</text>
      `);

    case 'router_cone':
      return frame('CROSS-SECTION · 3D CONICAL STACKED DIPOLE RING', `
        <polygon points="160,12 88,118 232,118" fill="#CCFBF1" fill-opacity="0.32" stroke="#64748B" stroke-width="1.5"/>
        <line x1="160" y1="28" x2="160" y2="96" stroke="#B45309" stroke-width="3.5"/>
        <line x1="136" y1="46" x2="124" y2="104" stroke="#B45309" stroke-width="2.5"/>
        <line x1="184" y1="46" x2="196" y2="104" stroke="#B45309" stroke-width="2.5"/>
        <ellipse cx="160" cy="64" rx="108" ry="18" fill="none" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="5 3"/>
        <text x="16" y="46" font-size="9" fill="#0F766E">360° 全向压扁波束</text>
      `);

    case 'router_skirt':
      return frame('CROSS-SECTION · CONFORMAL 2.4 GHz DUAL-POL RING', `
        <ellipse cx="160" cy="74" rx="92" ry="40" fill="none" stroke="#64748B" stroke-width="1.8" stroke-dasharray="5 4"/>
        <g stroke="#B45309" stroke-width="2.8">
          <line x1="78" y1="62" x2="96" y2="86"/>
          <line x1="224" y1="62" x2="242" y2="86"/>
          <line x1="146" y1="30" x2="174" y2="38"/>
          <line x1="146" y1="110" x2="174" y2="118"/>
        </g>
        <text x="104" y="78" font-size="9.5" fill="#0F766E" font-weight="600">±45° 贴壳环排穿墙分集</text>
      `);

    case 'pcb_meander':
      return frame('TOP VIEW · 2.4 GHz PCB MEANDERED INVERTED-F (IFA)', `
        <rect x="26" y="28" width="112" height="86" fill="#065F46" fill-opacity="0.22" stroke="#065F46" stroke-width="1.5"/>
        <rect x="138" y="28" width="156" height="86" fill="#ECFDF5" stroke="#94A3B8" stroke-dasharray="4 3"/>
        <path d="M138 92 H164 V44 H184 V92 H204 V44 H224 V92 H244 V44 H268" fill="none" stroke="#B45309" stroke-width="4" stroke-linejoin="miter"/>
        <line x1="150" y1="92" x2="150" y2="114" stroke="#B45309" stroke-width="3"/>
        <text x="44" y="75" font-size="9.5" fill="#065F46" font-weight="600">PCB 铺铜参考地</text>
        <text x="158" y="108" font-size="8.5" fill="#0F766E">下方严禁铺铜 (Keep-Out)</text>
      `);

    case 'rf_matching':
      return frame('CIRCUIT · 50 Ω CPW LINE + π IMPEDANCE MATCHING', `
        <rect x="24" y="54" width="54" height="36" rx="3" fill="#1E293B"/>
        <text x="34" y="75" font-size="9.5" fill="#F8FAFC" font-weight="600">RF SoC</text>
        <line x1="78" y1="72" x2="246" y2="72" stroke="#B45309" stroke-width="2.6"/>
        <rect x="144" y="64" width="32" height="16" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.8"/>
        <text x="154" y="75" font-size="8.5" fill="#0F766E">L1</text>
        <line x1="122" y1="72" x2="122" y2="104" stroke="#0F766E" stroke-width="2"/>
        <line x1="198" y1="72" x2="198" y2="104" stroke="#0F766E" stroke-width="2"/>
        <line x1="112" y1="104" x2="132" y2="104" stroke="#334155" stroke-width="2"/>
        <line x1="188" y1="104" x2="208" y2="104" stroke="#334155" stroke-width="2"/>
        <path d="M246 72 L272 44 M246 72 L272 72 M246 72 L272 100" stroke="#B45309" stroke-width="2"/>
        <text x="116" y="48" font-size="9" fill="#0F766E" font-weight="600">π 型 LC 匹配网络 → 50 Ω</text>
      `);

    case 'naval_aesa':
      return frame('TOP VIEW · 4-FACE FIXED S-BAND NAVAL AESA', `
        <polygon points="160,26 218,74 160,122 102,74" fill="#CBD5E1" stroke="#334155" stroke-width="2"/>
        <g stroke="#B45309" stroke-width="4">
          <line x1="174" y1="36" x2="206" y2="62"/>
          <line x1="206" y1="86" x2="174" y2="112"/>
          <line x1="146" y1="112" x2="114" y2="86"/>
          <line x1="114" y1="62" x2="146" y2="36"/>
        </g>
        <path d="M210 44 Q256 26 262 74 M210 104 Q256 122 262 74 M110 44 Q64 26 58 74 M110 104 Q64 122 58 74" fill="none" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="218" y="24" font-size="9" fill="#0F766E" font-weight="600">4 × 90° 无盲区 360° 瞬时电扫</text>
      `);

    case 'tacan_cylinder':
      return frame('CROSS-SECTION · SOLID-STATE TACAN CYLINDER ARRAY', `
        <rect x="134" y="22" width="52" height="92" rx="8" fill="#E2E8F0" stroke="#334155" stroke-width="1.8"/>
        <line x1="160" y1="28" x2="160" y2="108" stroke="#B45309" stroke-width="3.5"/>
        <g fill="#0F766E">
          <rect x="142" y="36" width="5" height="64" rx="2"/>
          <rect x="173" y="36" width="5" height="64" rx="2"/>
        </g>
        <ellipse cx="160" cy="68" rx="96" ry="20" fill="none" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="5 3"/>
        <text x="214" y="42" font-size="9" fill="#0F766E">PIN 寄生阵调制</text>
        <text x="214" y="56" font-size="9" fill="#334155">15Hz + 135Hz 方位</text>
      `);

    case 'satcom_dome':
      return frame('CROSS-SECTION · 3-AXIS STABILIZED MARITIME SATCOM', `
        <circle cx="152" cy="74" r="52" fill="#CCFBF1" fill-opacity="0.3" stroke="#64748B" stroke-width="1.8"/>
        <path d="M126 54 Q152 88 184 62" fill="none" stroke="#334155" stroke-width="3.2"/>
        <line x1="152" y1="76" x2="162" y2="48" stroke="#B45309" stroke-width="2.5"/>
        <rect x="140" y="90" width="24" height="22" fill="#475569"/>
        <path d="M166 42 L226 10" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="5 3"/>
        <text x="208" y="44" font-size="9" fill="#0F766E" font-weight="600">陀螺三轴稳瞄</text>
        <text x="208" y="58" font-size="9" fill="#334155">抗舰体横纵摇</text>
      `);

    case 'watch_bezel_loop':
      return frame('TOP VIEW · TITANIUM WATCH BEZEL SPLIT-RING RADIATOR', `
        <circle cx="122" cy="70" r="44" fill="#E2E8F0" stroke="#475569" stroke-width="6"/>
        <path d="M88 42 A44 44 0 0 1 156 42" fill="none" stroke="#B45309" stroke-width="6.5"/>
        <path d="M164 56 A44 44 0 0 1 156 98" fill="none" stroke="#0F766E" stroke-width="6.5"/>
        <line x1="82" y1="45" x2="94" y2="52" stroke="#CCFBF1" stroke-width="4"/>
        <line x1="150" y1="36" x2="162" y2="46" stroke="#CCFBF1" stroke-width="4"/>
        <circle cx="122" cy="70" r="26" fill="#0F172A"/>
        <text x="184" y="54" font-size="9" fill="#B45309" font-weight="600">金属表圈断点环形辐射</text>
        <text x="184" y="70" font-size="9" fill="#0F766E">eSIM / L1+L5 双频共用</text>
        <text x="184" y="86" font-size="8.5" fill="#475569">远离手腕皮肤吸收区</text>
      `);

    case 'tws_stem_lds':
      return frame('CROSS-SECTION · TWS STEM 3D LDS INVERTED-F ANTENNA', `
        <path d="M84 30 Q122 18 134 46 V118 Q134 128 118 128 Q102 128 102 118 V62 Q74 56 84 30 Z" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
        <path d="M126 48 V116 H112 V88 H126" fill="none" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M138 74 Q168 54 188 74 M142 84 Q178 62 204 84" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="158" y="42" font-size="9" fill="#B45309" font-weight="600">柄外侧 LDS 激光雕铜 IFA</text>
        <text x="158" y="106" font-size="8.5" fill="#0F766E">向外辐射，避开颅骨吸收</text>
      `);

    case 'nfmi_head_coil':
      return frame('CROSS-SECTION · NEAR-FIELD MAGNETIC INDUCTION (NFMI)', `
        <ellipse cx="160" cy="72" rx="58" ry="44" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.5"/>
        <rect x="82" y="64" width="22" height="16" rx="3" fill="#B45309"/>
        <rect x="216" y="64" width="22" height="16" rx="3" fill="#B45309"/>
        <path d="M104 68 Q160 32 216 68 M104 72 H216 M104 76 Q160 112 216 76" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <rect x="118" y="63" width="84" height="17" rx="3" fill="#E2E8F0"/>
        <text x="160" y="75" text-anchor="middle" font-size="9" fill="#0F172A" font-weight="600">10.6 MHz 穿颅磁通</text>
        <text x="20" y="106" font-size="8.5" fill="#B45309">左耳磁棒线圈</text>
        <text x="224" y="106" font-size="8.5" fill="#B45309">右耳磁棒线圈</text>
      `);

    case 'xr_temple_fpc':
      return frame('CROSS-SECTION · AR GLASSES 5 MM TEMPLE FPC DIPOLE', `
        <rect x="26" y="48" width="268" height="32" rx="8" fill="#1E293B"/>
        <rect x="52" y="52" width="102" height="10" fill="#B45309"/>
        <rect x="166" y="52" width="102" height="10" fill="#B45309"/>
        <rect x="92" y="68" width="136" height="8" fill="#64748B"/>
        <path d="M160 44 Q160 14 236 16 M160 44 Q160 14 84 16" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="58" y="34" font-size="9" fill="#0F766E" font-weight="600">外侧低 SAR 柔性偶极子</text>
        <text x="98" y="96" font-size="8.5" fill="#475569">内侧主板地屏蔽太阳穴组织</text>
      `);

    case 'smart_speaker_ring':
      return frame('TOP VIEW · SMART SPEAKER 360° TOP-RING DIPOLE ARRAY', `
        <circle cx="118" cy="70" r="46" fill="#E2E8F0" stroke="#334155" stroke-width="2"/>
        <circle cx="118" cy="70" r="24" fill="#F8FAFC" stroke="#94A3B8" stroke-dasharray="3 2"/>
        <path d="M84 48 Q118 22 152 48" fill="none" stroke="#B45309" stroke-width="3.6"/>
        <path d="M84 92 Q118 118 152 92" fill="none" stroke="#0F766E" stroke-width="3.6"/>
        <circle cx="118" cy="70" r="56" fill="none" stroke="#0F766E" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="184" y="54" font-size="9" fill="#B45309" font-weight="600">顶环双频 2×2 MIMO PCB 振子</text>
        <text x="184" y="70" font-size="8.5" fill="#0F766E">远离底部低音磁钢与电源</text>
        <text x="184" y="86" font-size="8.5" fill="#475569">与麦克风环阵列包地隔离</text>
      `);

    case 'car_sharkfin':
      return frame('CROSS-SECTION · AUTOMOTIVE SHARK-FIN MULTI-BAND POD', `
        <path d="M36 104 Q112 96 196 24 L256 104 Z" fill="#E2E8F0" stroke="#334155" stroke-width="2"/>
        <rect x="24" y="104" width="272" height="12" fill="#475569"/>
        <rect x="78" y="86" width="38" height="14" fill="#0F766E"/>
        <polygon points="144,100 156,56 184,56 176,100" fill="#B45309"/>
        <polygon points="198,100 208,38 232,100" fill="#B45309" fill-opacity="0.72"/>
        <text x="64" y="78" font-size="8.5" fill="#0F766E" font-weight="600">GNSS 陶瓷</text>
        <text x="136" y="46" font-size="8.5" fill="#B45309" font-weight="600">5G / V2X</text>
        <text x="196" y="113" font-size="8" fill="#F8FAFC">金属车顶地网</text>
      `);

    case 'car_77g_radar':
      return frame('TOP VIEW · 77 GHz AUTOMOTIVE SERIES-FED PATCH ARRAY', `
        <rect x="36" y="24" width="156" height="96" rx="4" fill="#065F46" fill-opacity="0.16" stroke="#065F46" stroke-width="1.6"/>
        ${[58, 92, 126, 160].map((x) => `
          <line x1="${x}" y1="34" x2="${x}" y2="112" stroke="#B45309" stroke-width="2"/>
          <rect x="${x - 5}" y="36" width="10" height="8" fill="#B45309"/>
          <rect x="${x - 8}" y="52" width="16" height="10" fill="#B45309"/>
          <rect x="${x - 10}" y="70" width="20" height="10" fill="#B45309"/>
          <rect x="${x - 8}" y="88" width="16" height="10" fill="#B45309"/>
        `).join('')}
        <text x="204" y="54" font-size="9" fill="#B45309" font-weight="600">切比雪夫渐变串馈阵</text>
        <text x="204" y="70" font-size="8.5" fill="#0F766E">λ ≈ 3.9 mm 穿雨雾</text>
        <text x="204" y="86" font-size="8.5" fill="#475569">压低旁瓣抗虚警</text>
      `);

    case 'car_glass_silver':
      return frame('ELEVATION · REAR WINDSHIELD PRINTED SILVER ANTENNA', `
        <polygon points="62,24 258,24 284,114 36,114" fill="#CCFBF1" fill-opacity="0.38" stroke="#475569" stroke-width="2"/>
        <path d="M84 36 H236 M96 48 H224 M160 36 V54 H210" fill="none" stroke="#B45309" stroke-width="2.6"/>
        <g stroke="#94A3B8" stroke-width="1.4">
          <line x1="66" y1="70" x2="254" y2="70"/>
          <line x1="58" y1="82" x2="262" y2="82"/>
          <line x1="52" y1="94" x2="268" y2="94"/>
          <line x1="46" y1="104" x2="274" y2="104"/>
        </g>
        <text x="92" y="64" font-size="8.5" fill="#B45309" font-weight="600">上区银浆印刷 FM/DAB/5G 天线</text>
        <text x="108" y="99" font-size="8.5" fill="#475569">下区直流除霜加热丝（扼流隔离）</text>
      `);

    case 'airliner_weather_slot':
      return frame('CROSS-SECTION · NOSE RADOME + SLOTTED WAVEGUIDE ARRAY', `
        <path d="M52 22 Q208 22 276 74 Q208 126 52 126" fill="#E2E8F0" fill-opacity="0.4" stroke="#334155" stroke-width="2"/>
        <path d="M108 26 Q204 34 264 68" fill="none" stroke="#0F766E" stroke-width="2.2" stroke-dasharray="6 3"/>
        <rect x="118" y="34" width="16" height="80" rx="2" fill="#B45309"/>
        <g stroke="#FEF3C7" stroke-width="2">
          <line x1="122" y1="44" x2="130" y2="44"/>
          <line x1="122" y1="58" x2="130" y2="58"/>
          <line x1="122" y1="72" x2="130" y2="72"/>
          <line x1="122" y1="86" x2="130" y2="86"/>
          <line x1="122" y1="100" x2="130" y2="100"/>
        </g>
        <rect x="86" y="64" width="32" height="20" fill="#334155"/>
        <text x="150" y="24" font-size="8.5" fill="#0F766E" font-weight="600">表面防雷分流条</text>
        <text x="148" y="76" font-size="9" fill="#B45309" font-weight="600">X 波段平板缝隙阵</text>
      `);

    case 'airliner_blade_vhf':
      return frame('CROSS-SECTION · AERODYNAMIC VHF / ATC BLADE ANTENNA', `
        <rect x="24" y="96" width="272" height="14" fill="#475569"/>
        <path d="M112 96 L142 24 H182 L198 96 Z" fill="#CCFBF1" fill-opacity="0.55" stroke="#334155" stroke-width="2"/>
        <polygon points="134,94 150,34 176,34 182,94" fill="#B45309" fill-opacity="0.88"/>
        <path d="M104 54 Q66 54 44 68 M204 54 Q242 54 264 68" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="196" y="36" font-size="9" fill="#B45309" font-weight="600">NACA 翼型气动罩</text>
        <text x="196" y="50" font-size="8.5" fill="#0F766E">宽带 λ/4 单极导体</text>
        <text x="108" y="106" font-size="8.5" fill="#F8FAFC">金属蒙皮参考地</text>
      `);

    case 'qha_helix':
      return frame('CROSS-SECTION · QUADRIFILAR HELIX (QHA)', `
        <rect x="64" y="24" width="44" height="92" rx="10" fill="#E2E8F0" stroke="#334155" stroke-width="1.8"/>
        <path d="M72 108 C72 86 100 78 100 58 C100 42 72 36 72 28" fill="none" stroke="#B45309" stroke-width="2.8"/>
        <path d="M100 108 C100 86 72 78 72 58 C72 42 100 36 100 28" fill="none" stroke="#0F766E" stroke-width="2.8"/>
        <path d="M28 56 Q86 -4 144 56" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="154" y="42" font-size="9" fill="#B45309" font-weight="600">0°/90°/180°/270° 四臂螺旋</text>
        <text x="154" y="58" font-size="8.5" fill="#0F766E">宽半球圆极化（无需精确瞄星）</text>
        <text x="154" y="74" font-size="8.5" fill="#475569">抗电离层法拉第极化旋转</text>
      `);

    case 'rubber_duck_helix':
      return frame('CROSS-SECTION · HELICAL RUBBER-DUCK WHIP', `
        <rect x="74" y="16" width="24" height="90" rx="11" fill="#1E293B"/>
        <path d="M86 102 L79 94 L93 86 L79 78 L93 70 L79 62 L93 54 L79 46 L93 38 L79 30 L89 22" fill="none" stroke="#F59E0B" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="68" y="104" width="36" height="14" fill="#64748B"/>
        <path d="M64 60 Q36 60 24 72 M108 60 Q134 60 144 72" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="154" y="42" font-size="9" fill="#B45309" font-weight="600">紧绕钢丝法向模螺旋加感</text>
        <text x="154" y="58" font-size="8.5" fill="#0F766E">将 λ/4 长鞭压缩至 15 cm</text>
        <text x="154" y="74" font-size="8.5" fill="#475569">水平 360° 垂直极化全向</text>
      `);

    case 'appliance_60g_radar':
      return frame('CROSS-SECTION · 60 GHz PRESENCE RADAR BEHIND RADOME', `
        <rect x="34" y="32" width="252" height="12" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.4"/>
        <rect x="86" y="56" width="148" height="22" rx="3" fill="#065F46" fill-opacity="0.2" stroke="#065F46" stroke-width="1.5"/>
        <g fill="#B45309">
          <rect x="100" y="61" width="14" height="12"/>
          <rect x="128" y="61" width="14" height="12"/>
          <rect x="156" y="61" width="14" height="12"/>
          <rect x="184" y="61" width="14" height="12"/>
          <rect x="208" y="61" width="14" height="12"/>
        </g>
        <path d="M180 28 L142 6 M180 28 L180 4 M180 28 L218 6" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="20" y="24" font-size="8.5" fill="#0F766E">半波长透波面罩 (≈1.5 mm)</text>
        <text x="66" y="98" font-size="9" fill="#B45309" font-weight="600">2T4R MIMO 微带贴片阵 · 捕捉 1 mm 呼吸微动</text>
      `);

    case 'microwave_cavity_feed':
      return frame('CROSS-SECTION · MAGNETRON TO CAVITY FEED', `
        <rect x="22" y="42" width="46" height="58" rx="4" fill="#1E293B"/>
        <text x="30" y="74" font-size="8.5" fill="#F8FAFC" font-weight="600">磁控管</text>
        <rect x="68" y="56" width="56" height="28" fill="#CBD5E1" stroke="#334155" stroke-width="1.8"/>
        <line x1="68" y1="70" x2="88" y2="70" stroke="#B45309" stroke-width="4"/>
        <rect x="124" y="54" width="7" height="32" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.5"/>
        <rect x="131" y="22" width="164" height="96" fill="#F1F5F9" stroke="#334155" stroke-width="2.2"/>
        <path d="M136 70 Q168 32 200 70 T264 70 T290 70" fill="none" stroke="#B45309" stroke-width="2.2"/>
        <path d="M136 70 Q168 108 200 70 T264 70" fill="none" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="76" y="48" font-size="8.5" fill="#334155">TE10 波导 + 云母窗</text>
        <text x="156" y="110" font-size="8.5" fill="#0F766E" font-weight="600">2.45 GHz 多模驻波加热腔</text>
      `);

    case 'microwave_choke_door':
      return frame('CROSS-SECTION · CUTOFF MESH + λ/4 CHOKE DOOR SEAL', `
        <rect x="26" y="24" width="12" height="94" fill="#334155"/>
        <rect x="52" y="24" width="18" height="44" fill="#475569"/>
        <path d="M70 68 H122 V92 H52 V68" fill="#CCFBF1" stroke="#0F766E" stroke-width="2"/>
        <line x1="70" y1="80" x2="118" y2="80" stroke="#B45309" stroke-width="2.4" stroke-dasharray="4 2"/>
        <rect x="152" y="26" width="136" height="88" fill="#E2E8F0" stroke="#334155" stroke-width="1.8"/>
        <g fill="#475569">
          ${[42, 58, 74, 90, 102].map((y) => [170, 192, 214, 236, 258, 274].map((x) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')).join('')}
        </g>
        <text x="52" y="112" font-size="8.5" fill="#B45309" font-weight="600">λ/4 ≈ 30.6 mm 扼流槽</text>
        <text x="164" y="126" font-size="8.5" fill="#0F766E">截止波导孔网 (d ≪ λ/2)</text>
      `);

    case 'uhf_rfid_tag':
      return frame('TOP VIEW · 915 MHz PASSIVE UHF RFID MEANDER + T-MATCH', `
        <rect x="24" y="28" width="272" height="84" rx="6" fill="#FFFFFF" stroke="#94A3B8" stroke-dasharray="4 3"/>
        <path d="M40 94 V44 H56 V94 H72 V44 H88 V94 H104 V68 H216 V94 H232 V44 H248 V94 H264 V44 H280 V94" fill="none" stroke="#64748B" stroke-width="3.2" stroke-linejoin="miter"/>
        <rect x="132" y="54" width="56" height="28" fill="none" stroke="#0F766E" stroke-width="2.2"/>
        <rect x="152" y="48" width="16" height="12" rx="2" fill="#B45309"/>
        <text x="114" y="42" font-size="8.5" fill="#B45309" font-weight="600">整流芯片 + T-Match 共轭环</text>
        <text x="86" y="106" font-size="8.5" fill="#0F766E">无电池反向散射通信（Backscatter）</text>
      `);

    case 'etc_58g_patch':
      return frame('TOP VIEW · 5.8 GHz ETC CIRCULAR-POL TRUNCATED PATCH', `
        <rect x="52" y="22" width="106" height="96" rx="4" fill="#065F46" fill-opacity="0.18" stroke="#065F46" stroke-width="1.6"/>
        <polygon points="84,36 140,36 140,92 126,106 70,106 70,50" fill="#B45309" fill-opacity="0.88" stroke="#78350F" stroke-width="1.5"/>
        <circle cx="105" cy="84" r="4" fill="#FEF3C7"/>
        <text x="174" y="50" font-size="9" fill="#B45309" font-weight="600">5.8 GHz 切角圆极化贴片</text>
        <text x="174" y="66" font-size="8.5" fill="#0F766E">斜朝龙门架，防邻道误刷</text>
        <text x="174" y="82" font-size="8.5" fill="#475569">抗挡风玻璃斜倾极化畸变</text>
      `);

    case 'rail_balise_coil':
      return frame('CROSS-SECTION · 27 MHz HSR BOGIE BALISE INTERROGATION', `
        <rect x="92" y="18" width="136" height="26" rx="4" fill="#334155"/>
        <text x="112" y="34" font-size="8.5" fill="#F8FAFC" font-weight="600">车底 BTM 发射/接收线圈</text>
        <rect x="116" y="92" width="88" height="22" rx="3" fill="#F59E0B" stroke="#92400E" stroke-width="1.6"/>
        <text x="128" y="106" font-size="8.5" fill="#0F172A" font-weight="600">轨枕无源应答器</text>
        <path d="M132 46 V88 M160 46 V88 M188 46 V88" stroke="#0F766E" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="20" y="70" font-size="8.5" fill="#0F766E">27 MHz 供能↓</text>
        <text x="218" y="70" font-size="8.5" fill="#B45309">↑4.2 MHz 报文</text>
      `);

    case 'das_ufo_cone':
      return frame('CROSS-SECTION · CEILING WIDEBAND DISCONE DOME', `
        <rect x="24" y="18" width="272" height="12" fill="#334155"/>
        <path d="M88 30 Q160 104 232 30 Z" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/>
        <line x1="120" y1="36" x2="200" y2="36" stroke="#B45309" stroke-width="3.2"/>
        <polygon points="160,38 134,70 186,70" fill="#B45309" fill-opacity="0.86"/>
        <path d="M126 78 L72 112 M160 80 V116 M194 78 L248 112" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="26" y="62" font-size="8.5" fill="#0F766E">吊顶金属地</text>
        <text x="196" y="102" font-size="8.5" fill="#B45309" font-weight="600">0.7–4 GHz 盘锥全向</text>
      `);

    case 'leaky_feeder':
      return frame('SIDE VIEW · PERIODIC SLOTTED LEAKY COAX (LCX)', `
        <rect x="20" y="46" width="280" height="28" rx="14" fill="#1E293B"/>
        <line x1="28" y1="60" x2="292" y2="60" stroke="#F59E0B" stroke-width="3"/>
        <g stroke="#CCFBF1" stroke-width="2.4">
          ${[56, 92, 128, 164, 200, 236, 272].map((x, i) => `<line x1="${x - 5}" y1="${i % 2 ? 50 : 66}" x2="${x + 5}" y2="${i % 2 ? 66 : 50}"/>`).join('')}
        </g>
        <path d="M64 80 Q112 106 160 80 T256 80" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="68" y="34" font-size="9" fill="#B45309" font-weight="600">外导体周期“八字”辐射槽</text>
        <text x="72" y="112" font-size="8.5" fill="#0F766E">沿隧道数百米连续均匀漏波覆盖</text>
      `);

    case 'elevator_lpda':
      return frame('ELEVATION · SHAFT TOP-MOUNTED LPDA ARRAY', `
        <rect x="44" y="16" width="12" height="106" fill="#475569"/>
        <rect x="164" y="16" width="12" height="106" fill="#475569"/>
        <line x1="110" y1="22" x2="110" y2="76" stroke="#334155" stroke-width="2.4"/>
        <g stroke="#B45309" stroke-width="2.2">
          <line x1="74" y1="28" x2="146" y2="28"/>
          <line x1="80" y1="38" x2="140" y2="38"/>
          <line x1="86" y1="48" x2="134" y2="48"/>
          <line x1="92" y1="58" x2="128" y2="58"/>
          <line x1="98" y1="68" x2="122" y2="68"/>
        </g>
        <path d="M110 78 L80 116 M110 78 V118 M110 78 L140 116" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="188" y="46" font-size="9" fill="#B45309" font-weight="600">井道顶鱼骨对数周期阵</text>
        <text x="188" y="64" font-size="8.5" fill="#0F766E">9–12 dBi 竖直端射</text>
        <text x="188" y="80" font-size="8.5" fill="#475569">沿井道波导直灌底层</text>
      `);

    case 'slotted_pylon':
      return frame('CROSS-SECTION · SLOTTED-CYLINDER TV PYLON', `
        <rect x="78" y="16" width="44" height="102" rx="8" fill="#E2E8F0" stroke="#334155" stroke-width="1.8"/>
        <rect x="95" y="24" width="10" height="86" fill="#B45309" fill-opacity="0.28" stroke="#B45309" stroke-width="1.4"/>
        <g stroke="#0F766E" stroke-width="3">
          <line x1="100" y1="30" x2="100" y2="46"/>
          <line x1="100" y1="56" x2="100" y2="72"/>
          <line x1="100" y1="82" x2="100" y2="98"/>
        </g>
        <path d="M72 64 Q40 64 26 76 M128 64 Q146 64 156 72" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="158" y="42" font-size="9" fill="#B45309" font-weight="600">圆柱纵缝水平极化阵</text>
        <text x="158" y="58" font-size="8.5" fill="#0F766E">360° 高圆度全向辐射</text>
        <text x="158" y="74" font-size="8.5" fill="#475569">带 1° 电下倾与零点填充</text>
      `);

    case 'am_tower_insulator':
      return frame('ELEVATION · INSULATED AM MONOPOLE + RADIALS', `
        <polygon points="104,16 92,86 116,86" fill="none" stroke="#B45309" stroke-width="2.2"/>
        <line x1="96" y1="40" x2="112" y2="40" stroke="#B45309" stroke-width="1.4"/>
        <line x1="94" y1="62" x2="114" y2="62" stroke="#B45309" stroke-width="1.4"/>
        <rect x="96" y="88" width="16" height="14" rx="2" fill="#FFFFFF" stroke="#0F766E" stroke-width="2"/>
        <line x1="20" y1="104" x2="184" y2="104" stroke="#334155" stroke-width="2"/>
        <path d="M104 108 L36 118 M104 108 L172 118" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="140" y="40" font-size="9" fill="#B45309" font-weight="600">整座钢塔即 0.53λ 天线</text>
        <text x="140" y="60" font-size="8.5" fill="#0F766E">塔脚高压陶瓷绝缘座</text>
        <text x="140" y="78" font-size="8.5" fill="#475569">地下 120 根铜丝地网</text>
      `);

    case 'hf_lpda_tower':
      return frame('TOP VIEW · ROTATABLE HF LOG-PERIODIC ARRAY', `
        <line x1="46" y1="62" x2="216" y2="62" stroke="#334155" stroke-width="2.5"/>
        <g stroke="#B45309" stroke-width="2.4">
          <line x1="62" y1="18" x2="62" y2="106"/>
          <line x1="92" y1="26" x2="92" y2="98"/>
          <line x1="122" y1="34" x2="122" y2="90"/>
          <line x1="152" y1="42" x2="152" y2="82"/>
          <line x1="182" y1="48" x2="182" y2="76"/>
        </g>
        <path d="M220 62 L292 42 M220 62 H298 M220 62 L292 82" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="164" y="28" font-size="9" fill="#0F766E" font-weight="600">6–26 MHz 宽带端射</text>
        <text x="164" y="106" font-size="8.5" fill="#475569">360° 电动旋转跨洲天波</text>
      `);

    case 'awacs_rotodome':
      return frame('CROSS-SECTION · AWACS ROTODOME RADAR ARRAY', `
        <ellipse cx="160" cy="56" rx="126" ry="28" fill="#E2E8F0" stroke="#334155" stroke-width="2"/>
        <rect x="76" y="46" width="168" height="10" fill="#B45309"/>
        <rect x="92" y="59" width="136" height="8" fill="#0F766E"/>
        <line x1="122" y1="84" x2="112" y2="116" stroke="#475569" stroke-width="5"/>
        <line x1="198" y1="84" x2="208" y2="116" stroke="#475569" stroke-width="5"/>
        <text x="48" y="24" font-size="9" fill="#B45309" font-weight="600">S 波段超低副瓣主阵（< -45 dB）</text>
        <text x="128" y="108" font-size="8.5" fill="#0F766E">背靠背 IFF 阵 + 翼型减阻罩</text>
      `);

    case 'esm_interferometer':
      return frame('TOP VIEW · NON-UNIFORM BASELINE ESM ARRAY', `
        <rect x="28" y="70" width="264" height="24" rx="5" fill="#CBD5E1" stroke="#334155" stroke-width="1.8"/>
        <g fill="#B45309">
          <circle cx="56" cy="82" r="7"/>
          <circle cx="96" cy="82" r="7"/>
          <circle cx="176" cy="82" r="7"/>
          <circle cx="264" cy="82" r="7"/>
        </g>
        <path d="M40 20 L146 66 M100 14 L206 60 M160 12 L266 58" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="58" y="114" font-size="8.5" fill="#B45309" font-weight="600">短基线解模糊 + 长基线亚度级静默干涉测向</text>
      `);

    case 'uav_satcom_dome':
      return frame('CROSS-SECTION · UAV NOSE RADOME SATCOM DISH', `
        <path d="M38 106 Q72 24 226 30 Q268 42 284 106 Z" fill="#E2E8F0" fill-opacity="0.52" stroke="#334155" stroke-width="2"/>
        <path d="M96 86 Q134 52 184 86" fill="none" stroke="#B45309" stroke-width="3.5"/>
        <line x1="140" y1="70" x2="140" y2="54" stroke="#334155" stroke-width="2.4"/>
        <rect x="124" y="88" width="32" height="16" fill="#475569"/>
        <path d="M140 50 L122 10 M140 50 L158 10" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="174" y="54" font-size="9" fill="#B45309" font-weight="600">Ku/Ka 伺服大锅</text>
        <text x="174" y="69" font-size="8.5" fill="#0F766E">穿越 36,000 km 稳锁星</text>
      `);

    case 'uav_sar_pod':
      return frame('CROSS-SECTION · BELLY SIDE-LOOKING SAR POD', `
        <path d="M46 42 H198 Q226 42 226 66 Q226 88 198 88 H46 Q24 88 24 66 Q24 42 46 42 Z" fill="#CBD5E1" stroke="#334155" stroke-width="2"/>
        <rect x="52" y="56" width="144" height="16" rx="2" fill="#B45309"/>
        <path d="M124 76 L248 118 M124 76 L292 102" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="5 3"/>
        <text x="58" y="34" font-size="9" fill="#B45309" font-weight="600">机腹吊舱 X/Ku 合成孔径阵</text>
        <text x="184" y="122" font-size="8.5" fill="#0F766E">穿云破雾侧视成像</text>
      `);

    case 'crpa_antijam':
      return frame('TOP VIEW · 7-ELEMENT ANTI-JAM CRPA ARRAY', `
        <circle cx="96" cy="68" r="44" fill="#E2E8F0" stroke="#334155" stroke-width="2"/>
        <g fill="#B45309">
          <rect x="90" y="62" width="12" height="12" rx="1.5"/>
          ${[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = (96 + 26 * Math.cos(rad) - 5.5).toFixed(1);
            const y = (68 + 26 * Math.sin(rad) - 5.5).toFixed(1);
            return `<rect x="${x}" y="${y}" width="11" height="11" rx="1.5"/>`;
          }).join('')}
        </g>
        <text x="156" y="44" font-size="9" fill="#B45309" font-weight="600">7 阵元自适应调零圆阵</text>
        <text x="156" y="62" font-size="8.5" fill="#0F766E">向干扰源抠出 >40 dB 零陷</text>
        <text x="156" y="78" font-size="8.5" fill="#475569">主瓣稳锁头顶导航卫星</text>
      `);

    case 'drone_rtk_dome':
      return frame('CROSS-SECTION · CM-LEVEL MULTI-BAND RTK DOME', `
        <path d="M58 88 V40 Q58 22 100 22 Q142 22 142 40 V88 Z" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
        <rect x="66" y="88" width="68" height="12" fill="#475569"/>
        <rect x="74" y="68" width="52" height="14" fill="#B45309" fill-opacity="0.88"/>
        <rect x="82" y="54" width="36" height="12" fill="#0F766E" fill-opacity="0.85"/>
        <text x="156" y="46" font-size="9" fill="#B45309" font-weight="600">叠层陶瓷 / 四臂螺旋双模</text>
        <text x="156" y="64" font-size="8.5" fill="#0F766E">相位中心稳如磐石 (<2 mm)</text>
        <text x="156" y="80" font-size="8.5" fill="#475569">高举避开机身电调噪声</text>
      `);

    case 'drone_leg_dipole':
      return frame('CROSS-SECTION · LANDING-LEG DUAL-BAND DIPOLE', `
        <rect x="82" y="16" width="26" height="100" rx="10" fill="#E2E8F0" stroke="#334155" stroke-width="1.8"/>
        <rect x="91" y="28" width="8" height="34" fill="#B45309"/>
        <rect x="91" y="68" width="8" height="34" fill="#0F766E"/>
        <path d="M74 64 Q44 64 30 78 M116 64 Q138 64 148 76" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="154" y="46" font-size="9" fill="#B45309" font-weight="600">脚架管内埋双频偶极子</text>
        <text x="154" y="64" font-size="8.5" fill="#0F766E">2.4 / 5.8 GHz 垂直全向</text>
        <text x="154" y="80" font-size="8.5" fill="#475569">悬空避开碳纤电池屏蔽</text>
      `);

    case 'heli_mast_radar':
      return frame('CROSS-SECTION · MAST-MOUNTED 35 GHz RADAR', `
        <ellipse cx="104" cy="36" rx="54" ry="18" fill="#CBD5E1" stroke="#334155" stroke-width="2"/>
        <rect x="74" y="31" width="60" height="10" fill="#B45309"/>
        <rect x="94" y="54" width="20" height="58" fill="#475569"/>
        <line x1="22" y1="74" x2="186" y2="74" stroke="#1E293B" stroke-width="4"/>
        <line x1="104" y1="42" x2="104" y2="112" stroke="#F59E0B" stroke-width="2.5" stroke-dasharray="4 2"/>
        <text x="166" y="34" font-size="9" fill="#B45309" font-weight="600">35 GHz 桅顶静止雷达球</text>
        <text x="166" y="52" font-size="8.5" fill="#0F766E">空心主轴穿波导不随桨转</text>
        <text x="166" y="96" font-size="8.5" fill="#475569">树梢隐蔽仅探头扫描</text>
      `);

    case 'heli_towel_bar':
      return frame('SIDE VIEW · HELICOPTER HF TOWEL-BAR LOOP', `
        <polygon points="24,84 284,74 284,96 24,104" fill="#64748B" stroke="#334155" stroke-width="1.6"/>
        <path d="M72 82 V52 H234 V76" fill="none" stroke="#B45309" stroke-width="3.6" stroke-linejoin="round"/>
        <rect x="64" y="76" width="16" height="12" fill="#FFFFFF" stroke="#0F766E" stroke-width="2"/>
        <path d="M154 48 L124 14 M154 48 V12 M154 48 L184 14" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="20" y="34" font-size="8.5" fill="#0F766E" font-weight="600">NVIS 朝天顶打电离层</text>
        <text x="188" y="34" font-size="8.5" fill="#B45309" font-weight="600">2–30 MHz 翻山通信</text>
        <text x="86" y="114" font-size="8.5" fill="#334155">前端 ATU 绝缘馈电 · 尾端与尾梁短接成环</text>
      `);

    case 'airship_internal_array':
      return frame('CROSS-SECTION · AIRSHIP INTERNAL UHF ARRAY', `
        <ellipse cx="160" cy="64" rx="134" ry="44" fill="#E2E8F0" fill-opacity="0.5" stroke="#334155" stroke-width="2"/>
        <rect x="86" y="42" width="148" height="44" rx="4" fill="#B45309" fill-opacity="0.2" stroke="#B45309" stroke-width="2"/>
        <g stroke="#B45309" stroke-width="2">
          ${[104, 132, 160, 188, 216].map((x) => `<line x1="${x}" y1="48" x2="${x}" y2="80"/>`).join('')}
        </g>
        <path d="M160 90 L110 122 M160 90 V124 M160 90 L210 122" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="68" y="28" font-size="9" fill="#0F766E" font-weight="600">透波氦气囊 = 天然无风阻巨型雷达罩</text>
        <text x="98" y="102" font-size="8.5" fill="#B45309" font-weight="600">20–40 m 柔性薄膜相控阵</text>
      `);

    case 'sonde_wire_monopole':
      return frame('ELEVATION · 403 MHz RADIOSONDE WIRE MONOPOLE', `
        <rect x="74" y="16" width="44" height="32" rx="4" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
        <rect x="82" y="24" width="28" height="14" fill="#0F766E" fill-opacity="0.25" stroke="#0F766E"/>
        <line x1="96" y1="48" x2="96" y2="112" stroke="#B45309" stroke-width="2.8"/>
        <path d="M84 82 Q44 82 28 96 M108 82 Q138 82 150 96" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="148" y="38" font-size="9" fill="#B45309" font-weight="600">18.5 cm 垂挂 λ/4 细钢丝</text>
        <text x="148" y="56" font-size="8.5" fill="#0F766E">60 mW 传回 200 km 气象站</text>
        <text x="148" y="74" font-size="8.5" fill="#475569">靠重力自然绷直 · 成本几分钱</text>
      `);

    case 'marine_slot_bar':
      return frame('TOP VIEW · MARINE X/S SLOTTED WAVEGUIDE BAR', `
        <rect x="28" y="48" width="264" height="24" rx="4" fill="#CBD5E1" stroke="#334155" stroke-width="2"/>
        <g stroke="#B45309" stroke-width="2.4">
          ${[52, 76, 100, 124, 148, 172, 196, 220, 244, 268].map((x, i) => `<line x1="${x - 4}" y1="${i % 2 ? 53 : 67}" x2="${x + 4}" y2="${i % 2 ? 67 : 53}"/>`).join('')}
        </g>
        <path d="M160 44 L148 10 M160 44 V8 M160 44 L172 10" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="3 2"/>
        <text x="58" y="94" font-size="9" fill="#B45309" font-weight="600">2–4 m 长横杠压出 0.8° 水平“光刀”波束</text>
        <text x="74" y="110" font-size="8.5" fill="#0F766E">垂直面宽 ±12° 抵御巨轮大风浪横摇</text>
      `);

    case 'leo_flat_panel':
      return frame('CROSS-SECTION · LEO FLAT-PANEL PHASED ARRAY', `
        <polygon points="40,78 242,46 250,62 48,94" fill="#CBD5E1" stroke="#334155" stroke-width="2"/>
        <g fill="#B45309">
          ${[74, 104, 134, 164, 194, 224].map((x, i) => `<rect x="${x}" y="${72 - i * 4.8}" width="16" height="5" transform="rotate(-9 ${x} ${72 - i * 4.8})"/>`).join('')}
        </g>
        <path d="M142 54 L106 10 M142 54 L142 8 M142 54 L196 14" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="36" y="34" font-size="9" fill="#0F766E" font-weight="600">±70° 纯电子瞬时扫星</text>
        <text x="64" y="112" font-size="8.5" fill="#B45309" font-weight="600">千单元微带贴片 · 无转动件抗 10G 劈浪</text>
      `);

    case 'sub_vlf_tow':
      return frame('SIDE VIEW · SUBMARINE VLF FLOATING-WIRE TOW', `
        <path d="M18 32 Q60 26 102 32 T186 32 T270 32 T304 32" fill="none" stroke="#0EA5E9" stroke-width="2"/>
        <rect x="18" y="32" width="286" height="84" fill="#E0F2FE" fill-opacity="0.45"/>
        <ellipse cx="78" cy="86" rx="46" ry="16" fill="#1E293B"/>
        <rect x="66" y="56" width="16" height="16" fill="#1E293B"/>
        <path d="M124 84 C166 78 188 46 288 46" fill="none" stroke="#B45309" stroke-width="3" stroke-dasharray="8 3"/>
        <path d="M210 10 V42 M250 10 V42" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="3 2"/>
        <text x="150" y="24" font-size="8.5" fill="#0F766E" font-weight="600">VLF/ELF 穿透海水</text>
        <text x="148" y="106" font-size="8.5" fill="#B45309" font-weight="600">300–600 m 漂浮拖曳线静默收报</text>
      `);

    case 'sub_mast_bundle':
      return frame('CROSS-SECTION · PRESSURE-SEALED SUBMARINE MAST', `
        <rect x="78" y="16" width="38" height="98" rx="14" fill="#334155"/>
        <rect x="84" y="22" width="26" height="26" rx="8" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.6"/>
        <rect x="88" y="56" width="18" height="20" fill="#B45309"/>
        <rect x="88" y="82" width="18" height="22" fill="#64748B"/>
        <path d="M118 34 L152 22 M118 34 L152 44" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="156" y="38" font-size="9" fill="#B45309" font-weight="600">抗 50 大气压陶瓷透波罩</text>
        <text x="156" y="56" font-size="8.5" fill="#0F766E">集成 ESM 告警 + 卫通突发</text>
        <text x="156" y="74" font-size="8.5" fill="#475569">吸波隐身涂层秒级露头</text>
      `);

    case 'tank_aps_radar':
      return frame('TOP VIEW · 4-FACE TANK APS MILLIMETER-WAVE ARRAY', `
        <rect x="56" y="34" width="60" height="60" rx="6" fill="#64748B" stroke="#1E293B" stroke-width="2"/>
        <g stroke="#B45309" stroke-width="4.5">
          <line x1="58" y1="36" x2="74" y2="28"/>
          <line x1="114" y1="36" x2="98" y2="28"/>
          <line x1="58" y1="92" x2="74" y2="100"/>
          <line x1="114" y1="92" x2="98" y2="100"/>
        </g>
        <path d="M44 26 Q14 64 44 102 M128 26 Q156 64 128 102" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">4 面装甲毫米波相控阵</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">360° + 攻顶 50 ms 拦截</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">防弹陶瓷罩抗碎石弹片</text>
      `);

    case 'tank_spring_whip':
      return frame('ELEVATION · SHOCK-SPRING TACTICAL WHIP ANTENNA', `
        <rect x="44" y="96" width="112" height="16" fill="#475569"/>
        <path d="M100 96 L92 90 L108 84 L92 78 L108 72 L100 66" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
        <line x1="100" y1="66" x2="118" y2="16" stroke="#B45309" stroke-width="3.2"/>
        <path d="M106 38 Q138 30 156 50" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="158" y="40" font-size="9" fill="#B45309" font-weight="600">重载弹簧防撞缓冲底座</text>
        <text x="158" y="58" font-size="8.5" fill="#0F766E">撞树 90° 弯折即刻回弹</text>
        <text x="158" y="76" font-size="8.5" fill="#475569">全钢车体作巨型参考地</text>
      `);

    case 'soldier_tape_blade':
      return frame('CROSS-SECTION · FOLDABLE TAPE-MEASURE BLADE', `
        <path d="M62 110 C62 72 86 64 98 20" fill="none" stroke="#1E293B" stroke-width="7" stroke-linecap="round"/>
        <path d="M62 110 C62 72 86 64 98 20" fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-dasharray="5 3"/>
        <path d="M114 48 Q128 38 142 48" fill="none" stroke="#B45309" stroke-width="2.8"/>
        <text x="152" y="40" font-size="9" fill="#B45309" font-weight="600">弧面弹簧钢卷尺结构</text>
        <text x="152" y="58" font-size="8.5" fill="#0F766E">任意对折隐藏 · 松手弹直</text>
        <text x="152" y="76" font-size="8.5" fill="#475569">高出肩顶避开人体吸收</text>
      `);

    case 'wearable_textile':
      return frame('CROSS-SECTION · E-TEXTILE CONFORMAL PATCH', `
        <rect x="34" y="88" width="252" height="18" fill="#E2E8F0" stroke="#94A3B8"/>
        <rect x="52" y="72" width="216" height="12" fill="#0F766E" fill-opacity="0.26" stroke="#0F766E" stroke-width="1.5"/>
        <rect x="64" y="56" width="192" height="14" fill="#FEF3C7" stroke="#D97706" stroke-dasharray="3 2"/>
        <rect x="96" y="46" width="128" height="9" fill="#B45309"/>
        <text x="104" y="38" font-size="9" fill="#B45309" font-weight="600">镀银导电纱绣制辐射贴片</text>
        <text x="86" y="100" font-size="8.5" fill="#475569">人体组织层（导电地网隔绝吸收）</text>
      `);

    case 'manpack_umbrella':
      return frame('CROSS-SECTION · FOLDABLE MESH SATCOM DISH', `
        <path d="M44 86 Q104 114 164 40" fill="none" stroke="#334155" stroke-width="3"/>
        <path d="M54 84 Q104 106 156 44" fill="none" stroke="#B45309" stroke-width="1.8" stroke-dasharray="3 2"/>
        <line x1="106" y1="84" x2="78" y2="34" stroke="#475569" stroke-width="2.4"/>
        <rect x="68" y="26" width="16" height="12" rx="2" fill="#B45309" transform="rotate(-28 76 32)"/>
        <path d="M126 52 L176 12 M104 68 L154 22" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="172" y="44" font-size="9" fill="#B45309" font-weight="600">网孔 ≪ λ/10 等效实镜</text>
        <text x="172" y="62" font-size="8.5" fill="#0F766E">减重 80% · 强风穿网而过</text>
        <text x="172" y="80" font-size="8.5" fill="#475569">3 分钟展开塞进 6 kg 背包</text>
      `);

    case 'leo_multibeam_dra':
      return frame('CROSS-SECTION · LEO MULTI-BEAM PHASED ARRAY (DRA)', `
        <rect x="28" y="20" width="128" height="14" rx="2" fill="#334155"/>
        <g fill="#B45309">
          ${[38, 58, 78, 98, 118, 138].map((x) => `<rect x="${x}" y="34" width="12" height="7" rx="1"/>`).join('')}
        </g>
        <path d="M92 44 L36 112 L68 112 Z" fill="#0F766E" fill-opacity="0.18" stroke="#0F766E" stroke-width="1.4"/>
        <path d="M92 44 L80 114 L106 114 Z" fill="#B45309" fill-opacity="0.2" stroke="#B45309" stroke-width="1.4"/>
        <path d="M92 44 L118 112 L150 112 Z" fill="#0F766E" fill-opacity="0.18" stroke="#0F766E" stroke-width="1.4"/>
        <text x="166" y="40" font-size="9" fill="#B45309" font-weight="600">星底直接辐射电子复眼</text>
        <text x="166" y="58" font-size="8.5" fill="#0F766E">同时生成 16–48 个点波束</text>
        <text x="166" y="76" font-size="8.5" fill="#475569">毫秒级跳束锁定地面蜂窝</text>
      `);

    case 'isl_laser_terminal':
      return frame('OPTICAL LINK · 1550 nm INTER-SATELLITE LASER (ISL)', `
        <rect x="22" y="42" width="44" height="36" rx="4" fill="#334155"/>
        <polygon points="66,46 84,38 84,82 66,74" fill="#475569"/>
        <line x1="84" y1="60" x2="234" y2="60" stroke="#0F766E" stroke-width="2.6" stroke-dasharray="8 3"/>
        <polygon points="254,46 236,38 236,82 254,74" fill="#475569"/>
        <rect x="254" y="42" width="44" height="36" rx="4" fill="#334155"/>
        <text x="98" y="46" font-size="9" fill="#B45309" font-weight="600">5000 km 真空光速直连</text>
        <text x="98" y="84" font-size="8.5" fill="#0F766E">微弧度相干光 · 100 Gbps</text>
        <text x="98" y="102" font-size="8.5" fill="#475569">免地面信关站飞跃大洋两极</text>
      `);

    case 'gold_mesh_umbrella':
      return frame('CROSS-SECTION · 4.2 m GOLD MOLYBDENUM WIRE-MESH DISH', `
        <path d="M96 20 Q42 64 96 108" fill="none" stroke="#B45309" stroke-width="3.2"/>
        <path d="M90 26 Q50 64 90 102" fill="none" stroke="#D97706" stroke-width="1.8" stroke-dasharray="3 2"/>
        <line x1="70" y1="64" x2="128" y2="64" stroke="#334155" stroke-width="2.6"/>
        <polygon points="122,56 134,64 122,72" fill="#B45309"/>
        <path d="M136 52 L162 42 M136 64 L166 64 M136 76 L162 86" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="172" y="42" font-size="9" fill="#B45309" font-weight="600">碳纤伞骨 + 镀金钼丝网</text>
        <text x="172" y="60" font-size="8.5" fill="#0F766E">收拢入火箭 · 在轨弹开 4.2 m</text>
        <text x="172" y="78" font-size="8.5" fill="#475569">45 万公里架起月背天桥</text>
      `);

    case 'lunar_ncle_tripole':
      return frame('3D VECTOR · LUNAR FARSIDE ORTHOGONAL TRIPOLE (NCLE)', `
        <circle cx="92" cy="70" r="14" fill="#334155"/>
        <line x1="92" y1="56" x2="92" y2="16" stroke="#B45309" stroke-width="2.6"/>
        <line x1="104" y1="76" x2="148" y2="96" stroke="#0F766E" stroke-width="2.6"/>
        <line x1="80" y1="76" x2="36" y2="96" stroke="#0F766E" stroke-width="2.6"/>
        <text x="98" y="24" font-size="8.5" fill="#B45309" font-weight="600">Z 轴</text>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">三正交 5 m 卷尺自展鞭</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">80 kHz–80 MHz 全偏振采样</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">借月球屏蔽地球无线电噪声</text>
      `);

    case 'rover_hex_hga':
      return frame('FRONT/SIDE · GIMBALED HEX X-BAND MICROSTRIP HGA', `
        <polygon points="74,24 114,24 134,58 114,92 74,92 54,58" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
        <g fill="#B45309">
          ${[40, 56, 72].map((y) => [72, 88, 104].map((x) => `<rect x="${x}" y="${y}" width="8" height="8" rx="1"/>`).join('')).join('')}
        </g>
        <line x1="94" y1="92" x2="94" y2="112" stroke="#475569" stroke-width="3.5"/>
        <rect x="74" y="110" width="40" height="8" rx="2" fill="#334155"/>
        <text x="150" y="42" font-size="9" fill="#B45309" font-weight="600">扁平微带阵省空间抗积尘</text>
        <text x="150" y="60" font-size="8.5" fill="#0F766E">双轴云台直指 3 亿 km 地球</text>
        <text x="150" y="78" font-size="8.5" fill="#475569">24–27 dBi 圆极化 X 波段</text>
      `);

    case 'rover_uhf_helix':
      return frame('ELEVATION · MARS ROVER UHF ORBITER RELAY HELIX', `
        <rect x="44" y="96" width="94" height="14" rx="2" fill="#334155"/>
        <rect x="82" y="24" width="18" height="72" rx="8" fill="#E2E8F0" stroke="#475569" stroke-width="1.6"/>
        <path d="M84 86 Q91 78 98 72 Q91 66 84 60 Q91 54 98 48 Q91 42 84 36" fill="none" stroke="#B45309" stroke-width="2.2"/>
        <path d="M82 32 L46 12 M100 32 L136 12" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="152" y="42" font-size="9" fill="#B45309" font-weight="600">酒杯形宽仰角圆极化波束</text>
        <text x="152" y="60" font-size="8.5" fill="#0F766E">401 MHz 2 Mbps 轨道中继</text>
        <text x="152" y="78" font-size="8.5" fill="#475569">承担火星车 95% 高清回传</text>
      `);

    case 'rover_gpr_dipole':
      return frame('CROSS-SECTION · SUBSURFACE GPR BOWTIE DIPOLE', `
        <rect x="34" y="26" width="114" height="12" rx="2" fill="#475569"/>
        <polygon points="90,46 44,38 44,54" fill="#B45309"/>
        <polygon points="92,46 138,38 138,54" fill="#B45309"/>
        <line x1="20" y1="68" x2="156" y2="68" stroke="#92400E" stroke-width="2"/>
        <rect x="20" y="68" width="136" height="44" fill="#FEF3C7" fill-opacity="0.55"/>
        <path d="M72 74 Q91 92 110 74 M60 90 Q91 112 122 90" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">车底阻性加载超宽带偶极子</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">纳秒脉冲穿透数十米火星土</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">绘制地下古湖床与水冰切片</text>
      `);

    case 'shuttle_tps_patch':
      return frame('CROSS-SECTION · SILICA TPS HEAT-SHIELD S-BAND PATCH', `
        <rect x="26" y="24" width="122" height="18" fill="#1E293B"/>
        <rect x="52" y="24" width="70" height="18" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.6"/>
        <rect x="64" y="54" width="46" height="8" fill="#B45309"/>
        <rect x="46" y="62" width="82" height="26" fill="#CBD5E1" stroke="#334155" stroke-width="1.6"/>
        <path d="M87 50 L62 8 M87 50 L87 6 M87 50 L112 8" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="158" y="40" font-size="9" fill="#B45309" font-weight="600">透波二氧化硅防热陶瓷窗</text>
        <text x="158" y="58" font-size="8.5" fill="#0F766E">外抗 1650°C 再入等离子焰</text>
        <text x="158" y="76" font-size="8.5" fill="#475569">四象限背腔贴片无死角测控</text>
      `);

    case 'docking_kurs_array':
      return frame('TOP VIEW · KURS RENDEZVOUS INTERFEROMETER RADAR', `
        <rect x="24" y="34" width="44" height="54" rx="4" fill="#475569"/>
        <rect x="68" y="42" width="8" height="38" fill="#B45309"/>
        <rect x="134" y="42" width="8" height="38" fill="#0F766E"/>
        <rect x="142" y="34" width="22" height="54" rx="4" fill="#334155"/>
        <path d="M78 52 L132 52 M132 70 L78 70" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="172" y="42" font-size="9" fill="#B45309" font-weight="600">相干微波应答 + 干涉测角</text>
        <text x="172" y="60" font-size="8.5" fill="#0F766E">20 km 到 20 m 全自动导引</text>
        <text x="172" y="78" font-size="8.5" fill="#475569">抗太阳直射眩光毫米级对接</text>
      `);

    case 'eva_plss_patch':
      return frame('CROSS-SECTION · EVA PLSS BACKPACK CONFORMAL PATCH', `
        <rect x="28" y="28" width="26" height="80" rx="4" fill="#CBD5E1" stroke="#64748B"/>
        <rect x="54" y="28" width="58" height="80" rx="4" fill="#334155"/>
        <rect x="112" y="36" width="8" height="24" fill="#B45309"/>
        <rect x="112" y="72" width="8" height="24" fill="#B45309"/>
        <rect x="120" y="28" width="12" height="80" rx="2" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.5"/>
        <path d="M134 48 L156 36 M134 84 L156 96" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">齐平防勾挂芳纶透波罩</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">铝壳屏蔽人体 · 零 SAR 风险</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">耐 -150°C 至 +120°C 真空</text>
      `);

    case 'ils_localizer_row':
      return frame('TOP VIEW · ILS LOCALIZER 90 Hz / 150 Hz DUAL-BEAM', `
        <line x1="26" y1="64" x2="152" y2="64" stroke="#64748B" stroke-width="1.4" stroke-dasharray="4 3"/>
        <g stroke="#B45309" stroke-width="2.6">
          <line x1="42" y1="42" x2="42" y2="86"/>
          <line x1="60" y1="46" x2="60" y2="82"/>
          <line x1="78" y1="50" x2="78" y2="78"/>
        </g>
        <path d="M84 64 Q124 22 156 44 Q124 64 84 64 Z" fill="#0F766E" fill-opacity="0.22" stroke="#0F766E" stroke-width="1.6"/>
        <path d="M84 64 Q124 106 156 84 Q124 64 84 64 Z" fill="#B45309" fill-opacity="0.22" stroke="#B45309" stroke-width="1.6"/>
        <text x="166" y="40" font-size="9" fill="#B45309" font-weight="600">左 90 Hz / 右 150 Hz 等强对中</text>
        <text x="166" y="58" font-size="8.5" fill="#0F766E">水平极化 LPDA 压低侧瓣</text>
        <text x="166" y="76" font-size="8.5" fill="#475569">浓雾中 0.05° 引导对准中线</text>
      `);

    case 'dvor_alford_ring':
      return frame('TOP VIEW · DVOR 48-ELEMENT ALFORD LOOP CIRCLE', `
        <circle cx="88" cy="64" r="44" fill="#E2E8F0" stroke="#475569" stroke-width="1.6"/>
        <circle cx="88" cy="64" r="34" fill="none" stroke="#0F766E" stroke-width="2" stroke-dasharray="4 4"/>
        <circle cx="88" cy="64" r="7" fill="#B45309"/>
        <circle cx="122" cy="64" r="4.5" fill="#B45309"/>
        <path d="M122 58 A34 34 0 0 0 112 40" fill="none" stroke="#B45309" stroke-width="2"/>
        <text x="150" y="42" font-size="9" fill="#B45309" font-weight="600">48 元电子旋转阿尔福德环</text>
        <text x="150" y="60" font-size="8.5" fill="#0F766E">每秒 30 圈合成多普勒频偏</text>
        <text x="150" y="78" font-size="8.5" fill="#475569">30 m 反射网隔绝山丘多径</text>
      `);

    case 'atc_asr_ssr':
      return frame('SIDE VIEW · ATC PRIMARY ASR MESH + TOP SSR LVA BAR', `
        <rect x="44" y="20" width="94" height="14" rx="2" fill="#0F766E"/>
        <path d="M52 44 Q112 72 64 102" fill="none" stroke="#B45309" stroke-width="3.2" stroke-dasharray="5 2"/>
        <line x1="88" y1="74" x2="118" y2="66" stroke="#334155" stroke-width="2.2"/>
        <path d="M124 27 L154 27 M124 68 L156 54 M124 76 L156 84" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="164" y="38" font-size="9" fill="#0F766E" font-weight="600">顶条 SSR 询问航班/高度</text>
        <text x="164" y="58" font-size="8.5" fill="#B45309" font-weight="600">下锅 ASR 镂空网抗台风</text>
        <text x="164" y="76" font-size="8.5" fill="#475569">余割平方波束兼顾远近空域</text>
      `);

    case 'road_inductive_loop':
      return frame('CROSS-SECTION · PAVEMENT EMBEDDED INDUCTIVE LOOP', `
        <rect x="34" y="24" width="108" height="26" rx="6" fill="#475569"/>
        <circle cx="56" cy="52" r="8" fill="#1E293B"/>
        <circle cx="120" cy="52" r="8" fill="#1E293B"/>
        <rect x="20" y="64" width="136" height="44" fill="#CBD5E1" stroke="#334155" stroke-width="1.6"/>
        <rect x="44" y="74" width="88" height="14" rx="2" fill="none" stroke="#B45309" stroke-width="3"/>
        <path d="M62 72 Q88 46 114 72" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">金属车底涡流致电感骤降</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">20–150 kHz 近场交变磁场</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">暴雨大雾黑夜全天候触发</text>
      `);

    case 'retail_eas_gate':
      return frame('FRONT VIEW · FIGURE-8 ANTI-NOISE EAS SECURITY LOOP', `
        <rect x="40" y="16" width="92" height="104" rx="6" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/>
        <rect x="56" y="24" width="60" height="36" rx="4" fill="none" stroke="#B45309" stroke-width="2.6"/>
        <rect x="56" y="72" width="60" height="36" rx="4" fill="none" stroke="#0F766E" stroke-width="2.6"/>
        <path d="M74 60 L98 72 M98 60 L74 72" stroke="#334155" stroke-width="1.8"/>
        <text x="148" y="42" font-size="9" fill="#B45309" font-weight="600">上下反绕“8 字”平衡双环</text>
        <text x="148" y="60" font-size="8.5" fill="#0F766E">远场杂波一正一负自动抵消</text>
        <text x="148" y="78" font-size="8.5" fill="#475569">8.2 MHz / 58 kHz 近场抓标签</text>
      `);

    case 'uhf_checkout_pad':
      return frame('CROSS-SECTION · SHIELDED UHF RAPID CHECKOUT WELL', `
        <path d="M32 34 V104 H146 V34" fill="#F1F5F9" stroke="#334155" stroke-width="3.5"/>
        <rect x="44" y="92" width="90" height="8" fill="#B45309"/>
        <path d="M58 88 Q89 48 120 88 M72 88 Q89 62 106 88" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="160" y="42" font-size="9" fill="#B45309" font-weight="600">法拉第金属屏蔽防外泄串读</text>
        <text x="160" y="60" font-size="8.5" fill="#0F766E">3D 多极化 0.5 秒全扫叠衣</text>
        <text x="160" y="78" font-size="8.5" fill="#475569">槽外 20 cm 场强骤降 30 dB</text>
      `);

    case 'bike_horseshoe_lock':
      return frame('CROSS-SECTION · SMART BIKE LOCK DUAL-BAND ANTENNAS', `
        <rect x="34" y="28" width="114" height="72" rx="14" fill="#E2E8F0" stroke="#334155" stroke-width="2"/>
        <rect x="52" y="34" width="38" height="14" rx="2" fill="#B45309"/>
        <rect x="102" y="48" width="32" height="36" rx="2" fill="#0F766E"/>
        <path d="M71 32 L54 10 M71 32 L71 8 M71 32 L88 10" stroke="#B45309" stroke-width="1.7" stroke-dasharray="4 2"/>
        <text x="160" y="42" font-size="9" fill="#B45309" font-weight="600">朝天 L1+L5 双频北斗贴片</text>
        <text x="160" y="60" font-size="8.5" fill="#0F766E">侧壁 4G Cat.1 / NB-IoT FPC</text>
        <text x="160" y="78" font-size="8.5" fill="#475569">30 cm 级定点入框停放判定</text>
      `);

    case 'weather_radome_dish':
      return frame('CROSS-SECTION · GEODESIC RADOME + 8.5 m DUAL-POL DISH', `
        <circle cx="88" cy="64" r="48" fill="#F8FAFC" stroke="#64748B" stroke-width="2" stroke-dasharray="6 3"/>
        <path d="M62 34 Q112 64 62 94" fill="none" stroke="#B45309" stroke-width="3.2"/>
        <line x1="88" y1="64" x2="112" y2="64" stroke="#334155" stroke-width="2.4"/>
        <path d="M114 54 L152 44 M114 64 L156 64 M114 74 L152 84" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 3"/>
        <text x="162" y="40" font-size="9" fill="#B45309" font-weight="600">H+V 双极化分辨雨滴与冰雹</text>
        <text x="162" y="58" font-size="8.5" fill="#0F766E">随机三角玻璃钢罩插损 &lt;0.3 dB</text>
        <text x="162" y="76" font-size="8.5" fill="#475569">0.95° 铅笔波束扫 450 km 暴雨</text>
      `);

    case 'wind_profiler_grid':
      return frame('ELEVATION · FENCED UHF 5-BEAM WIND PROFILER ARRAY', `
        <path d="M22 66 L36 104 H140 L154 66" fill="none" stroke="#475569" stroke-width="2.6"/>
        <g stroke="#B45309" stroke-width="2.8">
          <line x1="48" y1="94" x2="64" y2="94"/>
          <line x1="72" y1="94" x2="88" y2="94"/>
          <line x1="96" y1="94" x2="112" y2="94"/>
          <line x1="120" y1="94" x2="136" y2="94"/>
        </g>
        <path d="M88 90 L88 18 M88 90 L52 24 M88 90 L124 24" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">金属斜围栏压制地面杂波</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">垂直 + 四向 15° 五波束电扫</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">晴空万里直测万米高空风速</text>
      `);

    case 'mmwave_body_scanner':
      return frame('TOP VIEW · 24–30 GHz HOLOGRAPHIC SCANNER ARC', `
        <circle cx="88" cy="64" r="42" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="5 3"/>
        <circle cx="88" cy="64" r="14" fill="#CBD5E1" stroke="#334155" stroke-width="1.8"/>
        <path d="M48 44 A42 42 0 0 0 48 84" fill="none" stroke="#B45309" stroke-width="5"/>
        <path d="M52 54 L76 60 M50 64 L74 64 M52 74 L76 68" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="3 2"/>
        <text x="146" y="42" font-size="9" fill="#B45309" font-weight="600">百元电子开关线阵 1.5 秒扫身</text>
        <text x="146" y="60" font-size="8.5" fill="#0F766E">穿衣物、皮肤全反射 · 零 X 光</text>
        <text x="146" y="78" font-size="8.5" fill="#475569">2 mm 精度揪出非金属藏匿物</text>
      `);

    case 'mri_birdcage_coil':
      return frame('CROSS-SECTION · MRI 64/128 MHz BIRDCAGE RF COIL', `
        <circle cx="88" cy="64" r="42" fill="#F1F5F9" stroke="#334155" stroke-width="2"/>
        <circle cx="88" cy="64" r="32" fill="none" stroke="#B45309" stroke-width="2.4"/>
        <g fill="#B45309">
          ${[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const r = (deg * Math.PI) / 180;
            return `<circle cx="${(88 + 32 * Math.cos(r)).toFixed(1)}" cy="${(64 + 32 * Math.sin(r)).toFixed(1)}" r="3.4"/>`;
          }).join('')}
        </g>
        <path d="M68 64 H108 M98 56 L108 64 L98 72" fill="none" stroke="#0F766E" stroke-width="2"/>
        <text x="146" y="40" font-size="9" fill="#B45309" font-weight="600">正交双馈圆极化旋转磁场 B1+</text>
        <text x="146" y="58" font-size="8.5" fill="#0F766E">精准激发 1.5T/3T 氢质子共振</text>
        <text x="146" y="76" font-size="8.5" fill="#475569">腔内射频场均匀度 &gt; 95%</text>
      `);

    case 'capsule_helix_pill':
      return frame('CUTAWAY · 402 MHz INGESTIBLE CAPSULE HELIX ANTENNA', `
        <rect x="26" y="42" width="120" height="44" rx="22" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
        <circle cx="50" cy="64" r="10" fill="#1E293B"/>
        <path d="M88 48 V80 M98 48 V80 M108 48 V80 M118 48 V80 M128 48 V80" stroke="#B45309" stroke-width="2.6"/>
        <path d="M108 40 Q108 16 144 18 M108 88 Q108 112 144 110" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="4 2"/>
        <text x="158" y="42" font-size="9" fill="#B45309" font-weight="600">借人体高介电 εr≈50 缩波长</text>
        <text x="158" y="60" font-size="8.5" fill="#0F766E">402 MHz MICS 医疗专用频段</text>
        <text x="158" y="78" font-size="8.5" fill="#475569">2.6 cm 药丸连拍 5 万张肠镜图</text>
      `);

    case 'rtk_mower_dome':
      return frame('SYSTEM · RTK MOWER DOME + SUB-GHz LoRa BASE LINK', `
        <path d="M36 96 V58 Q36 42 66 42 Q96 42 96 58 V96 Z" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
        <rect x="46" y="74" width="40" height="12" fill="#B45309"/>
        <line x1="26" y1="96" x2="106" y2="96" stroke="#475569" stroke-width="4"/>
        <line x1="136" y1="22" x2="136" y2="106" stroke="#0F766E" stroke-width="2.8"/>
        <circle cx="136" cy="22" r="4" fill="#B45309"/>
        <path d="M132 34 Q102 36 86 48" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="154" y="42" font-size="9" fill="#B45309" font-weight="600">L1+L2+L5 扼流圆极化顶罩</text>
        <text x="154" y="60" font-size="8.5" fill="#0F766E">LoRa 绕墙传 2 cm 差分修正</text>
        <text x="154" y="78" font-size="8.5" fill="#475569">告别传统花园地下埋设边界线</text>
      `);

    case 'uwb_garden_beacon':
      return frame('TOP VIEW · WIRE-FREE UWB LAWN FENCE TRIANGULATION', `
        <rect x="26" y="24" width="108" height="82" rx="6" fill="#CCFBF1" fill-opacity="0.35" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="5 3"/>
        <g fill="#B45309">
          <rect x="20" y="18" width="12" height="12" rx="2"/>
          <rect x="128" y="18" width="12" height="12" rx="2"/>
          <rect x="20" y="100" width="12" height="12" rx="2"/>
          <rect x="128" y="100" width="12" height="12" rx="2"/>
        </g>
        <circle cx="80" cy="65" r="9" fill="#334155"/>
        <path d="M32 30 L74 60 M128 30 L86 60 M32 100 L74 70 M128 100 L86 70" stroke="#0F766E" stroke-width="1.5" stroke-dasharray="3 2"/>
        <text x="152" y="42" font-size="9" fill="#B45309" font-weight="600">四角 UWB 脉冲定位小桩</text>
        <text x="152" y="60" font-size="8.5" fill="#0F766E">6.5/8 GHz 纳秒级飞行测距</text>
        <text x="152" y="78" font-size="8.5" fill="#475569">浓密树荫下 10 cm 精定花坛边</text>
      `);

    case 'airtag_coin_ring':
      return frame('CUTAWAY · COIN TRACKER BLE RING + UWB + CR2032 GND', `
        <circle cx="86" cy="64" r="44" fill="#F8FAFC" stroke="#64748B" stroke-width="2"/>
        <circle cx="86" cy="64" r="24" fill="#CBD5E1" stroke="#334155" stroke-width="1.8"/>
        <path d="M86 24 A40 40 0 0 1 124 76" fill="none" stroke="#B45309" stroke-width="4.5"/>
        <path d="M118 88 A40 40 0 0 1 58 92" fill="none" stroke="#0F766E" stroke-width="4.5"/>
        <text x="86" y="67" text-anchor="middle" font-size="8" fill="#1E293B" font-weight="700">CR2032</text>
        <text x="146" y="40" font-size="9" fill="#B45309" font-weight="600">外圈 2.4G 蓝牙弧借电池作地</text>
        <text x="146" y="58" font-size="8.5" fill="#0F766E">内弧 6.5–8G UWB 箭头精寻</text>
        <text x="146" y="76" font-size="8.5" fill="#475569">顶盖 13.56M NFC 失物招领</text>
      `);

    case 'esl_meander_pcb':
      return frame('TOP VIEW · E-INK SHELF LABEL CORNER PCB MEANDER', `
        <rect x="26" y="24" width="116" height="82" rx="6" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
        <rect x="34" y="34" width="66" height="62" fill="#E2E8F0" stroke="#94A3B8"/>
        <path d="M108 82 V34 H116 V64 H124 V34 H132 V64" fill="none" stroke="#B45309" stroke-width="2.6" stroke-linejoin="miter"/>
        <path d="M138 48 L156 36 M138 56 L158 56 M138 64 L156 76" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="3 2"/>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">板角零成本蚀刻蛇形铜箔</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">避开后方金属货架导轨失谐</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">纽扣电池 5–10 年批量无线改价</text>
      `);

    case 'manhole_nbiot_water':
      return frame('CROSS-SECTION · CAST-IRON MANHOLE NB-IoT WATER METER', `
        <rect x="22" y="44" width="128" height="10" rx="2" fill="#1E293B"/>
        <rect x="32" y="54" width="108" height="58" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
        <circle cx="86" cy="92" r="14" fill="#64748B"/>
        <line x1="68" y1="88" x2="68" y2="56" stroke="#B45309" stroke-width="3.6"/>
        <path d="M26 42 Q46 14 78 16 M146 42 Q126 14 96 16" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="162" y="40" font-size="9" fill="#B45309" font-weight="600">800/900 MHz 防水抗失谐螺旋</text>
        <text x="162" y="58" font-size="8.5" fill="#0F766E">借铸铁井盖缝隙衍射钻出地面</text>
        <text x="162" y="76" font-size="8.5" fill="#475569">NB-IoT +20 dB 超强地下穿透</text>
      `);

    case 'gas_spring_monopole':
      return frame('CROSS-SECTION · SMART GAS METER COIL-SPRING MONOPOLE', `
        <rect x="38" y="20" width="96" height="92" rx="8" fill="#E2E8F0" stroke="#334155" stroke-width="1.8"/>
        <rect x="46" y="88" width="80" height="14" fill="#065F46" fill-opacity="0.24" stroke="#065F46"/>
        <path d="M86 88 L76 80 L96 72 L76 64 L96 56 L76 48 L96 40 L76 32 L86 26" fill="none" stroke="#B45309" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M138 56 Q152 46 158 56" fill="none" stroke="#0F766E" stroke-width="1.8"/>
        <text x="150" y="42" font-size="9" fill="#B45309" font-weight="600">绕铜弹簧分布电感缩至 3 cm</text>
        <text x="150" y="60" font-size="8.5" fill="#0F766E">直焊主板 · 成本低至几毛钱</text>
        <text x="150" y="78" font-size="8.5" fill="#475569">本质安全防爆 · 电池撑 8 年</text>
      `);

    case 'starlink_consumer_dish':
      return frame('CROSS-SECTION · 1200-ELEMENT KU-BAND LEO FLAT DISH', `
        <polygon points="28,74 138,44 146,60 36,90" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
        <g fill="#B45309">
          ${[44, 64, 84, 104, 124].map((x, i) => `<rect x="${x}" y="${69 - i * 5.2}" width="11" height="4" transform="rotate(-15 ${x} ${69 - i * 5.2})"/>`).join('')}
        </g>
        <path d="M86 54 L62 12 M86 54 L94 10 M86 54 L126 18" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="156" y="40" font-size="9" fill="#B45309" font-weight="600">多层低成本 PCB 硅基相控阵</text>
        <text x="156" y="58" font-size="8.5" fill="#0F766E">±55° 纯电子毫秒级无缝追星</text>
        <text x="156" y="76" font-size="8.5" fill="#475569">无转动件 · 自发热自动融雪</text>
      `);

    case 'overland_dualband_whip':
      return frame('ELEVATION · 144/430 MHz COLLINEAR DUAL-BAND WHIP', `
        <rect x="28" y="96" width="112" height="14" fill="#475569"/>
        <line x1="84" y1="96" x2="84" y2="16" stroke="#1E293B" stroke-width="3.2"/>
        <rect x="78" y="48" width="12" height="16" rx="4" fill="#B45309"/>
        <path d="M76 56 Q34 50 22 60 M92 56 Q134 50 146 60" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="154" y="42" font-size="9" fill="#B45309" font-weight="600">中段倒相线圈双振子同相叠加</text>
        <text x="154" y="60" font-size="8.5" fill="#0F766E">波瓣压向地平线 · 通联 40 km</text>
        <text x="154" y="78" font-size="8.5" fill="#475569">车身钢壳做天然巨型参考地</text>
      `);

    case 'tractor_dual_rtk':
      return frame('FRONT VIEW · TWIN-DOME 1.2 m BASELINE RTK HEADING', `
        <line x1="34" y1="68" x2="146" y2="68" stroke="#334155" stroke-width="4"/>
        <path d="M36 68 V46 Q36 34 52 34 Q68 34 68 46 V68 Z" fill="#FFFFFF" stroke="#B45309" stroke-width="2"/>
        <path d="M112 68 V46 Q112 34 128 34 Q144 34 144 46 V68 Z" fill="#FFFFFF" stroke="#B45309" stroke-width="2"/>
        <line x1="52" y1="84" x2="128" y2="84" stroke="#0F766E" stroke-width="2" stroke-dasharray="4 2"/>
        <text x="90" y="98" text-anchor="middle" font-size="8.5" fill="#0F766E" font-weight="600">基线 B ≈ 1.2 m</text>
        <text x="160" y="40" font-size="9" fill="#B45309" font-weight="600">双蘑菇载波相位干涉测航向</text>
        <text x="160" y="58" font-size="8.5" fill="#0F766E">原地静止即测 0.1° 精确车头</text>
        <text x="160" y="76" font-size="8.5" fill="#475569">±2.5 cm 笔直跨年复耕麦垄</text>
      `);

    case 'port_agv_pucks':
      return frame('CROSS-SECTION · PORT PIER MAGNETIC / UWB DOCKING PUCKS', `
        <rect x="28" y="24" width="118" height="24" rx="4" fill="#334155"/>
        <text x="87" y="40" text-anchor="middle" font-size="8.5" fill="#F8FAFC" font-weight="600">AGV 车底定位传感阵</text>
        <rect x="20" y="78" width="134" height="32" fill="#CBD5E1" stroke="#475569" stroke-width="1.6"/>
        <ellipse cx="58" cy="84" rx="16" ry="5" fill="#B45309"/>
        <ellipse cx="116" cy="84" rx="16" ry="5" fill="#B45309"/>
        <path d="M58 50 V78 M116 50 V78" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">混凝土预埋磁钉 / UWB 圆盘</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">岸桥下无卫星仍 ±1.5 cm 精停</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">百吨重卡日碾万次十年免维护</text>
      `);

    case 'rocket_munson_wrap':
      return frame('CROSS-SECTION · 360° MUNSON WRAPAROUND TELEMETRY RING', `
        <circle cx="88" cy="64" r="34" fill="#E2E8F0" stroke="#334155" stroke-width="2"/>
        <circle cx="88" cy="64" r="39" fill="none" stroke="#B45309" stroke-width="5" stroke-dasharray="16 5"/>
        <circle cx="88" cy="64" r="50" fill="none" stroke="#0F766E" stroke-width="1.7" stroke-dasharray="5 3"/>
        <text x="88" y="67" text-anchor="middle" font-size="8.5" fill="#1E293B" font-weight="700">箭体截面</text>
        <text x="150" y="40" font-size="9" fill="#B45309" font-weight="600">360° 整圈环绕薄层微带阵</text>
        <text x="150" y="58" font-size="8.5" fill="#0F766E">滚动面纹波 &lt; ±2 dB 零盲区</text>
        <text x="150" y="76" font-size="8.5" fill="#475569">零气动突起 · 抗 20 马赫热流</text>
      `);

    case 'rocket_fairing_window':
      return frame('CROSS-SECTION · CARBON FAIRING RF-TRANSPARENT WINDOW', `
        <path d="M52 20 Q124 20 132 64 Q124 108 52 108" fill="none" stroke="#334155" stroke-width="6"/>
        <path d="M128 46 Q134 64 128 82" fill="none" stroke="#B45309" stroke-width="6"/>
        <rect x="64" y="48" width="32" height="32" rx="4" fill="#64748B"/>
        <path d="M98 64 H158" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 3"/>
        <text x="164" y="42" font-size="9" fill="#B45309" font-weight="600">石英蜂窝夹芯透波窗 (&lt;0.5 dB)</text>
        <text x="164" y="60" font-size="8.5" fill="#0F766E">穿透碳纤屏蔽罩为卫星终检</text>
        <text x="164" y="78" font-size="8.5" fill="#475569">合罩后倒计时直测 GNSS/测控</text>
      `);

    case 'carrier_spn46_acls':
      return frame('ELEVATION · SPN-46 TWIN-DISH AUTOMATIC CARRIER LANDING', `
        <rect x="24" y="88" width="94" height="22" fill="#475569"/>
        <path d="M48 64 Q64 76 48 88" fill="none" stroke="#B45309" stroke-width="3.2"/>
        <path d="M72 64 Q88 76 72 88" fill="none" stroke="#B45309" stroke-width="3.2"/>
        <path d="M84 74 L148 30 M84 78 L152 44" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 3"/>
        <polygon points="146,24 166,28 152,38" fill="#1E293B"/>
        <text x="162" y="48" font-size="9" fill="#B45309" font-weight="600">Ka/X 双锅 0.5° 针束精跟</text>
        <text x="162" y="66" font-size="8.5" fill="#0F766E">实时补偿风浪甲板纵横摇摆</text>
        <text x="162" y="84" font-size="8.5" fill="#475569">暗夜暴雨引导战机自动挂索</text>
      `);

    case 'carrier_tilting_hf':
      return frame('ELEVATION · DECK-EDGE MOTORIZED 90° FOLD-DOWN HF WHIP', `
        <rect x="20" y="72" width="66" height="34" fill="#475569"/>
        <circle cx="88" cy="76" r="6" fill="#1E293B"/>
        <line x1="88" y1="70" x2="88" y2="20" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3"/>
        <line x1="94" y1="76" x2="152" y2="76" stroke="#B45309" stroke-width="3.5"/>
        <path d="M94 34 A42 42 0 0 1 130 68" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-dasharray="4 2"/>
        <text x="162" y="42" font-size="9" fill="#B45309" font-weight="600">起降战机时电动放平 90°</text>
        <text x="162" y="60" font-size="8.5" fill="#0F766E">绝不刮碰舰载机大翼尖</text>
        <text x="162" y="78" font-size="8.5" fill="#475569">2–30 MHz 借海水表面波传洋</text>
      `);

    case 'hf_whip':
    default:
      return frame('CROSS-SECTION · SHIPBOARD HF WHIP OVER SEAWATER', `
        <rect x="20" y="96" width="280" height="24" fill="#CCFBF1"/>
        <line x1="20" y1="96" x2="300" y2="96" stroke="#0F766E" stroke-width="2"/>
        <line x1="112" y1="92" x2="72" y2="20" stroke="#B45309" stroke-width="3.2"/>
        <rect x="104" y="84" width="18" height="12" fill="#334155"/>
        <path d="M124 88 Q208 82 288 88" fill="none" stroke="#0F766E" stroke-width="1.8"/>
        <path d="M116 74 Q198 30 278 24" fill="none" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="5 3"/>
        <text x="150" y="42" font-size="9" fill="#0F766E">电离层天波反射</text>
        <text x="150" y="79" font-size="9" fill="#0F766E" font-weight="600">高导电海水表面波</text>
      `);
  }
}
