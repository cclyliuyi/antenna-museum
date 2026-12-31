// Interactive Platform X-Ray Wing ("搭载平台透视馆")
// Integrates cleanly with the existing 223-exhibit Antenna Museum without altering principle gallery state.
// Features:
// - 48-platform gallery & 240-hotspot X-Ray modal with exterior / split-curtain X-Ray scanner / cutaway modes
// - High-res 3D hardware cutaway magnifier lightbox (1x / 2x / 3x interactive pan loupe)
// - Cross-platform RF Spectrum & Polarization Explorer across all 240 hotspots
// - Side-by-side 2-platform engineering comparison workbench with 6-band RF coverage matrix
// - "Antenna Detective" interactive 5-round spatial quiz with localStorage personal best persistence

import {
  PLATFORM_DOMAINS,
  PLATFORM_CATALOG_35,
  LIVE_PLATFORMS,
  filterPlatforms,
  getDomainCounts,
  getPlatformProgress,
  findHotspot,
} from './platform-xray-data.js';
import {
  renderPlatformWireframeSvg,
  renderAntennaCloseupSvg,
} from './platform-xray-schematics.js';
import {
  getAntennaCloseupRender,
  getCloseupRenderProgress,
} from './platform-closeup-renders.js';
import {
  SPECTRUM_BANDS,
  POLARIZATION_FILTERS,
  CURATED_COMPARE_PAIRS,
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
} from './platform-xray-tools.js';
import {
  CURATED_TOURS,
  resolveTourStops,
  formatPhysicalLength,
  formatFreqLabel,
  computeWavelengthScale,
  computeWavelengthMarkerLayout,
  PROPAGATION_OBSTACLES,
  CURATED_LINK_SCENARIOS,
  extractTypicalGainDbi,
  computeLinkBudget,
  inferHotspotBeamSpec,
  renderPlatformBeamOverlaySvg,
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
} from './platform-xray-labs.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatShortFreqChip(freqBand) {
  const clean = String(freqBand || '')
    .replace(/（.*?）/g, '')
    .replace(/\(.*?\)/g, '')
    .split('+')[0]
    .trim();
  if (!clean) return '';
  return clean.length > 18 ? `${clean.slice(0, 17)}…` : clean;
}

function injectStyles() {
  if (document.getElementById('pxw-styles')) return;
  const style = document.createElement('style');
  style.id = 'pxw-styles';
  style.textContent = `
    .pxw-wing-switcher {
      margin-top: 1.125rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }
    .pxw-seg-group {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.25rem;
      background: #F1F5F9;
      border: 1px solid #E2E8F0;
      border-radius: 6px;
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: thin;
    }
    .pxw-seg-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.45rem 0.9rem;
      font-size: 0.8125rem;
      font-weight: 500;
      line-height: 1.2;
      color: #475569 !important;
      background: transparent;
      border: 0;
      border-radius: 4px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
    }
    .pxw-seg-btn:hover { color: #0F172A !important; }
    .pxw-seg-btn[aria-pressed="true"] {
      background: #FFFFFF !important;
      color: #0F172A !important;
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    }
    .pxw-seg-btn:focus-visible,
    .pxw-btn:focus-visible,
    .pxw-domain-btn:focus-visible,
    .pxw-card:focus-visible,
    .pxw-hotspot-pin:focus-visible,
    .pxw-strip-btn:focus-visible,
    .pxw-link-btn:focus-visible,
    .pxw-scan-handle:focus-visible,
    .pxw-select:focus-visible,
    .pxw-spectrum-card:focus-visible,
    .pxw-closeup-zoom-btn:focus-visible {
      outline: 2px solid #0F766E;
      outline-offset: 2px;
    }
    .pxw-seg-count {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-variant-numeric: tabular-nums;
      font-size: 0.72rem;
      color: #0F766E;
    }
    .pxw-hint-meta {
      font-size: 0.78rem;
      color: #64748B;
      font-variant-numeric: tabular-nums;
    }

    /* Platform Gallery Section */
    .pxw-section {
      padding-top: 1.25rem;
    }
    .pxw-subnav-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding-bottom: 1rem;
      margin-bottom: 1rem;
      border-bottom: 1px solid #CBD5E1;
    }
    .pxw-toolbar {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-toolbar-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }
    .pxw-search-wrap {
      position: relative;
      width: 100%;
      max-width: 20rem;
    }
    .pxw-search-icon {
      position: absolute;
      left: 0.7rem;
      top: 50%;
      transform: translateY(-50%);
      width: 15px;
      height: 15px;
      color: #94A3B8;
      pointer-events: none;
    }
    .pxw-search-input {
      width: 100%;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      padding: 0.45rem 0.75rem 0.45rem 2.15rem;
      font-size: 0.84rem;
      color: #0F172A;
    }
    .pxw-search-input:focus {
      outline: none;
      border-color: #0F766E;
    }
    .pxw-select {
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      padding: 0.44rem 0.7rem;
      font-size: 0.81rem;
      color: #0F172A;
      min-height: 36px;
    }
    .pxw-toolbar-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.6rem;
    }
    .pxw-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      padding: 0.45rem 0.85rem;
      font-size: 0.78rem;
      font-weight: 500;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      color: #1E293B !important;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease, opacity 140ms ease;
    }
    .pxw-btn:disabled {
      opacity: 0.42;
      cursor: not-allowed;
      pointer-events: none;
    }
    .pxw-btn:hover { background: #F8FAFC; border-color: #94A3B8; color: #0F172A !important; }
    .pxw-btn-primary {
      background: #134E4A !important;
      border-color: #134E4A !important;
      color: #FFFFFF !important;
    }
    .pxw-btn-primary:hover {
      background: #0F766E !important;
      border-color: #0F766E !important;
      color: #FFFFFF !important;
    }

    .pxw-domains {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.22rem;
      padding-top: 0.5rem;
      border-top: 1px solid #F1F5F9;
    }
    .pxw-domain-btn {
      padding: 0.32rem 0.55rem;
      font-size: 0.75rem;
      color: #475569 !important;
      background: transparent;
      border: 0;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .pxw-domain-btn:hover { background: #F1F5F9; color: #0F172A !important; }
    .pxw-domain-btn[data-empty="true"] { color: #94A3B8 !important; }
    .pxw-domain-btn[aria-pressed="true"] {
      background: #0F172A !important;
      color: #FFFFFF !important;
      font-weight: 600;
    }
    .pxw-domain-btn[aria-pressed="true"] .pxw-domain-code {
      color: #99F6E4 !important;
      opacity: 1;
    }
    .pxw-domain-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.67rem;
      opacity: 0.72;
      margin-right: 0.22rem;
      font-variant-numeric: tabular-nums;
    }

    /* Platform Card Grid */
    .pxw-grid {
      margin-top: 1.5rem;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.5rem;
    }
    @media (max-width: 1120px) {
      .pxw-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 680px) {
      .pxw-grid { grid-template-columns: 1fr; }
    }

    .pxw-card {
      display: flex;
      flex-direction: column;
      text-align: left;
      padding: 0;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      cursor: pointer;
      overflow: hidden;
      transition: border-color 180ms ease, transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .pxw-card:hover {
      border-color: #0F766E;
      transform: translateY(-2px);
    }
    .pxw-card-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      background: #F3F5F7;
      overflow: hidden;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-card-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1), filter 200ms ease;
    }
    .pxw-card:hover .pxw-card-img,
    .pxw-card:focus-visible .pxw-card-img {
      transform: scale(1.025);
      filter: brightness(0.62) contrast(1.08) saturate(0.68);
    }
    .pxw-card-xray {
      position: absolute;
      inset: 0;
      opacity: 0;
      background: linear-gradient(180deg, rgba(15, 23, 42, 0.38) 0%, rgba(15, 23, 42, 0.56) 100%);
      transition: opacity 190ms ease;
      pointer-events: none;
    }
    .pxw-card:hover .pxw-card-xray,
    .pxw-card:focus-visible .pxw-card-xray {
      opacity: 1;
    }
    .pxw-wireframe-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .pxw-card-xray-pin {
      position: absolute;
      transform: translate(-50%, -50%);
      width: 22px;
      height: 22px;
      border-radius: 9999px;
      background: rgba(15, 118, 110, 0.94);
      border: 1.5px solid #FEF3C7;
      color: #FFFFFF;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10.5px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.35);
    }
    .pxw-card-xray-caption {
      position: absolute;
      top: 0.65rem;
      right: 0.75rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.7rem;
      letter-spacing: 0.04em;
      color: #F8FAFC;
      background: rgba(15, 23, 42, 0.72);
      padding: 0.2rem 0.5rem;
    }

    .pxw-card-body {
      padding: 1rem 1.15rem 1.1rem;
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 0.45rem;
    }
    .pxw-card-meta {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      color: #0F766E;
      letter-spacing: 0.03em;
      font-variant-numeric: tabular-nums;
    }
    .pxw-card-title {
      font-size: 1.05rem;
      font-weight: 600;
      color: #0F172A;
      line-height: 1.35;
      margin: 0;
    }
    .pxw-card-en {
      font-size: 0.76rem;
      color: #64748B;
      margin: 0;
    }
    .pxw-card-summary {
      font-size: 0.82rem;
      line-height: 1.6;
      color: #475569;
      margin: 0.15rem 0 0;
    }
    .pxw-card-zones {
      margin-top: auto;
      padding-top: 0.65rem;
      border-top: 1px solid #F1F5F9;
      font-size: 0.74rem;
      color: #64748B;
      line-height: 1.5;
    }

    /* Spectrum Horizontal Explorer (Feature 3A) */
    .pxw-spectrum-grid {
      margin-top: 1.25rem;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.15rem;
    }
    @media (max-width: 1120px) {
      .pxw-spectrum-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 680px) {
      .pxw-spectrum-grid { grid-template-columns: 1fr; }
    }
    .pxw-spectrum-card {
      display: flex;
      flex-direction: column;
      text-align: left;
      padding: 0;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      cursor: pointer;
      overflow: hidden;
      transition: border-color 160ms ease, transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .pxw-spectrum-card:hover {
      border-color: #0F766E;
      transform: translateY(-2px);
    }
    .pxw-spectrum-thumb {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      background: #EEF1F5;
      border-bottom: 1px solid #E2E8F0;
      overflow: hidden;
    }
    .pxw-spectrum-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .pxw-spectrum-body {
      padding: 0.85rem 1rem 0.95rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      flex: 1;
    }
    .pxw-spectrum-kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.71rem;
      color: #0F766E;
      font-variant-numeric: tabular-nums;
    }
    .pxw-spectrum-title {
      font-size: 0.92rem;
      font-weight: 600;
      color: #0F172A;
      line-height: 1.35;
      margin: 0;
    }
    .pxw-spectrum-meta {
      font-size: 0.75rem;
      color: #475569;
      line-height: 1.45;
      margin: 0;
    }
    .pxw-spectrum-foot {
      margin-top: auto;
      padding-top: 0.5rem;
      border-top: 1px solid #F1F5F9;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      font-size: 0.73rem;
      color: #64748B;
    }
    .pxw-spectrum-cta {
      color: #0F766E;
      font-weight: 600;
      white-space: nowrap;
    }

    /* Platform Side-by-Side Comparison Workbench (Feature 3B) */
    .pxw-compare-controls {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-compare-pickers {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem;
    }
    .pxw-compare-picker-group {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      flex: 1 1 240px;
      min-width: 0;
    }
    .pxw-compare-picker-label {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.74rem;
      font-weight: 700;
      color: #0F766E;
      white-space: nowrap;
    }
    .pxw-compare-picker-label.is-b { color: #B45309; }
    .pxw-compare-picker-group .pxw-select { flex: 1; min-width: 0; }
    .pxw-preset-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.35rem;
    }
    .pxw-preset-label {
      font-size: 0.74rem;
      color: #64748B;
      margin-right: 0.25rem;
      white-space: nowrap;
    }
    .pxw-matrix-box {
      margin-top: 1.15rem;
      border: 1px solid #E2E8F0;
      background: #FFFFFF;
    }
    .pxw-matrix-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background: #F8FAFC;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-matrix-title {
      font-size: 0.86rem;
      font-weight: 600;
      color: #0F172A;
      margin: 0;
    }
    .pxw-matrix-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.78rem;
      font-variant-numeric: tabular-nums;
    }
    .pxw-matrix-table th,
    .pxw-matrix-table td {
      padding: 0.55rem 0.9rem;
      border-bottom: 1px solid #F1F5F9;
      text-align: left;
    }
    .pxw-matrix-table th {
      font-size: 0.72rem;
      font-weight: 600;
      color: #64748B;
      background: #FCFCFD;
    }
    .pxw-matrix-bar-track {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
    }
    .pxw-matrix-bar {
      display: inline-block;
      height: 7px;
      background: #0F766E;
      min-width: 6px;
    }
    .pxw-matrix-bar.is-b { background: #B45309; }
    .pxw-compare-cols {
      margin-top: 1.25rem;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.25rem;
      align-items: stretch;
    }
    @media (max-width: 960px) {
      .pxw-compare-cols { grid-template-columns: 1fr; }
    }
    .pxw-compare-col {
      border: 1px solid #E2E8F0;
      background: #FFFFFF;
      display: flex;
      flex-direction: column;
    }
    .pxw-compare-col-head {
      padding: 0.85rem 1rem;
      border-bottom: 1px solid #E2E8F0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      background: #F8FAFC;
    }
    .pxw-compare-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      background: #0F172A;
      overflow: hidden;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-compare-stage img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .pxw-compare-stage[data-mode="xray"] img {
      filter: brightness(0.66) contrast(1.08) saturate(0.72);
    }
    .pxw-compare-constraints {
      padding: 0.75rem 1rem;
      font-size: 0.77rem;
      line-height: 1.55;
      color: #475569;
      border-bottom: 1px solid #E2E8F0;
      background: #FBFBFD;
    }
    .pxw-compare-hotspots {
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .pxw-compare-hs-row {
      display: grid;
      grid-template-columns: 76px minmax(0, 1fr);
      gap: 0.75rem;
      align-items: start;
      padding: 0.7rem 1rem;
      border: 0;
      border-bottom: 1px solid #F1F5F9;
      background: #FFFFFF;
      text-align: left;
      cursor: pointer;
      width: 100%;
      transition: background-color 140ms ease;
    }
    .pxw-compare-hs-row:hover { background: #F8FAFC; }
    .pxw-compare-hs-thumb {
      width: 76px;
      height: 57px;
      object-fit: cover;
      border: 1px solid #E2E8F0;
      background: #EEF1F5;
      display: block;
    }
    .pxw-compare-hs-title {
      font-size: 0.81rem;
      font-weight: 600;
      color: #0F172A;
      line-height: 1.35;
    }
    .pxw-compare-hs-sub {
      font-size: 0.72rem;
      color: #64748B;
      line-height: 1.45;
      margin-top: 0.15rem;
    }

    /* Antenna Detective Challenge Mode (Feature 4) */
    .pxw-detective-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
    }
    .pxw-detective-stats {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.81rem;
      color: #334155;
      font-variant-numeric: tabular-nums;
    }
    .pxw-detective-stats strong {
      color: #0F172A;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .pxw-detective-grid {
      margin-top: 1.15rem;
      display: grid;
      grid-template-columns: minmax(0, 1.38fr) minmax(320px, 0.92fr);
      gap: 1.25rem;
      align-items: start;
    }
    @media (max-width: 960px) {
      .pxw-detective-grid { grid-template-columns: 1fr; }
    }
    .pxw-detective-stage-wrap {
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      padding: 0.9rem;
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
    }
    .pxw-detective-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      background: #0F172A;
      overflow: hidden;
      border: 1px solid #CBD5E1;
      user-select: none;
    }
    .pxw-detective-stage[data-clickable="true"] {
      cursor: crosshair;
    }
    .pxw-detective-stage img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      pointer-events: none;
    }
    .pxw-detective-stage[data-revealed="true"] img {
      filter: brightness(0.66) contrast(1.08) saturate(0.74);
    }
    .pxw-detective-overlay {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 5;
    }
    .pxw-detective-stage-note {
      position: absolute;
      bottom: 0.65rem;
      right: 0.75rem;
      padding: 0.28rem 0.6rem;
      background: rgba(15, 23, 42, 0.78);
      color: #F8FAFC;
      font-size: 0.73rem;
      pointer-events: none;
      z-index: 6;
    }
    .pxw-detective-panel {
      border: 1px solid #E2E8F0;
      background: #FFFFFF;
      padding: 1.15rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .pxw-detective-verdict {
      padding: 0.7rem 0.85rem;
      border: 1px solid #CBD5E1;
      background: #F8FAFC;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.75rem;
      font-size: 0.84rem;
      font-weight: 600;
    }
    .pxw-detective-verdict[data-tier="bullseye"] {
      border-color: #0F766E;
      background: #F0FDFA;
      color: #134E4A;
    }
    .pxw-detective-verdict[data-tier="close"] {
      border-color: #B45309;
      background: #FFFBEB;
      color: #92400E;
    }
    .pxw-detective-verdict[data-tier="miss"] {
      border-color: #94A3B8;
      background: #F8FAFC;
      color: #334155;
    }
    .pxw-detective-hint {
      padding: 0.65rem 0.8rem;
      border: 1px solid #E2E8F0;
      background: #F8FAFC;
      font-size: 0.79rem;
      line-height: 1.55;
      color: #334155;
    }
    .pxw-detective-summary {
      margin-top: 1.25rem;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      padding: 1.4rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.1rem;
    }
    .pxw-detective-kpi-row {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.75rem;
      padding: 0.85rem 0;
      border-top: 1px solid #E2E8F0;
      border-bottom: 1px solid #E2E8F0;
    }
    @media (max-width: 680px) {
      .pxw-detective-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .pxw-detective-kpi dt {
      font-size: 0.72rem;
      color: #64748B;
      margin-bottom: 0.2rem;
    }
    .pxw-detective-kpi dd {
      margin: 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 1.2rem;
      font-weight: 700;
      color: #0F172A;
      font-variant-numeric: tabular-nums;
    }

    /* Upcoming roadmap strip below live cards */
    .pxw-roadmap-banner {
      margin-top: 2rem;
      padding: 1.15rem 1.25rem;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .pxw-roadmap-title {
      font-size: 0.9rem;
      font-weight: 600;
      color: #0F172A;
      margin: 0;
    }
    .pxw-roadmap-sub {
      font-size: 0.8rem;
      color: #64748B;
      margin: 0.2rem 0 0;
    }

    /* Empty state */
    .pxw-empty {
      margin-top: 1.5rem;
      border: 1px solid #E2E8F0;
      background: #F8FAFC;
      padding: 2.5rem 1.5rem;
      text-align: center;
    }

    /* Explorer Modal */
    .pxw-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 60;
      background: rgba(15, 23, 42, 0.62);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .pxw-modal {
      width: 100%;
      max-width: 1260px;
      max-height: 92vh;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
    }
    .pxw-modal-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 1.25rem;
      border-bottom: 1px solid #E2E8F0;
      background: #FFFFFF;
    }
    .pxw-modal-title-block {
      display: flex;
      flex-direction: column;
      gap: 0.12rem;
      min-width: 0;
    }
    .pxw-modal-kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      color: #0F766E;
      letter-spacing: 0.04em;
    }
    .pxw-modal-title {
      font-size: 1.15rem;
      font-weight: 600;
      color: #0F172A;
      margin: 0;
    }
    .pxw-modal-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    .pxw-modal-body {
      display: grid;
      grid-template-columns: minmax(0, 1.38fr) minmax(320px, 0.92fr);
      overflow-y: auto;
      flex: 1;
    }
    @media (max-width: 980px) {
      .pxw-modal-body { grid-template-columns: 1fr; }
    }

    /* Left Interactive Viewport + Feature 2A Split-Curtain X-Ray Scanner */
    .pxw-viewer-col {
      padding: 1.15rem 1.25rem;
      border-right: 1px solid #E2E8F0;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      background: #FBFBFD;
    }
    @media (max-width: 980px) {
      .pxw-viewer-col { border-right: 0; border-bottom: 1px solid #E2E8F0; }
    }
    .pxw-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      background: #0F172A;
      overflow: hidden;
      border: 1px solid #CBD5E1;
      touch-action: pan-y;
    }
    .pxw-stage[data-mode="scan"] {
      touch-action: none;
      user-select: none;
    }
    .pxw-stage-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: filter 200ms ease, opacity 200ms ease;
    }
    .pxw-stage[data-mode="xray"] .pxw-stage-img {
      filter: grayscale(0.84) brightness(0.62) contrast(1.16);
    }
    .pxw-stage-wireframe {
      position: absolute;
      inset: 0;
      opacity: 0;
      pointer-events: none;
      transition: opacity 200ms ease;
    }
    .pxw-stage[data-mode="xray"] .pxw-stage-wireframe {
      opacity: 1;
    }
    .pxw-scan-xray-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 2;
    }
    .pxw-scan-xray-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      filter: grayscale(0.84) brightness(0.62) contrast(1.16);
    }
    .pxw-scan-divider {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      margin-left: -1px;
      background: #14B8A6;
      box-shadow: 0 0 12px rgba(20, 184, 166, 0.85), 0 0 0 1px rgba(15, 23, 42, 0.45);
      z-index: 16;
      pointer-events: none;
    }
    .pxw-scan-handle {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 36px;
      height: 36px;
      border-radius: 9999px;
      border: 2px solid #FFFFFF;
      background: #0F766E;
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: ew-resize;
      pointer-events: auto;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.55);
    }
    .pxw-scan-handle:hover {
      background: #115E59;
    }
    .pxw-scan-tag {
      position: absolute;
      top: 0.6rem;
      padding: 0.22rem 0.58rem;
      background: rgba(15, 23, 42, 0.82);
      color: #F8FAFC;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.7rem;
      letter-spacing: 0.03em;
      pointer-events: none;
      z-index: 14;
      font-variant-numeric: tabular-nums;
    }
    .pxw-scan-tag-left { left: 0.65rem; border: 1px solid rgba(94, 234, 212, 0.4); }
    .pxw-scan-tag-right { right: 0.65rem; border: 1px solid rgba(255, 255, 255, 0.2); }
    .pxw-stage-porthole-toggle {
      position: absolute;
      bottom: 0.6rem;
      right: 0.65rem;
      z-index: 14;
      padding: 0.24rem 0.58rem;
      border: 1px solid rgba(148, 163, 184, 0.55);
      background: rgba(15, 23, 42, 0.84);
      color: #F8FAFC;
      font-size: 0.7rem;
      font-weight: 500;
      cursor: pointer;
    }
    .pxw-stage-porthole-toggle:hover {
      border-color: #5EEAD4;
      background: rgba(15, 118, 110, 0.92);
    }

    /* Real-hardware Embedded Cutaway Porthole Overlays & Leader Lines */
    .pxw-cutaway-leaders {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 4;
    }
    .pxw-cutaway-leader {
      opacity: 0;
      transition: opacity 180ms ease;
    }
    .pxw-cutaway-leader.is-revealed {
      opacity: 0.95;
    }
    .pxw-cutaway-card {
      position: absolute;
      width: 13.8%;
      transform: translate(-50%, -50%) scale(0.84);
      opacity: 0;
      pointer-events: none;
      padding: 0;
      border: 1.5px solid #5EEAD4;
      background: #0F172A;
      overflow: hidden;
      cursor: pointer;
      box-shadow: 0 6px 18px rgba(2, 6, 23, 0.55);
      transition: transform 190ms cubic-bezier(0.16, 1, 0.3, 1), opacity 170ms ease, border-color 140ms ease, box-shadow 180ms ease;
      z-index: 8;
      text-align: left;
    }
    .pxw-cutaway-card.is-revealed {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
      pointer-events: auto;
    }
    .pxw-cutaway-card.is-revealed:hover {
      transform: translate(-50%, -50%) scale(1.24);
      border-color: #99F6E4;
      box-shadow: 0 12px 28px rgba(2, 6, 23, 0.72);
      z-index: 15;
    }
    .pxw-cutaway-card[aria-pressed="true"] {
      border-color: #F59E0B;
      border-width: 2px;
      box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.38), 0 10px 24px rgba(2, 6, 23, 0.65);
      z-index: 11;
    }
    .pxw-cutaway-card[aria-pressed="true"]:hover {
      z-index: 15;
    }
    .pxw-cutaway-card-img {
      display: block;
      width: 100%;
      aspect-ratio: 4 / 3;
      object-fit: cover;
      background: #020617;
    }
    .pxw-cutaway-card-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.2rem;
      padding: 0.16rem 0.32rem;
      background: rgba(15, 23, 42, 0.94);
      color: #F8FAFC;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.62rem;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
    }
    .pxw-cutaway-card-num {
      color: #5EEAD4;
      font-weight: 700;
      flex-shrink: 0;
    }
    .pxw-cutaway-card[aria-pressed="true"] .pxw-cutaway-card-num {
      color: #FCD34D;
    }
    .pxw-cutaway-card-freq {
      color: #E2E8F0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    @media (max-width: 640px) {
      .pxw-cutaway-card,
      .pxw-cutaway-leaders {
        display: none;
      }
    }
    .pxw-scan-caption {
      font-size: 0.75rem;
      color: #475569;
      line-height: 1.45;
      margin: -0.25rem 0 0;
    }

    .pxw-hotspot-pin {
      position: absolute;
      transform: translate(-50%, -50%);
      min-width: 26px;
      height: 26px;
      padding: 0 0.3rem;
      border-radius: 9999px;
      background: rgba(15, 23, 42, 0.92);
      border: 2px solid #5EEAD4;
      color: #FFFFFF !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.73rem;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.42);
      transition: transform 150ms ease, opacity 160ms ease, background-color 150ms ease, border-color 150ms ease;
      z-index: 6;
    }
    .pxw-hotspot-pin.is-hidden-unscanned {
      opacity: 0;
      pointer-events: none;
      transform: translate(-50%, -50%) scale(0.7);
    }
    .pxw-hotspot-pin:hover {
      transform: translate(-50%, -50%) scale(1.14);
      background: #0F766E !important;
      color: #FFFFFF !important;
    }
    .pxw-hotspot-pin[aria-pressed="true"] {
      transform: translate(-50%, -50%) scale(1.18);
      background: #B45309 !important;
      border-color: #FEF3C7;
      color: #FFFFFF !important;
      z-index: 9;
    }

    /* Hotspot Selector Strip */
    .pxw-hotspot-strip {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 0.45rem;
    }
    @media (max-width: 720px) {
      .pxw-hotspot-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .pxw-strip-btn {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.15rem;
      padding: 0.5rem 0.6rem;
      border: 1px solid #E2E8F0;
      background: #FFFFFF;
      color: #334155;
      text-align: left;
      cursor: pointer;
      transition: border-color 140ms ease, background-color 140ms ease;
    }
    .pxw-strip-btn:hover { border-color: #94A3B8; background: #F8FAFC; }
    .pxw-strip-btn[aria-pressed="true"] {
      border-color: #0F766E;
      background: #F0FDFA;
      color: #0F172A;
    }
    .pxw-strip-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.68rem;
      color: #0F766E;
      font-weight: 700;
    }
    .pxw-strip-label {
      font-size: 0.74rem;
      line-height: 1.3;
      font-weight: 500;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .pxw-challenges {
      font-size: 0.78rem;
      color: #475569;
      line-height: 1.55;
      padding-top: 0.55rem;
      border-top: 1px solid #E2E8F0;
    }
    .pxw-challenges strong { color: #0F172A; font-weight: 600; }

    /* Right Close-up Dossier Column */
    .pxw-dossier-col {
      padding: 1.15rem 1.3rem 1.4rem;
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      background: #FFFFFF;
    }
    .pxw-dossier-kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      color: #B45309;
      font-weight: 600;
      letter-spacing: 0.03em;
    }
    .pxw-dossier-name {
      font-size: 1.08rem;
      font-weight: 600;
      color: #0F172A;
      line-height: 1.35;
      margin: 0.15rem 0 0;
    }
    .pxw-dossier-type {
      font-size: 0.78rem;
      color: #64748B;
      margin: 0.2rem 0 0;
    }
    .pxw-closeup-box {
      border: 1px solid #E2E8F0;
      background: #F8FAFC;
      overflow: hidden;
    }
    .pxw-closeup-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.45rem;
      padding: 0.42rem 0.65rem;
      background: #FFFFFF;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-closeup-bar-actions {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }
    .pxw-closeup-label {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.68rem;
      font-weight: 600;
      letter-spacing: 0.03em;
      color: #0F766E;
    }
    .pxw-closeup-label.is-schematic {
      color: #475569;
    }
    .pxw-closeup-pending {
      font-size: 0.68rem;
      color: #94A3B8;
    }
    .pxw-closeup-tabs {
      display: inline-flex;
      border: 1px solid #CBD5E1;
      background: #F8FAFC;
      overflow: hidden;
    }
    .pxw-closeup-tab {
      border: 0;
      background: transparent;
      color: #475569;
      padding: 0.2rem 0.52rem;
      font-size: 0.7rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .pxw-closeup-tab + .pxw-closeup-tab {
      border-left: 1px solid #CBD5E1;
    }
    .pxw-closeup-tab[aria-pressed="true"] {
      background: #0F766E;
      color: #FFFFFF;
    }
    .pxw-closeup-tab:hover:not([aria-pressed="true"]) {
      background: #E2E8F0;
      color: #0F172A;
    }
    .pxw-closeup-zoom-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      color: #1E293B;
      padding: 0.2rem 0.5rem;
      font-size: 0.7rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .pxw-closeup-zoom-btn:hover {
      border-color: #0F766E;
      color: #0F766E;
      background: #F0FDFA;
    }
    .pxw-closeup-figure {
      margin: 0;
      background: #EEF1F5;
      position: relative;
    }
    .pxw-closeup-photo {
      display: block;
      width: 100%;
      height: auto;
      background: #0F172A;
      cursor: zoom-in;
    }
    .pxw-closeup-caption {
      padding: 0.48rem 0.68rem;
      font-size: 0.72rem;
      line-height: 1.5;
      color: #475569;
      background: #F8FAFC;
      border-top: 1px solid #E2E8F0;
    }
    .pxw-closeup-svg {
      display: block;
      width: 100%;
      height: auto;
    }

    /* Feature 2B — High-Res Closeup Lightbox Magnifier */
    .pxw-lightbox-backdrop {
      position: fixed;
      inset: 0;
      z-index: 85;
      background: rgba(15, 23, 42, 0.88);
      backdrop-filter: blur(3px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
    }
    .pxw-lightbox-card {
      width: 100%;
      max-width: 1080px;
      max-height: 94vh;
      background: #0F172A;
      border: 1px solid #334155;
      color: #F8FAFC;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55);
    }
    .pxw-lightbox-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 1.1rem;
      border-bottom: 1px solid #1E293B;
      background: #0F172A;
    }
    .pxw-lightbox-title {
      font-size: 0.94rem;
      font-weight: 600;
      color: #F8FAFC;
      margin: 0;
    }
    .pxw-lightbox-sub {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.71rem;
      color: #5EEAD4;
      margin-top: 0.1rem;
    }
    .pxw-lightbox-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
    }
    .pxw-lb-btn {
      padding: 0.34rem 0.68rem;
      font-size: 0.74rem;
      font-weight: 600;
      border: 1px solid #334155;
      background: #1E293B;
      color: #E2E8F0;
      cursor: pointer;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .pxw-lb-btn:hover { background: #334155; color: #FFFFFF; }
    .pxw-lb-btn[aria-pressed="true"] {
      background: #0F766E;
      border-color: #14B8A6;
      color: #FFFFFF;
    }
    .pxw-lightbox-viewport {
      position: relative;
      flex: 1;
      min-height: 360px;
      max-height: 74vh;
      overflow: hidden;
      background: #020617;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .pxw-lightbox-viewport[data-zoom="1"] { cursor: zoom-in; }
    .pxw-lightbox-viewport[data-zoom="2"],
    .pxw-lightbox-viewport[data-zoom="3"] { cursor: move; }
    .pxw-lightbox-img {
      max-width: 100%;
      max-height: 74vh;
      width: auto;
      height: auto;
      display: block;
      transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1);
      user-select: none;
      -webkit-user-drag: none;
    }
    .pxw-lightbox-foot {
      padding: 0.7rem 1.1rem;
      border-top: 1px solid #1E293B;
      background: #0F172A;
      font-size: 0.78rem;
      line-height: 1.55;
      color: #CBD5E1;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .pxw-spec-dl {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.6rem 0.9rem;
      padding: 0.7rem 0;
      border-top: 1px solid #E2E8F0;
      border-bottom: 1px solid #E2E8F0;
      margin: 0;
    }
    .pxw-spec-dl dt {
      font-size: 0.7rem;
      color: #64748B;
      margin-bottom: 0.12rem;
    }
    .pxw-spec-dl dd {
      margin: 0;
      font-size: 0.79rem;
      font-weight: 600;
      color: #0F172A;
      font-variant-numeric: tabular-nums;
      line-height: 1.35;
    }
    .pxw-prose-block h4 {
      font-size: 0.76rem;
      font-weight: 600;
      color: #0F766E;
      margin: 0 0 0.25rem;
      letter-spacing: 0.02em;
    }
    .pxw-prose-block p {
      font-size: 0.83rem;
      line-height: 1.65;
      color: #334155;
      margin: 0;
    }
    .pxw-related-box {
      padding-top: 0.75rem;
      border-top: 1px solid #E2E8F0;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .pxw-related-title {
      font-size: 0.74rem;
      font-weight: 600;
      color: #475569;
    }
    .pxw-related-links {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .pxw-link-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      width: 100%;
      padding: 0.5rem 0.75rem;
      border: 1px solid #CBD5E1;
      background: #F8FAFC;
      color: #0F172A;
      font-size: 0.79rem;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
      transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
    }
    .pxw-link-btn:hover {
      border-color: #0F766E;
      background: #F0FDFA;
      color: #134E4A;
    }

    /* 48-Platform Directory Modal */
    .pxw-catalog-modal {
      width: 100%;
      max-width: 980px;
      max-height: 88vh;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
    }
    .pxw-catalog-body {
      padding: 1.15rem 1.35rem 1.5rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 1.35rem;
    }
    .pxw-cat-group-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      padding-bottom: 0.4rem;
      border-bottom: 1px solid #CBD5E1;
      margin-bottom: 0.5rem;
    }
    .pxw-cat-group-title {
      font-size: 0.92rem;
      font-weight: 600;
      color: #0F172A;
      margin: 0;
    }
    .pxw-cat-group-count {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.74rem;
      color: #64748B;
      font-variant-numeric: tabular-nums;
    }
    .pxw-cat-list {
      display: flex;
      flex-direction: column;
    }
    .pxw-cat-row {
      display: grid;
      grid-template-columns: 3.2rem minmax(160px, 1.15fr) minmax(0, 1.8fr) auto;
      gap: 0.75rem;
      align-items: baseline;
      padding: 0.55rem 0.25rem;
      border-bottom: 1px solid #F1F5F9;
      font-size: 0.81rem;
    }
    @media (max-width: 720px) {
      .pxw-cat-row { grid-template-columns: 2.8rem 1fr auto; }
      .pxw-cat-row-antennas { grid-column: 1 / -1; }
    }
    .pxw-cat-id {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.74rem;
      color: #64748B;
      font-variant-numeric: tabular-nums;
    }
    .pxw-cat-name { font-weight: 600; color: #0F172A; }
    .pxw-cat-row-antennas { color: #64748B; font-size: 0.76rem; line-height: 1.45; }
    .pxw-cat-live-btn {
      padding: 0.28rem 0.6rem;
      border: 1px solid #0F766E;
      background: #F0FDFA;
      color: #134E4A !important;
      font-size: 0.74rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .pxw-cat-live-btn:hover { background: #0F766E !important; color: #FFFFFF !important; }
    .pxw-cat-planned {
      font-size: 0.73rem;
      color: #94A3B8;
      white-space: nowrap;
    }

    @media (max-width: 640px) {
      .pxw-modal-backdrop { padding: 0.45rem; }
      .pxw-modal { max-height: 95vh; }
      .pxw-modal-head { padding: 0.65rem 0.85rem; gap: 0.45rem; }
      .pxw-modal-title { font-size: 0.98rem; }
      .pxw-modal-controls { gap: 0.35rem; width: 100%; justify-content: space-between; }
      .pxw-modal-controls .pxw-seg-btn { padding: 0.32rem 0.5rem; font-size: 0.72rem; }
      .pxw-modal-controls .pxw-btn { padding: 0.32rem 0.48rem; font-size: 0.72rem; }
      .pxw-viewer-col { padding: 0.8rem 0.85rem; gap: 0.65rem; }
      .pxw-dossier-col { padding: 0.9rem 0.9rem 1.2rem; }
      .pxw-hotspot-pin {
        min-width: 24px;
        height: 24px;
        padding: 0 0.24rem;
        font-size: 0.68rem;
        border-width: 1.5px;
      }
    }

    /* Feature 5: Engineering Dossier Actions & 223-Exhibit Reverse Platform Links */
    .pxw-util-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding-top: 0.55rem;
      border-top: 1px solid #E2E8F0;
    }
    .pxw-util-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
    }
    .pxw-util-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.32rem;
      padding: 0.34rem 0.68rem;
      font-size: 0.74rem;
      font-weight: 500;
      color: #334155;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      cursor: pointer;
      white-space: nowrap;
      transition: border-color 140ms ease, color 140ms ease, background 140ms ease;
    }
    .pxw-util-btn:hover {
      border-color: #0F766E;
      color: #0F766E;
      background: #F0FDFA;
    }
    .pxw-util-btn.is-done {
      border-color: #0F766E;
      background: #0F766E;
      color: #FFFFFF;
    }
    .pxw-rev-panel {
      margin: 0 0 1.25rem;
      padding: 0.9rem 1rem;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
    }
    .pxw-rev-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.5rem;
      padding-bottom: 0.55rem;
      margin-bottom: 0.7rem;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-rev-kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      font-weight: 600;
      color: #0F766E;
      letter-spacing: 0.03em;
    }
    .pxw-rev-count {
      font-size: 0.72rem;
      color: #64748B;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .pxw-rev-list {
      display: grid;
      grid-template-columns: 1fr;
      gap: 0.5rem;
    }
    .pxw-rev-item {
      display: grid;
      grid-template-columns: 72px minmax(0, 1fr) auto;
      align-items: center;
      gap: 0.65rem;
      width: 100%;
      padding: 0.45rem 0.55rem;
      text-align: left;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      cursor: pointer;
      transition: border-color 140ms ease, background 140ms ease;
    }
    .pxw-rev-item:hover {
      border-color: #0F766E;
      background: #F0FDFA;
    }
    .pxw-rev-thumb {
      width: 72px;
      height: 44px;
      object-fit: cover;
      display: block;
      background: #E2E8F0;
      border: 1px solid #E2E8F0;
    }
    .pxw-rev-info {
      min-width: 0;
    }
    .pxw-rev-plat {
      font-size: 0.78rem;
      font-weight: 600;
      color: #0F172A;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pxw-rev-zone {
      font-size: 0.71rem;
      color: #475569;
      margin-top: 0.1rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pxw-rev-go {
      font-size: 0.72rem;
      font-weight: 600;
      color: #0F766E;
      white-space: nowrap;
    }
    .pxw-rev-more {
      margin-top: 0.55rem;
      width: 100%;
      padding: 0.38rem 0.6rem;
      font-size: 0.74rem;
      font-weight: 500;
      color: #0F766E;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      cursor: pointer;
      transition: background 140ms ease, border-color 140ms ease;
    }
    .pxw-rev-more:hover {
      background: #F0FDFA;
      border-color: #0F766E;
    }
    .pxw-rev-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .pxw-rev-save {
      padding: 0.22rem 0.55rem;
      font-size: 0.7rem;
      font-weight: 600;
      color: #334155;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      cursor: pointer;
      white-space: nowrap;
      transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
    }
    .pxw-rev-save:hover {
      border-color: #0F766E;
      color: #0F766E;
    }
    .pxw-rev-save.is-saved {
      border-color: #0F766E;
      background: #0F766E;
      color: #FFFFFF !important;
    }

    /* Responsive workspace switcher: single-line on desktop, clean multi-row wrap on narrow mobile screens */
    .pxw-subnav-bar .pxw-seg-group {
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: thin;
    }
    .pxw-subnav-bar .pxw-seg-btn {
      white-space: nowrap;
      flex: 0 0 auto;
    }
    @media (max-width: 680px) {
      .pxw-seg-group,
      .pxw-subnav-bar .pxw-seg-group {
        display: flex;
        flex-wrap: wrap;
        width: 100%;
        overflow-x: visible;
        gap: 0.25rem;
      }
      .pxw-seg-btn,
      .pxw-subnav-bar .pxw-seg-btn {
        padding: 0.4rem 0.62rem;
        font-size: 0.76rem;
        flex: 0 1 auto;
      }
    }

    /* Upgrade 1: Curated Guided Tours */
    .pxw-tour-intro {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 0.85rem;
      margin-bottom: 1.15rem;
      padding-bottom: 0.9rem;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-tour-intro h3 {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 700;
      color: #0F172A;
    }
    .pxw-tour-intro p {
      margin: 0.28rem 0 0;
      font-size: 0.82rem;
      color: #475569;
      max-width: 46rem;
    }
    .pxw-tour-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.1rem;
    }
    @media (max-width: 900px) {
      .pxw-tour-grid {
        grid-template-columns: 1fr;
      }
    }
    .pxw-tour-card {
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      padding: 1.05rem 1.15rem;
      display: flex;
      flex-direction: column;
      gap: 0.72rem;
      transition: border-color 150ms ease;
    }
    .pxw-tour-card:hover {
      border-color: #0F766E;
    }
    .pxw-tour-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      color: #0F766E;
      letter-spacing: 0.03em;
    }
    .pxw-tour-done {
      color: #B45309;
      font-weight: 600;
    }
    .pxw-tour-title {
      margin: 0;
      font-size: 1.02rem;
      font-weight: 700;
      color: #0F172A;
      line-height: 1.35;
    }
    .pxw-tour-sub {
      margin: 0;
      font-size: 0.8rem;
      color: #475569;
      line-height: 1.55;
    }
    .pxw-tour-stops-strip {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(74px, 1fr));
      gap: 0.4rem;
      padding-top: 0.35rem;
      border-top: 1px solid #F1F5F9;
    }
    .pxw-tour-stop-mini {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      padding: 0;
      border: 1px solid #E2E8F0;
      background: #F8FAFC;
      cursor: pointer;
      text-align: left;
      overflow: hidden;
      transition: border-color 140ms ease;
    }
    .pxw-tour-stop-mini:hover {
      border-color: #0F766E;
    }
    .pxw-tour-stop-mini img {
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      display: block;
      background: #0F172A;
    }
    .pxw-tour-stop-mini span {
      padding: 0.18rem 0.3rem;
      font-size: 0.65rem;
      color: #334155;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pxw-tour-foot {
      margin-top: auto;
      padding-top: 0.55rem;
      border-top: 1px solid #F1F5F9;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.6rem;
    }
    .pxw-tour-foot-meta {
      font-size: 0.74rem;
      color: #64748B;
      font-variant-numeric: tabular-nums;
    }

    /* Active Guided Tour Banner inside Platform X-Ray Modal */
    .pxw-tour-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      padding: 0.75rem 1.25rem;
      background: #F0FDFA;
      border-bottom: 1px solid #99F6E4;
    }
    .pxw-tour-banner-text {
      flex: 1 1 360px;
      min-width: 0;
    }
    .pxw-tour-banner-kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.71rem;
      font-weight: 600;
      color: #0F766E;
      letter-spacing: 0.04em;
    }
    .pxw-tour-banner-story {
      margin: 0.25rem 0 0;
      font-size: 0.81rem;
      color: #134E4A;
      line-height: 1.5;
    }
    .pxw-tour-banner-nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      flex-shrink: 0;
    }

    /* Upgrade 2: Physical Wavelength λ/2 vs. Platform Scale Ruler */
    .pxw-wave-ruler {
      margin-top: 0.75rem;
      padding: 0.75rem 0.9rem;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
    }
    .pxw-wave-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.5rem;
      margin-bottom: 0.55rem;
    }
    .pxw-wave-title {
      font-size: 0.74rem;
      font-weight: 700;
      color: #0F172A;
      letter-spacing: 0.02em;
    }
    .pxw-wave-plat-meta {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.71rem;
      color: #0F766E;
      font-variant-numeric: tabular-nums;
    }
    .pxw-wave-track-wrap {
      position: relative;
      height: 76px;
      margin: 0.25rem 0 0.15rem;
    }
    .pxw-wave-track {
      position: absolute;
      left: 0;
      right: 0;
      top: 46px;
      height: 2px;
      background: #CBD5E1;
    }
    .pxw-wave-plat-line {
      position: absolute;
      top: 18px;
      bottom: 4px;
      width: 2px;
      background: #0F766E;
      transform: translateX(-50%);
      pointer-events: none;
      z-index: 1;
    }
    .pxw-wave-plat-tag {
      position: absolute;
      top: -18px;
      left: 50%;
      transform: translateX(-50%);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.62rem;
      font-weight: 700;
      color: #0F766E;
      background: #F0FDFA;
      border: 1px solid #99F6E4;
      padding: 0 4px;
      white-space: nowrap;
      line-height: 1.35;
    }
    .pxw-wave-marker {
      position: absolute;
      transform: translate(-50%, -50%);
      width: 22px;
      height: 22px;
      z-index: 2;
      border: 1.5px solid #0F172A;
      background: #FFFFFF;
      color: #0F172A;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.66rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease, border-color 120ms ease, transform 120ms ease;
    }
    .pxw-wave-marker:hover {
      border-color: #0F766E;
      color: #0F766E;
      z-index: 3;
    }
    .pxw-wave-marker[aria-pressed="true"] {
      background: #B45309;
      border-color: #B45309;
      color: #FFFFFF !important;
      transform: translate(-50%, -50%) scale(1.12);
      z-index: 4;
    }
    .pxw-wave-ticks {
      position: relative;
      height: 16px;
      margin-bottom: 0.45rem;
    }
    .pxw-wave-tick {
      position: absolute;
      top: 0;
      transform: translateX(-50%);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.64rem;
      color: #64748B;
      white-space: nowrap;
    }
    .pxw-wave-insight {
      font-size: 0.75rem;
      color: #334155;
      line-height: 1.5;
      padding-top: 0.45rem;
      border-top: 1px solid #E2E8F0;
      font-variant-numeric: tabular-nums;
    }
    .pxw-wave-insight strong {
      color: #0F172A;
    }
    .pxw-wave-regime {
      font-weight: 700;
      color: #0F766E;
    }
    .pxw-wave-regime[data-regime="small"] {
      color: #B45309;
    }

    /* Upgrade 4: Beam Coverage SVG Overlay & Bottom-Left Stage Toggle */
    .pxw-beam-layer {
      position: absolute;
      inset: 0;
      z-index: 3;
      pointer-events: none;
    }
    .pxw-beam-svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .pxw-stage-beam-toggle {
      position: absolute;
      left: 0.7rem;
      bottom: 0.65rem;
      z-index: 9;
      padding: 0.34rem 0.68rem;
      font-size: 0.72rem;
      font-weight: 600;
      color: #F8FAFC !important;
      background: rgba(15, 23, 42, 0.84);
      border: 1px solid rgba(148, 163, 184, 0.48);
      cursor: pointer;
      white-space: nowrap;
      transition: background 140ms ease, border-color 140ms ease;
    }
    .pxw-stage-beam-toggle:hover,
    .pxw-stage-beam-toggle[aria-pressed="true"] {
      background: rgba(15, 118, 110, 0.92);
      border-color: #5EEAD4;
      color: #FFFFFF !important;
    }
    .pxw-beam-legend {
      margin-top: 0.45rem;
      padding: 0.42rem 0.7rem;
      background: #0F172A;
      color: #E2E8F0;
      font-size: 0.71rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 1rem;
    }
    .pxw-beam-legend-items {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
    }
    .pxw-beam-swatch {
      display: inline-block;
      width: 9px;
      height: 9px;
      margin-right: 0.32rem;
      vertical-align: -1px;
    }
    .pxw-util-btn.is-saved {
      border-color: #0F766E;
      background: #0F766E;
      color: #FFFFFF !important;
    }

    /* Upgrade 3: Cross-Platform Link Budget & Attenuation Sandbox */
    .pxw-link-wrap {
      display: flex;
      flex-direction: column;
      gap: 1.05rem;
    }
    .pxw-link-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }
    .pxw-link-preset-btn {
      padding: 0.42rem 0.75rem;
      font-size: 0.76rem;
      font-weight: 600;
      color: #334155 !important;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      cursor: pointer;
      white-space: nowrap;
      transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
    }
    .pxw-link-preset-btn:hover {
      border-color: #0F766E;
      color: #0F766E !important;
    }
    .pxw-link-preset-btn[aria-pressed="true"] {
      background: #0F766E;
      border-color: #0F766E;
      color: #FFFFFF !important;
    }
    .pxw-link-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
      gap: 1.15rem;
      align-items: start;
    }
    @media (max-width: 980px) {
      .pxw-link-grid {
        grid-template-columns: 1fr;
      }
    }
    .pxw-link-panel {
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      padding: 1.05rem 1.15rem;
      display: flex;
      flex-direction: column;
      gap: 0.95rem;
    }
    .pxw-link-endpoints {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.85rem;
    }
    @media (max-width: 640px) {
      .pxw-link-endpoints {
        grid-template-columns: 1fr;
      }
    }
    .pxw-link-ep {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      padding: 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .pxw-link-ep-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.4rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.71rem;
      font-weight: 700;
      color: #0F766E;
    }
    .pxw-link-ep-preview {
      display: flex;
      align-items: center;
      gap: 0.55rem;
    }
    .pxw-link-ep-preview img {
      width: 64px;
      height: 40px;
      object-fit: cover;
      border: 1px solid #CBD5E1;
      background: #0F172A;
      flex-shrink: 0;
    }
    .pxw-link-ep-gain {
      font-size: 0.73rem;
      color: #334155;
      line-height: 1.35;
      font-variant-numeric: tabular-nums;
    }
    .pxw-link-select {
      width: 100%;
      padding: 0.38rem 0.5rem;
      font-size: 0.78rem;
      color: #0F172A;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
    }
    .pxw-link-sliders {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.85rem 1.05rem;
      padding-top: 0.75rem;
      border-top: 1px solid #E2E8F0;
    }
    @media (max-width: 640px) {
      .pxw-link-sliders {
        grid-template-columns: 1fr;
      }
    }
    .pxw-link-field label {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 0.75rem;
      font-weight: 600;
      color: #334155;
      margin-bottom: 0.3rem;
    }
    .pxw-link-field label strong {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #0F172A;
      font-variant-numeric: tabular-nums;
    }
    .pxw-link-field input[type="range"] {
      width: 100%;
      accent-color: #0F766E;
      cursor: pointer;
    }
    .pxw-link-obstacles {
      padding-top: 0.75rem;
      border-top: 1px solid #E2E8F0;
    }
    .pxw-link-obstacles-title {
      font-size: 0.75rem;
      font-weight: 700;
      color: #0F172A;
      margin: 0 0 0.5rem;
    }
    .pxw-ob-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }
    .pxw-ob-btn {
      padding: 0.34rem 0.62rem;
      font-size: 0.73rem;
      color: #334155 !important;
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      cursor: pointer;
      transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
    }
    .pxw-ob-btn:hover {
      border-color: #0F766E;
      color: #0F766E !important;
    }
    .pxw-ob-btn[aria-pressed="true"] {
      background: #0F172A;
      border-color: #0F172A;
      color: #FFFFFF !important;
    }
    .pxw-link-status {
      padding: 0.8rem 0.95rem;
      border: 1px solid #99F6E4;
      background: #F0FDFA;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.6rem;
    }
    .pxw-link-status[data-status="marginal"] {
      border-color: #FCD34D;
      background: #FFFBEB;
    }
    .pxw-link-status[data-status="broken"] {
      border-color: #FCA5A5;
      background: #FEF2F2;
    }
    .pxw-link-status-label {
      font-size: 0.86rem;
      font-weight: 700;
      color: #0F766E;
    }
    .pxw-link-status[data-status="marginal"] .pxw-link-status-label {
      color: #B45309;
    }
    .pxw-link-status[data-status="broken"] .pxw-link-status-label {
      color: #B91C1C;
    }
    .pxw-link-margin-big {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 1.25rem;
      font-weight: 700;
      color: #0F172A;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .pxw-link-meter {
      height: 10px;
      background: #E2E8F0;
      position: relative;
      overflow: hidden;
    }
    .pxw-link-meter-fill {
      height: 100%;
      background: #0F766E;
      transition: width 160ms ease;
    }
    .pxw-link-meter-fill[data-status="marginal"] {
      background: #D97706;
    }
    .pxw-link-meter-fill[data-status="broken"] {
      background: #DC2626;
    }
    .pxw-link-kpi-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.6rem;
    }
    .pxw-link-kpi {
      padding: 0.62rem 0.72rem;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
    }
    .pxw-link-kpi-lbl {
      font-size: 0.7rem;
      color: #64748B;
    }
    .pxw-link-kpi-val {
      margin-top: 0.16rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.96rem;
      font-weight: 700;
      color: #0F172A;
      font-variant-numeric: tabular-nums;
    }
    .pxw-link-note {
      font-size: 0.78rem;
      color: #475569;
      line-height: 1.55;
      padding-top: 0.65rem;
      border-top: 1px solid #E2E8F0;
    }

    /* Upgrade 5: Personal Exploration Atlas & Field Study Notebook */
    .pxw-nb-wrap {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
    .pxw-nb-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid #E2E8F0;
    }
    .pxw-nb-kpis {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.75rem;
    }
    @media (max-width: 780px) {
      .pxw-nb-kpis {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    .pxw-nb-kpi {
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      padding: 0.8rem 0.95rem;
    }
    .pxw-nb-kpi-val {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 1.25rem;
      font-weight: 700;
      color: #0F172A;
      font-variant-numeric: tabular-nums;
    }
    .pxw-nb-kpi-lbl {
      font-size: 0.74rem;
      color: #64748B;
      margin-top: 0.16rem;
    }
    .pxw-nb-grid {
      display: grid;
      grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
      gap: 1.15rem;
      align-items: start;
    }
    @media (max-width: 960px) {
      .pxw-nb-grid {
        grid-template-columns: 1fr;
      }
    }
    .pxw-nb-panel {
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      padding: 1.05rem 1.15rem;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .pxw-nb-panel h3 {
      margin: 0;
      font-size: 0.94rem;
      font-weight: 700;
      color: #0F172A;
    }
    .pxw-nb-domain-row {
      display: flex;
      flex-direction: column;
      gap: 0.28rem;
    }
    .pxw-nb-domain-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 0.77rem;
      color: #334155;
      font-variant-numeric: tabular-nums;
    }
    .pxw-nb-domain-bar {
      height: 6px;
      background: #E2E8F0;
      overflow: hidden;
    }
    .pxw-nb-domain-fill {
      height: 100%;
      background: #0F766E;
    }
    .pxw-nb-stamp-grid {
      display: grid;
      grid-template-columns: repeat(8, minmax(0, 1fr));
      gap: 0.32rem;
      padding-top: 0.65rem;
      border-top: 1px solid #E2E8F0;
    }
    @media (max-width: 560px) {
      .pxw-nb-stamp-grid {
        grid-template-columns: repeat(6, minmax(0, 1fr));
      }
    }
    .pxw-nb-stamp {
      padding: 0.32rem 0.2rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.69rem;
      text-align: center;
      border: 1px solid #E2E8F0;
      background: #F8FAFC;
      color: #94A3B8;
      cursor: pointer;
      transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
    }
    .pxw-nb-stamp:hover {
      border-color: #0F766E;
      color: #0F766E;
    }
    .pxw-nb-stamp.is-visited {
      background: #F0FDFA;
      border-color: #0F766E;
      color: #0F766E;
      font-weight: 700;
    }
    .pxw-nb-bm-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .pxw-nb-bm-card {
      border: 1px solid #E2E8F0;
      background: #F8FAFC;
      padding: 0.8rem 0.9rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .pxw-nb-bm-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.6rem;
    }
    .pxw-nb-bm-meta {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.69rem;
      color: #0F766E;
    }
    .pxw-nb-bm-title {
      margin: 0.16rem 0 0;
      font-size: 0.88rem;
      font-weight: 700;
      color: #0F172A;
    }
    .pxw-nb-bm-sub {
      margin: 0.1rem 0 0;
      font-size: 0.75rem;
      color: #64748B;
    }
    .pxw-nb-bm-actions {
      display: flex;
      gap: 0.35rem;
      flex-shrink: 0;
    }
    .pxw-nb-note-input {
      width: 100%;
      min-height: 62px;
      padding: 0.48rem 0.6rem;
      font-size: 0.78rem;
      line-height: 1.5;
      color: #0F172A;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      resize: vertical;
      font-family: inherit;
    }
    .pxw-nb-note-input:focus {
      outline: none;
      border-color: #0F766E;
    }

    /* =========================================================================
       v2 ARCHIVAL MUSEUM + DARKROOM OPTICAL DESIGN SYSTEM OVERHAUL
       Refined geometry (12px/8px/6px nested radii), warm archival ivory surfaces,
       deep obsidian optical stages (#0B1117), zero pill clutter, tabular-nums.
       ========================================================================= */

    .pxw-section {
      --pxw-bg-ivory: #FAF9F6;
      --pxw-bg-card: #FFFFFF;
      --pxw-bg-obsidian: #0B1117;
      --pxw-bg-obsidian-2: #111923;
      --pxw-border: #E5E1D8;
      --pxw-border-strong: #D4CEC2;
      --pxw-ink: #111827;
      --pxw-ink-muted: #525C68;
      --pxw-teal: #0F5C58;
      --pxw-teal-hover: #0B4744;
      --pxw-amber: #C86D1F;
      font-variant-numeric: tabular-nums;
    }

    /* Architectural Segmented Tabs & Subnav */
    .pxw-seg-group {
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #DDD8CE;
      background: #F6F4EF;
    }
    .pxw-seg-btn {
      font-weight: 500;
      letter-spacing: 0.01em;
      transition: background 0.16s ease, color 0.16s ease;
    }
    .pxw-seg-btn[aria-pressed="true"] {
      background: #0F5C58 !important;
      color: #FFFFFF !important;
    }
    .pxw-seg-btn[aria-pressed="true"] .pxw-seg-count {
      color: rgba(255, 255, 255, 0.82) !important;
    }

    .pxw-subnav-bar {
      padding: 0 0 0.75rem;
      margin-bottom: 1.25rem;
      border-bottom: 1px solid #E5E1D8;
      background: transparent;
      gap: 0.75rem;
    }
    .pxw-subnav-tabs {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.2rem;
    }
    .pxw-subnav-tab {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.5rem 0.82rem;
      font-size: 0.83rem;
      font-weight: 500;
      color: #475569 !important;
      background: transparent;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      transition: color 0.15s ease, background 0.15s ease;
      font-variant-numeric: tabular-nums;
    }
    .pxw-subnav-tab:hover {
      color: #0F172A !important;
      background: #F1EFEA;
    }
    .pxw-subnav-tab[aria-pressed="true"] {
      color: #0F5C58 !important;
      background: rgba(15, 92, 88, 0.07);
      font-weight: 600;
    }
    .pxw-subnav-tab[aria-pressed="true"]::after {
      content: '';
      position: absolute;
      left: 0.65rem;
      right: 0.65rem;
      bottom: -0.76rem;
      height: 2px;
      background: #0F5C58;
    }
    .pxw-subnav-tab-count {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.69rem;
      color: #64748B;
    }
    .pxw-subnav-tab[aria-pressed="true"] .pxw-subnav-tab-count {
      color: #0F5C58;
    }

    /* Buttons */
    .pxw-btn {
      border-radius: 7px;
      border: 1px solid #D5D0C6;
      background: #FFFFFF;
      color: #1E293B !important;
      font-weight: 500;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
    }
    .pxw-btn:hover:not(:disabled) {
      background: #F5F3EE;
      border-color: #B8B1A5;
      color: #0F172A !important;
    }
    .pxw-btn-primary {
      background: #0F5C58 !important;
      border-color: #0F5C58 !important;
      color: #FFFFFF !important;
    }
    .pxw-btn-primary:hover:not(:disabled) {
      background: #0B4744 !important;
      border-color: #0B4744 !important;
      color: #FFFFFF !important;
    }
    .pxw-btn-amber {
      background: #C86D1F !important;
      border-color: #C86D1F !important;
      color: #FFFFFF !important;
    }
    .pxw-btn-amber:hover:not(:disabled) {
      background: #A95A17 !important;
      border-color: #A95A17 !important;
      color: #FFFFFF !important;
    }

    /* Editorial Dark-Studio Exhibition Spotlight Showcase */
    .pxw-spotlight {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1.38fr) minmax(300px, 1fr);
      background: #0B1117;
      border: 1px solid #1E293B;
      border-radius: 14px;
      overflow: hidden;
      margin-bottom: 1.45rem;
      box-shadow: 0 22px 48px -24px rgba(11, 17, 23, 0.42);
    }
    .pxw-spotlight-stage {
      position: relative;
      aspect-ratio: 16 / 9;
      min-height: 310px;
      background: radial-gradient(circle at 50% 45%, #162230 0%, #0B1117 78%);
      overflow: hidden;
      border-right: 1px solid rgba(148, 163, 184, 0.16);
    }
    .pxw-spotlight-stage::before,
    .pxw-spotlight-stage::after {
      content: '';
      position: absolute;
      width: 16px;
      height: 16px;
      pointer-events: none;
      z-index: 4;
      border-color: rgba(45, 212, 191, 0.45);
      border-style: solid;
    }
    .pxw-spotlight-stage::before {
      top: 12px;
      left: 12px;
      border-width: 1.5px 0 0 1.5px;
    }
    .pxw-spotlight-stage::after {
      bottom: 12px;
      right: 12px;
      border-width: 0 1.5px 1.5px 0;
    }
    .pxw-spotlight-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      filter: brightness(0.92) contrast(1.06);
      transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .pxw-spotlight:hover .pxw-spotlight-img {
      transform: scale(1.02);
    }
    .pxw-spotlight-wire {
      position: absolute;
      inset: 0;
      opacity: 0.72;
      pointer-events: none;
      mix-blend-mode: screen;
    }
    .pxw-spotlight-pin {
      position: absolute;
      transform: translate(-50%, -50%);
      width: 24px;
      height: 24px;
      border-radius: 999px;
      background: rgba(11, 17, 23, 0.88);
      border: 1.5px solid #2DD4BF;
      color: #F0FDFA !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.68rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 6;
      box-shadow: 0 0 0 4px rgba(15, 23, 42, 0.45);
      transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
    }
    .pxw-spotlight-pin:hover,
    .pxw-spotlight-pin:focus-visible {
      transform: translate(-50%, -50%) scale(1.18);
      background: #F59E0B;
      border-color: #FEF3C7;
      color: #0B1117 !important;
      outline: none;
      z-index: 8;
    }
    .pxw-spotlight-pin-tip {
      position: absolute;
      bottom: calc(100% + 7px);
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
      padding: 0.22rem 0.48rem;
      border-radius: 5px;
      background: rgba(11, 17, 23, 0.94);
      border: 1px solid rgba(45, 212, 191, 0.45);
      color: #F8FAFC;
      font-size: 0.68rem;
      font-weight: 500;
      font-family: system-ui, -apple-system, sans-serif;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.15s ease;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
    }
    .pxw-spotlight-pin:hover .pxw-spotlight-pin-tip,
    .pxw-spotlight-pin:focus-visible .pxw-spotlight-pin-tip {
      opacity: 1;
    }
    .pxw-spotlight-stage-cap {
      position: absolute;
      left: 14px;
      bottom: 12px;
      z-index: 5;
      padding: 0.24rem 0.56rem;
      border-radius: 6px;
      background: rgba(11, 17, 23, 0.8);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(148, 163, 184, 0.22);
      color: #CBD5E1;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.68rem;
      letter-spacing: 0.03em;
    }
    .pxw-spotlight-placard {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 1.35rem 1.45rem 1.15rem;
      background: linear-gradient(165deg, #111923 0%, #0B1117 100%);
      color: #F1F5F9;
      gap: 0.9rem;
    }
    .pxw-spotlight-kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.7rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #2DD4BF;
    }
    .pxw-spotlight-title {
      margin: 0.3rem 0 0;
      font-size: 1.35rem;
      font-weight: 600;
      line-height: 1.25;
      letter-spacing: -0.015em;
      color: #F8FAFC;
    }
    .pxw-spotlight-en {
      margin: 0.2rem 0 0;
      font-size: 0.78rem;
      color: #94A3B8;
    }
    .pxw-spotlight-note {
      margin: 0.75rem 0 0;
      font-size: 0.84rem;
      line-height: 1.65;
      color: #CBD5E1;
    }
    .pxw-spotlight-specs {
      margin-top: 0.85rem;
      padding-top: 0.7rem;
      border-top: 1px solid rgba(148, 163, 184, 0.16);
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem 1.15rem;
      font-size: 0.73rem;
      color: #94A3B8;
      font-variant-numeric: tabular-nums;
    }
    .pxw-spotlight-specs strong {
      color: #E2E8F0;
      font-weight: 600;
    }
    .pxw-spotlight-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.55rem;
    }
    .pxw-spotlight-btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.44rem 0.78rem;
      font-size: 0.79rem;
      font-weight: 500;
      border-radius: 7px;
      border: 1px solid rgba(148, 163, 184, 0.34);
      background: rgba(255, 255, 255, 0.05);
      color: #E2E8F0 !important;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .pxw-spotlight-btn-ghost:hover {
      background: rgba(45, 212, 191, 0.14);
      border-color: rgba(45, 212, 191, 0.55);
      color: #FFFFFF !important;
    }
    .pxw-spotlight-rail {
      padding-top: 0.72rem;
      border-top: 1px solid rgba(148, 163, 184, 0.16);
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }
    .pxw-spotlight-switcher {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 0.32rem;
    }
    .pxw-spotlight-dot {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.12rem;
      padding: 0.34rem 0.2rem;
      border-radius: 6px;
      border: 1px solid rgba(148, 163, 184, 0.18);
      background: rgba(255, 255, 255, 0.03);
      color: #94A3B8 !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.67rem;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .pxw-spotlight-dot:hover {
      background: rgba(255, 255, 255, 0.09);
      color: #F8FAFC !important;
    }
    .pxw-spotlight-dot[aria-pressed="true"] {
      background: rgba(20, 184, 166, 0.18);
      border-color: #2DD4BF;
      color: #5EEAD4 !important;
      font-weight: 700;
    }
    .pxw-spotlight-dot-sub {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 0.62rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
      opacity: 0.85;
    }
    .pxw-spotlight-quicklinks {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.4rem;
      font-size: 0.72rem;
      color: #94A3B8;
    }
    .pxw-spotlight-qlink {
      background: transparent;
      border: none;
      padding: 0.12rem 0;
      color: #94A3B8 !important;
      font-size: 0.72rem;
      cursor: pointer;
      transition: color 0.15s ease;
    }
    .pxw-spotlight-qlink:hover {
      color: #5EEAD4 !important;
    }

    /* Unified Gallery Filter Toolbar */
    .pxw-toolbar {
      background: #FCFBF9;
      border: 1px solid #E5E1D8;
      border-radius: 12px;
      padding: 0.85rem 1rem;
      margin-bottom: 1.25rem;
      gap: 0.7rem;
    }
    .pxw-search-input {
      border-radius: 8px;
      border: 1px solid #D8D3C9;
      background: #FFFFFF;
      font-size: 0.84rem;
      padding: 0.48rem 0.75rem 0.48rem 2.1rem;
    }
    .pxw-search-input:focus {
      border-color: #0F5C58;
      box-shadow: 0 0 0 3px rgba(15, 92, 88, 0.1);
    }
    .pxw-domains {
      gap: 0.32rem;
    }
    .pxw-domain-btn {
      border-radius: 7px;
      border: 1px solid #E5E1D8;
      background: #FFFFFF;
      color: #334155 !important;
      font-size: 0.76rem;
      padding: 0.34rem 0.62rem;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .pxw-domain-btn:hover {
      border-color: #B8B1A5;
      background: #F5F3EE;
    }
    .pxw-domain-btn[aria-pressed="true"] {
      background: #0F5C58 !important;
      border-color: #0F5C58 !important;
      color: #FFFFFF !important;
    }
    .pxw-domain-btn[aria-pressed="true"] .pxw-domain-code {
      color: rgba(255, 255, 255, 0.82);
    }
    .pxw-filter-toggle {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.38rem 0.68rem;
      font-size: 0.76rem;
      font-weight: 500;
      border-radius: 7px;
      border: 1px solid #D8D3C9;
      background: #FFFFFF;
      color: #334155 !important;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .pxw-filter-toggle[aria-pressed="true"] {
      background: #FEF3C7 !important;
      border-color: #D97706 !important;
      color: #92400E !important;
      font-weight: 600;
    }

    /* Museum-Grade Platform Cards */
    .pxw-grid {
      gap: 1.15rem;
    }
    .pxw-card {
      border-radius: 12px;
      border: 1px solid #E5E1D8;
      background: #FFFFFF;
      overflow: hidden;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.22s ease, box-shadow 0.22s ease;
    }
    .pxw-card:hover {
      transform: translateY(-3px);
      border-color: #0F5C58;
      box-shadow: 0 16px 32px -18px rgba(15, 23, 42, 0.22);
    }
    .pxw-card-stage {
      background: #0D141C;
      border-bottom: 1px solid #E5E1D8;
    }
    .pxw-card-body {
      padding: 0.92rem 1rem 0.96rem;
    }
    .pxw-card-meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-bottom: 0.26rem;
    }
    .pxw-card-visited {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.67rem;
      font-weight: 600;
      color: #0F5C58;
      letter-spacing: 0.02em;
    }
    .pxw-card-title {
      font-size: 0.99rem;
      font-weight: 600;
      color: #111827;
      letter-spacing: -0.01em;
    }
    .pxw-card-zones {
      margin-top: 0.55rem;
      padding-top: 0.5rem;
      border-top: 1px solid #EFECE6;
      font-size: 0.72rem;
      color: #525C68;
    }

    /* =========================================================================
       DARKROOM OPTICAL X-RAY MODAL (v2)
       ========================================================================= */
    .pxw-modal-backdrop {
      background: rgba(8, 12, 18, 0.76);
      backdrop-filter: blur(6px);
      padding: 1rem;
    }
    .pxw-modal {
      max-width: 1360px;
      border-radius: 14px;
      border: 1px solid #2A3441;
      background: #FAF9F6;
      box-shadow: 0 32px 80px -20px rgba(0, 0, 0, 0.65);
      overflow: hidden;
    }
    .pxw-modal-head {
      padding: 0.78rem 1.2rem;
      background: #FAF9F6;
      border-bottom: 1px solid #E5E1D8;
    }
    .pxw-modal-kicker {
      font-size: 0.69rem;
      color: #0F5C58;
      letter-spacing: 0.05em;
    }
    .pxw-modal-title {
      font-size: 1.15rem;
      font-weight: 600;
      color: #111827;
      letter-spacing: -0.015em;
    }
    .pxw-modal-body {
      grid-template-columns: minmax(0, 1.48fr) minmax(350px, 0.92fr);
      background: #FAF9F6;
    }
    .pxw-viewer-col {
      padding: 1rem 1.15rem 1.1rem;
      background: #F4F2EC;
      gap: 0.7rem;
    }

    /* Deep Obsidian Darkroom Stage */
    .pxw-stage {
      border-radius: 10px;
      background: radial-gradient(circle at 50% 48%, #15202D 0%, #0B1117 82%);
      border: 1px solid #24303F;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.04), 0 12px 28px -16px rgba(0, 0, 0, 0.45);
    }
    .pxw-stage::before,
    .pxw-stage::after {
      content: '';
      position: absolute;
      width: 14px;
      height: 14px;
      z-index: 6;
      pointer-events: none;
      border-color: rgba(45, 212, 191, 0.45);
      border-style: solid;
    }
    .pxw-stage::before {
      top: 10px;
      left: 10px;
      border-width: 1.5px 0 0 1.5px;
    }
    .pxw-stage::after {
      top: 10px;
      right: 10px;
      border-width: 1.5px 1.5px 0 0;
    }
    .pxw-stage[data-mode="xray"] .pxw-stage-img {
      filter: brightness(0.76) contrast(1.08) saturate(0.88);
    }
    .pxw-scan-xray-img {
      filter: brightness(0.74) contrast(1.1) saturate(0.82);
    }

    /* Precision Optical Pins with Hover Micro-Tooltip */
    .pxw-hotspot-pin {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      background: rgba(11, 17, 23, 0.9);
      border: 2px solid #2DD4BF;
      color: #F0FDFA !important;
      font-size: 0.72rem;
      font-weight: 700;
      box-shadow: 0 0 0 4px rgba(11, 17, 23, 0.55), 0 4px 12px rgba(0, 0, 0, 0.4);
      z-index: 16;
    }
    .pxw-hotspot-pin:hover {
      background: #0F5C58;
      border-color: #99F6E4;
      transform: translate(-50%, -50%) scale(1.15);
      z-index: 26;
    }
    .pxw-hotspot-pin[aria-pressed="true"] {
      background: #F59E0B !important;
      border-color: #FEF3C7 !important;
      color: #0B1117 !important;
      box-shadow: 0 0 0 5px rgba(245, 158, 11, 0.28), 0 0 0 1px rgba(245, 158, 11, 0.75);
      transform: translate(-50%, -50%) scale(1.14);
      z-index: 22;
    }
    .pxw-pin-hover-card {
      position: absolute;
      bottom: calc(100% + 9px);
      left: 50%;
      transform: translateX(-50%) translateY(3px);
      width: 176px;
      padding: 0.36rem;
      border-radius: 8px;
      background: rgba(11, 17, 23, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(45, 212, 191, 0.52);
      color: #F8FAFC;
      text-align: left;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.16s ease, transform 0.16s ease;
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55);
      z-index: 30;
    }
    .pxw-hotspot-pin:hover .pxw-pin-hover-card,
    .pxw-hotspot-pin:focus-visible .pxw-pin-hover-card {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    .pxw-hotspot-pin[aria-pressed="true"] .pxw-pin-hover-card {
      display: none;
    }
    .pxw-pin-hover-img {
      width: 100%;
      height: 74px;
      object-fit: cover;
      border-radius: 5px;
      display: block;
      margin-bottom: 0.32rem;
      background: #0F172A;
    }
    .pxw-pin-hover-title {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 0.72rem;
      font-weight: 600;
      line-height: 1.25;
      color: #F8FAFC;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pxw-pin-hover-meta {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.63rem;
      color: #5EEAD4;
      margin-top: 0.12rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Frosted Dark-Glass Focus Cutaway Callout */
    .pxw-cutaway-card {
      width: 152px;
      border-radius: 9px;
      background: rgba(11, 17, 23, 0.92);
      backdrop-filter: blur(10px);
      border: 1.5px solid rgba(45, 212, 191, 0.55);
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55);
      overflow: hidden;
      padding: 0;
    }
    .pxw-cutaway-card[aria-pressed="true"] {
      width: 168px;
      border-color: #F59E0B;
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.24), 0 18px 38px rgba(0, 0, 0, 0.65);
      z-index: 25;
    }
    .pxw-cutaway-card-img {
      height: 82px;
    }
    .pxw-cutaway-card[aria-pressed="true"] .pxw-cutaway-card-img {
      height: 92px;
    }
    .pxw-cutaway-card-bar {
      background: rgba(11, 17, 23, 0.96);
      padding: 0.26rem 0.44rem;
      border-top: 1px solid rgba(148, 163, 184, 0.18);
    }
    .pxw-cutaway-card-num {
      color: #F59E0B;
    }
    .pxw-cutaway-card-freq {
      color: #E2E8F0;
    }

    /* Luminous Scan Curtain Divider */
    .pxw-scan-divider {
      width: 2px;
      background: linear-gradient(180deg, rgba(34, 211, 238, 0.2), #22D3EE 20%, #22D3EE 80%, rgba(34, 211, 238, 0.2));
      box-shadow: 0 0 16px rgba(34, 211, 238, 0.75);
    }
    .pxw-scan-handle {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      background: rgba(11, 17, 23, 0.92);
      border: 2px solid #22D3EE;
      color: #ECFEFF !important;
      box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.18), 0 6px 18px rgba(0, 0, 0, 0.5);
    }
    .pxw-scan-tag {
      border-radius: 6px;
      background: rgba(11, 17, 23, 0.84);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(148, 163, 184, 0.24);
      font-size: 0.68rem;
      padding: 0.24rem 0.54rem;
    }
    .pxw-scan-tag-left {
      border-color: rgba(34, 211, 238, 0.45);
      color: #67E8F9;
    }

    /* Floating Bottom Stage HUD Cluster */
    .pxw-stage-hud {
      position: absolute;
      right: 12px;
      bottom: 12px;
      z-index: 24;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      flex-wrap: wrap;
      justify-content: flex-end;
    }
    .pxw-hud-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.34rem 0.68rem;
      border-radius: 7px;
      background: rgba(11, 17, 23, 0.86) !important;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(148, 163, 184, 0.32);
      color: #F1F5F9 !important;
      font-size: 0.72rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .pxw-hud-btn:hover {
      background: rgba(15, 92, 88, 0.92) !important;
      border-color: #2DD4BF;
      color: #FFFFFF !important;
    }
    .pxw-hud-btn[aria-pressed="true"] {
      background: rgba(15, 92, 88, 0.94) !important;
      border-color: #5EEAD4;
      color: #FFFFFF !important;
      font-weight: 600;
    }
    .pxw-hud-btn.is-amber[aria-pressed="true"] {
      background: rgba(200, 109, 31, 0.92) !important;
      border-color: #FDE68A;
      color: #FFFFFF !important;
    }

    /* Compact Single-Row Architectural Hotspot Rail */
    .pxw-hotspot-strip {
      gap: 0.38rem;
    }
    .pxw-strip-btn {
      border-radius: 8px;
      padding: 0.44rem 0.54rem;
      border: 1px solid #DDD8CE;
      background: #FFFFFF;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 0.14rem;
      transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;
    }
    .pxw-strip-btn:hover {
      border-color: #0F5C58;
      background: #F6FBF9;
    }
    .pxw-strip-btn[aria-pressed="true"] {
      background: #0B1117 !important;
      border-color: #0B1117 !important;
      color: #FFFFFF !important;
      box-shadow: 0 6px 16px -8px rgba(11, 17, 23, 0.45);
    }
    .pxw-strip-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.25rem;
      width: 100%;
    }
    .pxw-strip-num {
      font-size: 0.67rem;
      font-weight: 700;
      color: #0F5C58;
    }
    .pxw-strip-btn[aria-pressed="true"] .pxw-strip-num {
      color: #F59E0B !important;
    }
    .pxw-strip-freq {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.62rem;
      color: #64748B;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pxw-strip-btn[aria-pressed="true"] .pxw-strip-freq {
      color: #94A3B8 !important;
    }
    .pxw-strip-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: #1E293B;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }
    .pxw-strip-btn[aria-pressed="true"] .pxw-strip-label {
      color: #F8FAFC !important;
    }

    /* Upgraded Vernier Physical Wavelength Ruler */
    .pxw-wave-ruler {
      border-radius: 10px;
      border: 1px solid #DDD8CE;
      background: #FFFFFF;
      padding: 0.56rem 0.85rem 0.6rem;
    }
    .pxw-wave-title {
      color: #0F5C58;
      letter-spacing: 0.02em;
    }
    .pxw-wave-marker {
      border-radius: 5px;
      font-weight: 700;
    }
    .pxw-wave-marker[aria-pressed="true"] {
      background: #C86D1F !important;
      border-color: #C86D1F !important;
      color: #FFFFFF !important;
    }

    /* Keyboard Legend & Utility Bar */
    .pxw-util-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding-top: 0.55rem;
      border-top: 1px solid #E5E1D8;
    }
    .pxw-util-btn {
      border-radius: 6px;
      border: 1px solid #D8D3C9;
      background: #FFFFFF;
      color: #334155 !important;
      font-size: 0.74rem;
      padding: 0.34rem 0.62rem;
    }
    .pxw-util-btn:hover {
      border-color: #0F5C58;
      color: #0F5C58 !important;
    }
    .pxw-util-btn.is-saved {
      background: #FEF3C7 !important;
      border-color: #D97706 !important;
      color: #92400E !important;
      font-weight: 600;
    }
    .pxw-kbd-legend {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.67rem;
      color: #64748B;
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
    }
    .pxw-kbd-key {
      display: inline-block;
      padding: 0.06rem 0.32rem;
      border-radius: 4px;
      border: 1px solid #D5D0C6;
      background: #FFFFFF;
      color: #334155;
      font-size: 0.64rem;
      margin-right: 0.14rem;
    }

    /* Archival Warm Ivory Dossier Column */
    .pxw-dossier-col {
      background: #FCFBF9;
      border-left: 1px solid #E5E1D8;
      padding: 1.15rem 1.25rem 1.4rem;
      gap: 0.95rem;
    }
    .pxw-dossier-kicker {
      color: #0F5C58;
      font-size: 0.71rem;
      letter-spacing: 0.04em;
    }
    .pxw-dossier-name {
      font-size: 1.24rem;
      font-weight: 600;
      color: #111827;
      letter-spacing: -0.015em;
    }
    .pxw-closeup-box {
      border-radius: 10px;
      border: 1px solid #24303F;
      background: #0B1117;
      overflow: hidden;
    }
    .pxw-closeup-bar {
      background: #111923;
      border-bottom: 1px solid rgba(148, 163, 184, 0.18);
      padding: 0.48rem 0.72rem;
    }
    .pxw-closeup-label {
      color: #5EEAD4 !important;
      font-size: 0.72rem;
    }
    .pxw-closeup-zoom-btn {
      border-radius: 5px;
      background: rgba(255, 255, 255, 0.08) !important;
      border: 1px solid rgba(148, 163, 184, 0.34);
      color: #F8FAFC !important;
    }
    .pxw-closeup-zoom-btn:hover {
      background: #0F5C58 !important;
      border-color: #2DD4BF;
    }
    .pxw-closeup-tabs {
      border-radius: 5px;
      border: 1px solid rgba(148, 163, 184, 0.34);
      background: #1B2635 !important;
      overflow: hidden;
    }
    .pxw-closeup-tab {
      background: transparent !important;
      color: #E2E8F0 !important;
    }
    .pxw-closeup-tab + .pxw-closeup-tab {
      border-left: 1px solid rgba(148, 163, 184, 0.28);
    }
    .pxw-closeup-tab:hover {
      background: rgba(255, 255, 255, 0.12) !important;
      color: #FFFFFF !important;
    }
    .pxw-closeup-tab[aria-pressed="true"] {
      background: #0F5C58 !important;
      color: #FFFFFF !important;
    }
    .pxw-closeup-caption {
      background: #111923;
      color: #94A3B8;
      border-top: 1px solid rgba(148, 163, 184, 0.16);
      font-size: 0.73rem;
      padding: 0.52rem 0.72rem;
    }
    .pxw-spec-dl {
      border-radius: 9px;
      border: 1px solid #E5E1D8;
      background: #FFFFFF;
      padding: 0.72rem 0.85rem;
      gap: 0.65rem 0.9rem;
    }
    .pxw-spec-dl dt {
      font-size: 0.68rem;
      color: #64748B;
      letter-spacing: 0.04em;
    }
    .pxw-spec-dl dd {
      font-size: 0.81rem;
      color: #111827;
      font-weight: 600;
    }
    .pxw-prose-block {
      border-left: none !important;
      padding-left: 0 !important;
      padding-top: 0.75rem;
      border-top: 1px solid #EAE6DC;
    }
    .pxw-prose-block h4 {
      font-size: 0.8rem;
      font-weight: 700;
      color: #0F5C58;
      letter-spacing: 0.02em;
      margin: 0 0 0.34rem;
    }
    .pxw-prose-block p {
      font-size: 0.84rem;
      line-height: 1.68;
      color: #334155;
      margin: 0;
    }
    .pxw-related-box {
      border-radius: 10px;
      border: 1px solid #E5E1D8;
      background: #FFFFFF;
      padding: 0.78rem 0.85rem;
    }
    .pxw-link-btn {
      border-radius: 7px;
      border: 1px solid #DDD8CE;
      background: #FAF9F6;
      color: #0F5C58 !important;
    }
    .pxw-link-btn:hover {
      background: #0F5C58 !important;
      border-color: #0F5C58 !important;
      color: #FFFFFF !important;
    }

    /* Link Sandbox Live Obsidian Propagation Diagram */
    .pxw-link-diagram-wrap {
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #24303F;
      background: #0B1117;
      box-shadow: 0 12px 26px -16px rgba(11, 17, 23, 0.55);
    }
    .pxw-link-svg {
      display: block;
      width: 100%;
      height: auto;
    }
    .pxw-link-panel,
    .pxw-link-readout,
    .pxw-tour-card,
    .pxw-tour-intro,
    .pxw-roadmap-banner,
    .pxw-matrix-box,
    .pxw-compare-col,
    .pxw-compare-controls,
    .pxw-detective-bar,
    .pxw-detective-panel,
    .pxw-nb-hero,
    .pxw-nb-domain-card,
    .pxw-nb-bm-card {
      border-radius: 12px;
      border-color: #E5E1D8;
    }
    .pxw-link-preset-btn,
    .pxw-ob-btn,
    .pxw-link-kpi {
      border-radius: 8px;
    }
    .pxw-link-preset-btn[aria-pressed="true"],
    .pxw-ob-btn[aria-pressed="true"] {
      background: #0F5C58 !important;
      border-color: #0F5C58 !important;
      color: #FFFFFF !important;
    }

    /* Tours Per-Route Progress Bar */
    .pxw-tour-card {
      background: #FFFFFF;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .pxw-tour-card:hover {
      transform: translateY(-2px);
      border-color: #0F5C58;
      box-shadow: 0 14px 28px -18px rgba(15, 23, 42, 0.22);
    }
    .pxw-tour-stop-mini {
      border-radius: 7px;
      overflow: hidden;
      transition: transform 0.16s ease, border-color 0.16s ease;
    }
    .pxw-tour-stop-mini:hover {
      transform: translateY(-2px);
      border-color: #0F5C58;
    }
    .pxw-tour-prog-wrap {
      display: flex;
      flex-direction: column;
      gap: 0.28rem;
      margin-top: 0.15rem;
    }
    .pxw-tour-prog-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.71rem;
      color: #525C68;
      font-variant-numeric: tabular-nums;
    }
    .pxw-tour-prog-track {
      height: 5px;
      border-radius: 999px;
      background: #EAE6DC;
      overflow: hidden;
    }
    .pxw-tour-prog-fill {
      height: 100%;
      border-radius: 999px;
      background: #0F5C58;
      transition: width 0.28s ease;
    }
    .pxw-tour-prog-fill.is-complete {
      background: #C86D1F;
    }

    @media (max-width: 960px) {
      .pxw-spotlight {
        grid-template-columns: 1fr;
      }
      .pxw-spotlight-stage {
        border-right: none;
        border-bottom: 1px solid rgba(148, 163, 184, 0.18);
        min-height: 220px;
      }
      .pxw-spotlight-switcher {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .pxw-modal-backdrop {
        padding: 0.45rem;
      }
      .pxw-modal-body {
        grid-template-columns: 1fr;
      }
      .pxw-dossier-col {
        border-left: none;
        border-top: 1px solid #E5E1D8;
      }
      .pxw-kbd-legend {
        display: none;
      }
      .pxw-subnav-tab[aria-pressed="true"]::after {
        display: none;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .pxw-card, .pxw-card-img, .pxw-card-xray, .pxw-stage-img, .pxw-stage-wireframe, .pxw-hotspot-pin, .pxw-lightbox-img, .pxw-spotlight-img, .pxw-tour-card, .pxw-tour-stop-mini {
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

function initPlatformXRayWing() {
  const main = document.querySelector('#antenna-museum main');
  const filtersEl = document.getElementById('filters');
  const collectionEl = document.getElementById('collection');
  const heroSection = main?.querySelector('section');
  const nav = document.querySelector('#antenna-museum header nav');
  if (!main || !filtersEl || !collectionEl || !heroSection) return false;
  if (document.getElementById('platform-xray-wing')) return true;

  injectStyles();

  const progress = getPlatformProgress();
  const closeupProgress = getCloseupRenderProgress(LIVE_PLATFORMS);
  const domainCounts = getDomainCounts();
  const domainMap = Object.fromEntries(PLATFORM_DOMAINS.map((d) => [d.id, d]));
  const platformById = Object.fromEntries(LIVE_PLATFORMS.map((p) => [p.id, p]));
  const exhibitPlatformIndex = buildExhibitPlatformIndex(LIVE_PLATFORMS);
  const storage = typeof window !== 'undefined' ? window.localStorage : null;
  const initialLink = parsePlatformDeepLink(location.hash);

  const defaultLinkScenario = CURATED_LINK_SCENARIOS[0];

  const state = {
    activeWing: initialLink.isPlatforms ? 'platforms' : 'principles',
    wingMode: 'gallery', // 'gallery' | 'tours' | 'spectrum' | 'compare' | 'link' | 'detective' | 'notebook'
    domainId: 'all',
    query: '',
    spotlightIdx: 0,
    galleryOnlyUnvisited: false,
    // Feature 2: Modal X-Ray scanner + embedded cutaway portholes + closeup lightbox loupe
    openPlatformId: null,
    activeHotspotId: null,
    viewMode: initialLink.viewMode || 'xray', // 'exterior' | 'scan' | 'xray'
    scanSplit: 56,
    stageCutawayMode: 'focus', // 'focus' | 'all' | 'off' — default 'focus' keeps device unobstructed
    showStageCutaways: true,
    showBeamOverlay: false, // Upgrade 4: Beam coverage & blind-spot SVG overlay
    closeupMode: 'photo', // 'photo' | 'schematic'
    scanAnimFrame: null,
    lightbox: null, // null | { image, titleZh, captionZh, kicker, zoom, originX, originY }
    showCatalog35: false,
    // Upgrade 1: Curated Guided Tours
    activeTourId: null,
    activeTourStopIdx: 0,
    // Feature 3A: Spectrum horizontal explorer
    spectrumBand: 'all',
    spectrumPol: 'all',
    spectrumDomain: 'all',
    spectrumQuery: '',
    // Feature 3B: Side-by-side platform comparator
    compareA: 'P04',
    compareB: 'P21',
    compareViewMode: 'xray',
    // Upgrade 3: Cross-platform Link Budget & Attenuation Sandbox
    linkScenarioId: defaultLinkScenario.id,
    linkTxPlatformId: defaultLinkScenario.txPlatformId,
    linkTxHotspotId: defaultLinkScenario.txHotspotId,
    linkRxPlatformId: defaultLinkScenario.rxPlatformId,
    linkRxHotspotId: defaultLinkScenario.rxHotspotId,
    linkFreqMHz: defaultLinkScenario.freqMHz,
    linkDistanceKm: defaultLinkScenario.distanceKm,
    linkTxPowerDbm: defaultLinkScenario.txPowerDbm,
    linkObstacleId: defaultLinkScenario.obstacleId,
    linkRxSensitivityDbm: defaultLinkScenario.rxSensitivityDbm,
    // Feature 4: Antenna Detective challenge
    detectiveDomain: 'all',
    detectiveDeck: [],
    detectiveIdx: 0,
    detectiveScore: 0,
    detectiveStreak: 0,
    detectiveMaxStreak: 0,
    detectiveHintOpen: false,
    detectiveCurrentGuess: null,
    detectiveHistory: [],
    detectiveFinished: false,
    detectiveStats: loadDetectiveStats(storage),
    // Upgrade 5: Personal Exploration Atlas & Field Study Notebook
    notebook: loadFieldNotebook(storage),
  };

  function recordExploration(platformId, hotspotId) {
    const next = markHotspotExplored(state.notebook, platformId, hotspotId);
    if (next !== state.notebook) {
      state.notebook = next;
      saveFieldNotebook(storage, state.notebook);
    }
  }

  function applyLinkScenario(scenarioId) {
    const sc = CURATED_LINK_SCENARIOS.find((s) => s.id === scenarioId);
    if (!sc) return;
    state.linkScenarioId = sc.id;
    state.linkTxPlatformId = sc.txPlatformId;
    state.linkTxHotspotId = sc.txHotspotId;
    state.linkRxPlatformId = sc.rxPlatformId;
    state.linkRxHotspotId = sc.rxHotspotId;
    state.linkFreqMHz = sc.freqMHz;
    state.linkDistanceKm = sc.distanceKm;
    state.linkTxPowerDbm = sc.txPowerDbm;
    state.linkObstacleId = sc.obstacleId;
    state.linkRxSensitivityDbm = sc.rxSensitivityDbm;
  }

  function normalizeRfFreqMHz(rawMHz) {
    const f = Number(rawMHz);
    if (!Number.isFinite(f) || f <= 0) return 2450;
    // Cap optical links cleanly into E-band RF sandbox range
    if (f > 80000) return 28000;
    if (f < 0.01) return 0.01;
    return f < 10 ? Math.round(f * 1000) / 1000 : Math.round(f);
  }

  function sendHotspotToLinkSandbox(platform, hotspot) {
    if (!platform || !hotspot) return;
    const scale = computeWavelengthScale(platform);
    const waveItem = scale?.items?.find((it) => it.hotspotId === hotspot.id);
    const rxPlatId = platform.id === 'P04' ? 'P02' : 'P04';
    const rxPlat = platformById[rxPlatId] || LIVE_PLATFORMS[0];
    state.linkScenarioId = 'custom';
    state.linkTxPlatformId = platform.id;
    state.linkTxHotspotId = hotspot.id;
    state.linkRxPlatformId = rxPlat.id;
    state.linkRxHotspotId = rxPlat.hotspots[0].id;
    state.linkFreqMHz = normalizeRfFreqMHz(waveItem?.isOptical ? 28000 : waveItem?.primaryMHz);
    state.linkDistanceKm = state.linkFreqMHz > 10000 ? 0.5 : state.linkFreqMHz < 300 ? 15 : 1.0;
    state.linkTxPowerDbm = 26;
    state.linkObstacleId = 'los';
    state.linkRxSensitivityDbm = -100;
    closeModals();
    setWing('platforms');
    setWingMode('link');
  }

  function startTour(tourId, stopIdx = 0) {
    const tour = CURATED_TOURS.find((t) => t.id === tourId);
    if (!tour) return;
    const stops = resolveTourStops(tour, LIVE_PLATFORMS);
    if (stops.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(stops.length - 1, stopIdx));
    state.activeTourId = tour.id;
    state.activeTourStopIdx = clampedIdx;
    const stop = stops[clampedIdx];
    openPlatform(stop.platform.id, stop.hotspot.id, { viewMode: 'scan', keepTour: true });
  }

  function startDetectiveRun(nextDomain = state.detectiveDomain) {
    state.detectiveDomain = nextDomain;
    state.detectiveDeck = createDetectiveDeck(LIVE_PLATFORMS, {
      domainId: nextDomain,
      count: 5,
    });
    state.detectiveIdx = 0;
    state.detectiveScore = 0;
    state.detectiveStreak = 0;
    state.detectiveMaxStreak = 0;
    state.detectiveHintOpen = false;
    state.detectiveCurrentGuess = null;
    state.detectiveHistory = [];
    state.detectiveFinished = false;
  }

  // 1. Add clean single-line nav jump link to header nav (preserving Top Bar Contract)
  if (nav && !document.getElementById('pxw-nav-link')) {
    const navBtn = document.createElement('button');
    navBtn.id = 'pxw-nav-link';
    navBtn.type = 'button';
    navBtn.className = 'hidden cursor-pointer hover:text-teal-800 sm:block whitespace-nowrap';
    navBtn.textContent = '平台透视';
    navBtn.addEventListener('click', () => {
      setWing('platforms');
      document.getElementById('platform-xray-wing')?.scrollIntoView({ behavior: 'smooth' });
    });
    const firstBtn = nav.querySelector('button');
    if (firstBtn && firstBtn.nextSibling) {
      nav.insertBefore(navBtn, firstBtn.nextSibling);
    } else {
      nav.prepend(navBtn);
    }
    const existingNavBtns = nav.querySelectorAll('button');
    existingNavBtns.forEach((btn) => {
      if (btn.id === 'pxw-nav-link') return;
      if (btn.textContent === '馆藏标本' || btn.textContent === '多维筛选') {
        btn.addEventListener('click', () => setWing('principles'));
      }
    });
  }

  // 2. Inject Hero Wing Switcher Bar inside the hero section
  const switcherWrap = document.createElement('div');
  switcherWrap.className = 'pxw-wing-switcher';
  switcherWrap.innerHTML = `
    <div class="pxw-seg-group" role="group" aria-label="馆藏浏览维度">
      <button type="button" class="pxw-seg-btn" data-wing="principles" aria-pressed="true">
        按电磁原理分类
        <span class="pxw-seg-count">223 款</span>
      </button>
      <button type="button" class="pxw-seg-btn" data-wing="platforms" aria-pressed="false">
        搭载平台透视馆
        <span class="pxw-seg-count">${progress.liveCount} / ${progress.totalCount} 平台</span>
      </button>
    </div>
    <div class="pxw-hint-meta">
      悬停整机查看剖面透视 · 支持策展路线、X-Ray 扫描、波束覆盖、链路沙盘与个人探索图鉴
    </div>
  `;
  heroSection.appendChild(switcherWrap);

  switcherWrap.querySelectorAll('[data-wing]').forEach((btn) => {
    btn.addEventListener('click', () => setWing(btn.dataset.wing));
  });

  // 3. Create the Platform X-Ray Section right inside <main>
  const wingSection = document.createElement('section');
  wingSection.id = 'platform-xray-wing';
  wingSection.className = 'pxw-section';
  wingSection.setAttribute('aria-label', '搭载平台透视馆');
  wingSection.hidden = true;
  main.appendChild(wingSection);

  // Modal & Lightbox hosts attached to body
  const modalHost = document.createElement('div');
  modalHost.id = 'pxw-modal-host';
  document.body.appendChild(modalHost);

  const lightboxHost = document.createElement('div');
  lightboxHost.id = 'pxw-lightbox-host';
  document.body.appendChild(lightboxHost);

  function syncDeepLinkHash() {
    if (state.activeWing !== 'platforms') return;
    const nextHash = buildPlatformDeepLink({
      platformId: state.openPlatformId,
      hotspotId: state.activeHotspotId,
      viewMode: state.viewMode,
    });
    if (location.hash !== nextHash) {
      try {
        history.replaceState(null, '', nextHash);
      } catch {
        // Ignore restricted history contexts
      }
    }
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      // Ignore copy failure in headless environments
    }
    document.body.removeChild(ta);
  }

  function setWing(nextWing, { syncHash = true } = {}) {
    state.activeWing = nextWing === 'platforms' ? 'platforms' : 'principles';
    const isPlatforms = state.activeWing === 'platforms';
    filtersEl.hidden = isPlatforms;
    collectionEl.hidden = isPlatforms;
    wingSection.hidden = !isPlatforms;

    switcherWrap.querySelectorAll('[data-wing]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.wing === state.activeWing));
    });

    if (isPlatforms) {
      renderWing();
      if (syncHash) syncDeepLinkHash();
    }
  }

  function setWingMode(nextMode) {
    state.wingMode = nextMode;
    if (nextMode === 'detective' && state.detectiveDeck.length === 0) {
      startDetectiveRun(state.detectiveDomain);
    }
    renderWing();
  }

  function openPlatform(
    platformId,
    hotspotId = null,
    { viewMode = null, syncHash = true, keepTour = false } = {}
  ) {
    const p = platformById[platformId];
    if (!p) return;
    if (!keepTour) {
      state.activeTourId = null;
      state.activeTourStopIdx = 0;
    }
    const isNewPlatform = state.openPlatformId !== p.id;
    state.openPlatformId = p.id;
    const resolvedHotspot = findHotspot(p, hotspotId);
    state.activeHotspotId = resolvedHotspot?.id || null;
    recordExploration(p.id, state.activeHotspotId);
    if (isNewPlatform) {
      state.scanSplit = 56;
    }
    if (viewMode && ['exterior', 'scan', 'xray'].includes(viewMode)) {
      state.viewMode = viewMode;
    } else if (!['exterior', 'scan', 'xray'].includes(state.viewMode)) {
      state.viewMode = 'xray';
    }
    state.showCatalog35 = false;
    state.lightbox = null;
    if (syncHash) syncDeepLinkHash();
    renderModals();
    renderLightbox();
    if (state.activeWing === 'platforms' && state.wingMode === 'notebook') {
      renderWing();
    }
  }

  function openLightbox({ image, titleZh, captionZh, kicker }) {
    if (!image) return;
    state.lightbox = {
      image,
      titleZh: titleZh || '硬件三维剖面特写',
      captionZh: captionZh || '',
      kicker: kicker || '',
      zoom: 1,
      originX: 50,
      originY: 50,
    };
    renderLightbox();
  }

  function closeLightbox() {
    state.lightbox = null;
    renderLightbox();
  }

  function closeModals({ syncHash = true } = {}) {
    state.openPlatformId = null;
    state.activeTourId = null;
    state.activeTourStopIdx = 0;
    state.showCatalog35 = false;
    state.lightbox = null;
    if (syncHash) syncDeepLinkHash();
    renderModals();
    renderLightbox();
    if (state.activeWing === 'platforms') {
      renderWing();
    }
  }

  function renderSubnavBar() {
    const nbProg = computeExplorationProgress(state.notebook, LIVE_PLATFORMS, PLATFORM_DOMAINS);
    return `
      <div class="pxw-subnav-bar">
        <div class="pxw-subnav-tabs" role="group" aria-label="平台透视馆工作区切换">
          <button type="button" class="pxw-subnav-tab" data-wing-mode="gallery" aria-pressed="${state.wingMode === 'gallery'}">
            平台总览
            <span class="pxw-subnav-tab-count">${progress.liveCount}</span>
          </button>
          <button type="button" class="pxw-subnav-tab" data-wing-mode="tours" aria-pressed="${state.wingMode === 'tours'}">
            策展路线
            <span class="pxw-subnav-tab-count">${CURATED_TOURS.length}</span>
          </button>
          <button type="button" class="pxw-subnav-tab" data-wing-mode="spectrum" aria-pressed="${state.wingMode === 'spectrum'}">
            频谱透视
            <span class="pxw-subnav-tab-count">240</span>
          </button>
          <button type="button" class="pxw-subnav-tab" data-wing-mode="compare" aria-pressed="${state.wingMode === 'compare'}">
            双平台对比
          </button>
          <button type="button" class="pxw-subnav-tab" data-wing-mode="link" aria-pressed="${state.wingMode === 'link'}">
            链路沙盘
          </button>
          <button type="button" class="pxw-subnav-tab" data-wing-mode="detective" aria-pressed="${state.wingMode === 'detective'}">
            天线侦探
          </button>
          <button type="button" class="pxw-subnav-tab" data-wing-mode="notebook" aria-pressed="${state.wingMode === 'notebook'}">
            探索图鉴
            <span class="pxw-subnav-tab-count">${nbProg.visitedPlatformsCount}/${nbProg.totalPlatforms}</span>
          </button>
        </div>
        <div class="pxw-toolbar-actions">
          <button type="button" class="pxw-btn" data-open-catalog35>
            ${progress.totalCount} 平台全谱系名录
          </button>
        </div>
      </div>
    `;
  }

  function renderRoadmapFooter() {
    return `
      <div class="pxw-roadmap-banner">
        <div>
          <p class="pxw-roadmap-title">${
            progress.remainingCount === 0
              ? `7 大军民应用领域 · ${progress.totalCount} 座搭载平台全谱系已全部上线（${progress.liveCount} / ${progress.totalCount} 座 · ${progress.liveCount * 5} 处天线热点）`
              : `7 大军民应用领域 · ${progress.totalCount} 座搭载平台扩建中（已上线 ${progress.liveCount} / ${progress.totalCount} 座 · ${progress.liveCount * 5} 处天线热点）`
          }</p>
          <p class="pxw-roadmap-sub">${
            progress.remainingCount === 0
              ? closeupProgress.renderedHotspots >= closeupProgress.totalHotspots
                ? `实物三维特写全面收官：共上线 ${closeupProgress.totalUniqueAssets} 张高精度实物剖面（涵盖 ${closeupProgress.renderedKinds} 类核心天线家族 + ${closeupProgress.platformSpecificOverrides} 处跨平台定制造型，覆盖 ${closeupProgress.renderedHotspots} / ${closeupProgress.totalHotspots} 处热点 · ${closeupProgress.coveredPlatforms} / ${closeupProgress.totalPlatforms} 座平台），点击任意热点可在特写框内一键切换「实物渲染 / 原理框图」或放大镜精览。`
                : `实物三维特写升级进行中：已完成 ${closeupProgress.renderedKinds} 大高频核心天线家族实物渲染（覆盖 ${closeupProgress.renderedHotspots} / ${closeupProgress.totalHotspots} 处热点 · ${closeupProgress.coveredPlatforms} / ${closeupProgress.totalPlatforms} 座平台）。`
              : `剩余 ${progress.remainingCount} 座新增常见平台即将补全，建齐后统一升级实物级天线特写渲染。`
          }</p>
        </div>
        <button type="button" class="pxw-btn" data-open-catalog35>查看全部 ${progress.totalCount} 平台全谱系名录</button>
      </div>
    `;
  }

  function renderSpotlightShowcase() {
    const featuredList = getFeaturedSpotlightPlatforms(LIVE_PLATFORMS);
    if (featuredList.length === 0) return '';
    const safeIdx = ((state.spotlightIdx % featuredList.length) + featuredList.length) % featuredList.length;
    const item = featuredList[safeIdx];
    const p = item.platform;
    const domain = domainMap[p.domainId];

    const heroPinsHtml = p.hotspots
      .map((h) => {
        const shortFreq = formatShortFreqChip(h.freqBand);
        return `
          <button
            type="button"
            class="pxw-spotlight-pin"
            style="left:${h.x}%;top:${h.y}%"
            data-open-platform="${p.id}"
            data-open-hotspot="${h.id}"
            aria-label="直接透视 ${escapeHtml(p.nameZh)} 热点 0${h.index}：${escapeHtml(h.antennaName)}"
          >
            ${h.index}
            <span class="pxw-spotlight-pin-tip">0${h.index} · ${escapeHtml(h.antennaName)} · ${escapeHtml(shortFreq)}</span>
          </button>
        `;
      })
      .join('');

    const switcherHtml = featuredList
      .map((entry, idx) => {
        const shortTitle =
          entry.shortLabelZh || entry.platform.nameZh.replace(/（.*?）/g, '').slice(0, 5);
        return `
          <button
            type="button"
            class="pxw-spotlight-dot"
            data-spotlight-idx="${idx}"
            aria-pressed="${idx === safeIdx}"
            title="切换主推展品：${entry.platform.id} ${escapeHtml(entry.platform.nameZh)}"
          >
            <span>${entry.platform.id}</span>
            <span class="pxw-spotlight-dot-sub">${escapeHtml(shortTitle)}</span>
          </button>
        `;
      })
      .join('');

    const freqSummary = p.hotspots
      .slice(0, 3)
      .map((h) => formatShortFreqChip(h.freqBand))
      .filter(Boolean)
      .join(' · ');

    return `
      <section class="pxw-spotlight" data-testid="exhibition-spotlight" aria-label="馆长精选代表平台">
        <div class="pxw-spotlight-stage">
          <img
            src="${escapeHtml(p.image)}"
            alt="${escapeHtml(p.nameZh)} 精选透视展品"
            class="pxw-spotlight-img"
            referrerpolicy="no-referrer"
          />
          <div class="pxw-spotlight-wire" aria-hidden="true">${renderPlatformWireframeSvg(p)}</div>
          ${heroPinsHtml}
          <span class="pxw-spotlight-stage-cap">点击图中编号 1–5 直接进入对应天线剖面 · ${p.id}</span>
        </div>
        <div class="pxw-spotlight-placard">
          <div>
            <div class="pxw-spotlight-kicker">CURATORIAL SPOTLIGHT · ${p.id} · ${escapeHtml(item.kickerZh)} · ${escapeHtml(domain?.nameZh || '')}</div>
            <h2 class="pxw-spotlight-title">${escapeHtml(p.nameZh)}</h2>
            <p class="pxw-spotlight-en">${escapeHtml(p.nameEn)}</p>
            <p class="pxw-spotlight-note">${escapeHtml(item.headlineZh)}</p>
            <div class="pxw-spotlight-specs">
              <span><strong>${p.hotspots.length}</strong> 处隐藏天线剖面</span>
              <span>典型频段 <strong>${escapeHtml(freqSummary)}</strong></span>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.8rem">
            <div class="pxw-spotlight-actions">
              <button type="button" class="pxw-btn pxw-btn-primary" data-open-platform="${p.id}">
                进入全机剖面透视 →
              </button>
              <button type="button" class="pxw-spotlight-btn-ghost" data-open-platform="${p.id}" data-open-view="scan">
                启动 X-Ray 扫描
              </button>
            </div>
            <div class="pxw-spotlight-rail">
              <div class="pxw-spotlight-switcher" role="group" aria-label="切换精选代表平台">
                ${switcherHtml}
              </div>
              <div class="pxw-spotlight-quicklinks">
                <span>快捷入口：</span>
                <div style="display:flex;flex-wrap:wrap;gap:0.75rem">
                  <button type="button" class="pxw-spotlight-qlink" data-wing-mode="tours">6 条策展路线 →</button>
                  <button type="button" class="pxw-spotlight-qlink" data-wing-mode="link">链路衰减沙盘 →</button>
                  <button type="button" class="pxw-spotlight-qlink" data-wing-mode="detective">天线侦探挑战 →</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderGalleryView() {
    const visitedSet = new Set(state.notebook.visitedPlatforms || []);
    const baseFiltered = filterPlatforms(LIVE_PLATFORMS, {
      domainId: state.domainId,
      query: state.query,
    }).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));

    const filtered = state.galleryOnlyUnvisited
      ? baseFiltered.filter((p) => !visitedSet.has(p.id))
      : baseFiltered;

    const showSpotlight = state.domainId === 'all' && !state.query.trim() && !state.galleryOnlyUnvisited;
    const unvisitedTotal = LIVE_PLATFORMS.length - visitedSet.size;

    const domainButtonsHtml = [
      `<button type="button" class="pxw-domain-btn" data-domain="all" aria-pressed="${state.domainId === 'all'}">全部 (${progress.liveCount})</button>`,
      ...PLATFORM_DOMAINS.map((d) => {
        const c = domainCounts[d.id] || { live: 0, total: 0 };
        const isActive = state.domainId === d.id;
        return `
          <button
            type="button"
            class="pxw-domain-btn"
            data-domain="${d.id}"
            aria-pressed="${isActive}"
            data-empty="${c.live === 0}"
            title="${escapeHtml(d.summary)}"
          >
            <span class="pxw-domain-code">${d.code}</span>${escapeHtml(d.nameZh)} (${c.live})
          </button>
        `;
      }),
    ].join('');

    const cardsHtml =
      filtered.length === 0
        ? `
          <div class="pxw-empty">
            <p style="font-size:0.88rem;color:#475569;margin:0">
              ${state.galleryOnlyUnvisited && unvisitedTotal === 0 ? '太棒了！全部 48 座搭载平台都已完成透视探索。' : '当前检索条件下暂无匹配的已上线搭载平台。'}
            </p>
            <div style="margin-top:0.9rem;display:flex;justify-content:center;gap:0.6rem;flex-wrap:wrap">
              <button type="button" class="pxw-btn pxw-btn-primary" data-reset-filters>查看全部 ${progress.liveCount} 个已上线平台</button>
              <button type="button" class="pxw-btn" data-open-catalog35>打开 ${progress.totalCount} 平台全谱系名录</button>
            </div>
          </div>
        `
        : `
          <div class="pxw-grid" data-testid="platform-xray-grid">
            ${filtered
              .map((p) => {
                const domain = domainMap[p.domainId];
                const isVisited = visitedSet.has(p.id);
                const pinsHtml = p.hotspots
                  .map(
                    (h) => `
                      <span class="pxw-card-xray-pin" style="left:${h.x}%;top:${h.y}%" aria-hidden="true">${h.index}</span>
                    `
                  )
                  .join('');
                const topZones = p.hotspots
                  .slice(0, 3)
                  .map((h) => h.zoneName)
                  .join(' · ');

                return `
                  <button
                    type="button"
                    class="pxw-card"
                    data-open-platform="${p.id}"
                    aria-label="打开 ${escapeHtml(p.nameZh)} 天线剖面透视（含 ${p.hotspots.length} 处天线热点）"
                  >
                    <div class="pxw-card-stage">
                      <img
                        src="${escapeHtml(p.image)}"
                        alt="${escapeHtml(p.nameZh)} 整机模型图"
                        class="pxw-card-img"
                        loading="lazy"
                        referrerpolicy="no-referrer"
                      />
                      <div class="pxw-card-xray">
                        ${renderPlatformWireframeSvg(p)}
                        ${pinsHtml}
                        <span class="pxw-card-xray-caption">剖面透视 · ${p.hotspots.length} 处天线</span>
                      </div>
                    </div>
                    <div class="pxw-card-body">
                      <div class="pxw-card-meta-row">
                        <div class="pxw-card-meta">${p.id} · ${escapeHtml(domain?.nameZh || p.domainId)} · ${p.hotspots.length} 处</div>
                        ${isVisited ? '<span class="pxw-card-visited">已透视 ✓</span>' : ''}
                      </div>
                      <h2 class="pxw-card-title">${escapeHtml(p.nameZh)}</h2>
                      <p class="pxw-card-en">${escapeHtml(p.nameEn)}</p>
                      <p class="pxw-card-summary">${escapeHtml(p.summary)}</p>
                      <div class="pxw-card-zones">${escapeHtml(topZones)} 等</div>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        `;

    return `
      ${showSpotlight ? renderSpotlightShowcase() : ''}
      <div class="pxw-toolbar">
        <div class="pxw-toolbar-row">
          <div class="pxw-search-wrap">
            <svg class="pxw-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="search"
              class="pxw-search-input"
              data-pxw-search
              value="${escapeHtml(state.query)}"
              placeholder="搜索 48 座平台、隐藏天线名称或工作频段…"
              aria-label="搜索搭载平台与隐藏天线"
            />
          </div>
          <div class="pxw-toolbar-actions">
            <button
              type="button"
              class="pxw-filter-toggle"
              data-toggle-unvisited
              aria-pressed="${state.galleryOnlyUnvisited}"
            >
              仅看未探索 (${unvisitedTotal})
            </button>
            ${
              state.domainId !== 'all' || state.query.trim() || state.galleryOnlyUnvisited
                ? `<button type="button" class="pxw-btn" data-reset-filters>重置</button>`
                : ''
            }
            <span class="pxw-hint-meta">显示 ${filtered.length} / ${progress.liveCount}</span>
          </div>
        </div>
        <div class="pxw-domains" role="group" aria-label="按应用领域筛选搭载平台">
          ${domainButtonsHtml}
        </div>
      </div>
      ${cardsHtml}
    `;
  }

  function renderSpectrumView() {
    const bandCounts = getSpectrumBandCounts(LIVE_PLATFORMS, {
      polId: state.spectrumPol,
      domainId: state.spectrumDomain,
      query: state.spectrumQuery,
    });
    const matches = querySpectrumHotspots(LIVE_PLATFORMS, {
      bandId: state.spectrumBand,
      polId: state.spectrumPol,
      domainId: state.spectrumDomain,
      query: state.spectrumQuery,
    });

    const bandButtonsHtml = SPECTRUM_BANDS.map(
      (b) => `
        <button
          type="button"
          class="pxw-domain-btn"
          data-spectrum-band="${b.id}"
          aria-pressed="${state.spectrumBand === b.id}"
          title="${escapeHtml(b.label)}"
        >
          ${escapeHtml(b.shortLabel)} <span class="pxw-domain-code">(${bandCounts[b.id] ?? 0})</span>
        </button>
      `
    ).join('');

    const polButtonsHtml = POLARIZATION_FILTERS.map(
      (p) => `
        <button
          type="button"
          class="pxw-domain-btn"
          data-spectrum-pol="${p.id}"
          aria-pressed="${state.spectrumPol === p.id}"
        >
          ${escapeHtml(p.label)}
        </button>
      `
    ).join('');

    const domainOptionsHtml = [
      `<option value="all"${state.spectrumDomain === 'all' ? ' selected' : ''}>全部 7 大领域</option>`,
      ...PLATFORM_DOMAINS.map(
        (d) =>
          `<option value="${d.id}"${state.spectrumDomain === d.id ? ' selected' : ''}>${d.code} · ${escapeHtml(d.nameZh)}</option>`
      ),
    ].join('');

    const cardsHtml =
      matches.length === 0
        ? `
          <div class="pxw-empty">
            <p style="font-size:0.88rem;color:#475569;margin:0">当前频段与极化组合下暂无匹配的天线热点。</p>
            <div style="margin-top:0.9rem">
              <button type="button" class="pxw-btn pxw-btn-primary" data-reset-spectrum>重置频谱筛选</button>
            </div>
          </div>
        `
        : `
          <div class="pxw-spectrum-grid" data-testid="spectrum-hotspot-grid">
            ${matches
              .map(({ platform, hotspot }) => {
                const closeup = getAntennaCloseupRender(hotspot.schematicKind, hotspot.id);
                const freqShort = String(hotspot.freqBand || '').split('（')[0].trim();
                const polShort = String(hotspot.polarization || '').split('（')[0].trim();
                return `
                  <button
                    type="button"
                    class="pxw-spectrum-card"
                    data-open-platform="${platform.id}"
                    data-open-hotspot="${hotspot.id}"
                    aria-label="打开 ${escapeHtml(platform.nameZh)} 的 ${escapeHtml(hotspot.antennaName)}"
                  >
                    <div class="pxw-spectrum-thumb">
                      ${
                        closeup
                          ? `<img src="${escapeHtml(closeup.image)}" alt="${escapeHtml(closeup.titleZh)}" loading="lazy" referrerpolicy="no-referrer" />`
                          : renderAntennaCloseupSvg(hotspot.schematicKind)
                      }
                    </div>
                    <div class="pxw-spectrum-body">
                      <div class="pxw-spectrum-kicker">${platform.id} · ${escapeHtml(platform.nameZh)} · 位置 0${hotspot.index}</div>
                      <h3 class="pxw-spectrum-title">${escapeHtml(hotspot.antennaName)}</h3>
                      <p class="pxw-spectrum-meta">${escapeHtml(freqShort || hotspot.freqBand)} · ${escapeHtml(polShort || hotspot.polarization)}</p>
                      <div class="pxw-spectrum-foot">
                        <span>${escapeHtml(hotspot.antennaType)}</span>
                        <span class="pxw-spectrum-cta">看剖面 →</span>
                      </div>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        `;

    return `
      <div class="pxw-toolbar" data-testid="spectrum-explorer-view">
        <div class="pxw-toolbar-row">
          <div class="pxw-search-wrap">
            <svg class="pxw-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="search"
              class="pxw-search-input"
              data-spectrum-search
              value="${escapeHtml(state.spectrumQuery)}"
              placeholder="搜索频段、极化或天线类型…"
              aria-label="按频段与极化检索全馆 240 处天线热点"
            />
          </div>
          <div class="pxw-toolbar-actions">
            <select class="pxw-select" data-spectrum-domain aria-label="按搭载领域过滤热点">
              ${domainOptionsHtml}
            </select>
            ${
              state.spectrumBand !== 'all' ||
              state.spectrumPol !== 'all' ||
              state.spectrumDomain !== 'all' ||
              state.spectrumQuery.trim()
                ? `<button type="button" class="pxw-btn" data-reset-spectrum>重置筛选</button>`
                : ''
            }
            <span class="pxw-hint-meta">匹配 ${matches.length} / 240 处天线热点</span>
          </div>
        </div>
        <div class="pxw-domains" role="group" aria-label="按工作频段横向筛选">
          ${bandButtonsHtml}
        </div>
        <div class="pxw-domains" role="group" aria-label="按极化方式筛选">
          ${polButtonsHtml}
        </div>
      </div>
      ${cardsHtml}
    `;
  }

  function renderCompareView() {
    const pA = platformById[state.compareA] || LIVE_PLATFORMS[0];
    const pB = platformById[state.compareB] || LIVE_PLATFORMS[1];
    const cmp = buildPlatformComparison(pA, pB);

    const optionsHtml = (selectedId) =>
      LIVE_PLATFORMS.map(
        (p) =>
          `<option value="${p.id}"${p.id === selectedId ? ' selected' : ''}>${p.id} · ${escapeHtml(p.nameZh)}</option>`
      ).join('');

    const presetsHtml = CURATED_COMPARE_PAIRS.map((pair) => {
      const isCur = pA.id === pair.a && pB.id === pair.b;
      return `
        <button
          type="button"
          class="pxw-domain-btn"
          data-compare-preset="${pair.a}:${pair.b}"
          aria-pressed="${isCur}"
          title="${escapeHtml(pair.note)}"
        >
          ${escapeHtml(pair.label)}
        </button>
      `;
    }).join('');

    const matrixRowsHtml = cmp.bandMatrix
      .map((row) => {
        const statusLabel = row.shared
          ? '双方共同覆盖'
          : row.hasA
            ? `仅 ${pA.id} 覆盖`
            : row.hasB
              ? `仅 ${pB.id} 覆盖`
              : '双方均未覆盖';
        return `
          <tr>
            <td><strong>${escapeHtml(row.band.shortLabel)}</strong> <span style="color:#64748B;font-size:0.72rem">${escapeHtml(row.band.rangeLabel)}</span></td>
            <td>
              ${
                row.countA > 0
                  ? `<span class="pxw-matrix-bar-track"><span class="pxw-matrix-bar" style="width:${Math.min(72, row.countA * 18)}px"></span>${row.countA} 处</span>`
                  : '<span style="color:#94A3B8">—</span>'
              }
            </td>
            <td>
              ${
                row.countB > 0
                  ? `<span class="pxw-matrix-bar-track"><span class="pxw-matrix-bar is-b" style="width:${Math.min(72, row.countB * 18)}px"></span>${row.countB} 处</span>`
                  : '<span style="color:#94A3B8">—</span>'
              }
            </td>
            <td style="color:${row.shared ? '#0F766E' : '#64748B'};font-weight:${row.shared ? '600' : '400'}">${statusLabel}</td>
          </tr>
        `;
      })
      .join('');

    const renderPlatformCol = (p, sideLabel) => {
      const domain = domainMap[p.domainId];
      const pinsHtml = p.hotspots
        .map(
          (h) => `
            <span class="pxw-card-xray-pin" style="left:${h.x}%;top:${h.y}%" aria-hidden="true">${h.index}</span>
          `
        )
        .join('');

      const rowsHtml = p.hotspots
        .map((h) => {
          const closeup = getAntennaCloseupRender(h.schematicKind, h.id);
          const freqShort = String(h.freqBand || '').split('（')[0].trim();
          return `
            <button
              type="button"
              class="pxw-compare-hs-row"
              data-open-platform="${p.id}"
              data-open-hotspot="${h.id}"
            >
              ${
                closeup
                  ? `<img src="${escapeHtml(closeup.image)}" alt="${escapeHtml(h.antennaName)}" class="pxw-compare-hs-thumb" loading="lazy" referrerpolicy="no-referrer" />`
                  : `<div class="pxw-compare-hs-thumb"></div>`
              }
              <div>
                <div class="pxw-compare-hs-title">0${h.index} · ${escapeHtml(h.antennaName)}</div>
                <div class="pxw-compare-hs-sub">${escapeHtml(h.zoneName)}</div>
                <div class="pxw-compare-hs-sub" style="color:#0F766E">${escapeHtml(freqShort || h.freqBand)}</div>
              </div>
            </button>
          `;
        })
        .join('');

      return `
        <div class="pxw-compare-col">
          <div class="pxw-compare-col-head">
            <div>
              <div class="pxw-card-meta">${sideLabel} · ${p.id} · ${escapeHtml(domain?.nameZh || '')}</div>
              <h3 style="margin:0.15rem 0 0;font-size:1rem;font-weight:600;color:#0F172A">${escapeHtml(p.nameZh)}</h3>
            </div>
            <button type="button" class="pxw-btn" data-open-platform="${p.id}">深度透视 →</button>
          </div>
          <div class="pxw-compare-stage" data-mode="${state.compareViewMode}">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.nameZh)}" referrerpolicy="no-referrer" />
            ${
              state.compareViewMode === 'xray'
                ? `<div class="pxw-stage-wireframe" style="opacity:1">${renderPlatformWireframeSvg(p)}</div>${pinsHtml}`
                : ''
            }
          </div>
          <div class="pxw-compare-constraints">
            <strong style="color:#0F172A">核心电磁约束：</strong>${escapeHtml((p.emChallenges || []).join(' · '))}
          </div>
          <div class="pxw-compare-hotspots">${rowsHtml}</div>
        </div>
      `;
    };

    return `
      <div class="pxw-compare-controls" data-testid="platform-compare-view">
        <div class="pxw-compare-pickers">
          <div class="pxw-compare-picker-group">
            <span class="pxw-compare-picker-label">平台 A</span>
            <select class="pxw-select" data-compare-a aria-label="选择左侧对比平台 A">
              ${optionsHtml(pA.id)}
            </select>
          </div>
          <button type="button" class="pxw-btn" data-compare-swap aria-label="交换左右对比平台">⇄ 交换</button>
          <div class="pxw-compare-picker-group">
            <span class="pxw-compare-picker-label is-b">平台 B</span>
            <select class="pxw-select" data-compare-b aria-label="选择右侧对比平台 B">
              ${optionsHtml(pB.id)}
            </select>
          </div>
          <div class="pxw-seg-group" role="group" aria-label="对比图外观切换">
            <button type="button" class="pxw-seg-btn" data-compare-view="exterior" aria-pressed="${state.compareViewMode === 'exterior'}">实景</button>
            <button type="button" class="pxw-seg-btn" data-compare-view="xray" aria-pressed="${state.compareViewMode === 'xray'}">透视</button>
          </div>
        </div>
        <div class="pxw-preset-row" role="group" aria-label="精选跨领域对比组合">
          <span class="pxw-preset-label">精选组合：</span>
          ${presetsHtml}
        </div>
      </div>

      <div class="pxw-matrix-box">
        <div class="pxw-matrix-head">
          <h3 class="pxw-matrix-title">六大射频频段覆盖对照矩阵</h3>
          <span class="pxw-hint-meta">
            ${pA.id} 覆盖 ${cmp.bandCountA} 个频段 · ${pB.id} 覆盖 ${cmp.bandCountB} 个频段 · 共同频段 ${cmp.sharedBands.length} 个
          </span>
        </div>
        <table class="pxw-matrix-table">
          <thead>
            <tr>
              <th>射频频段</th>
              <th>${pA.id} · ${escapeHtml(pA.nameZh)}</th>
              <th>${pB.id} · ${escapeHtml(pB.nameZh)}</th>
              <th>覆盖关系</th>
            </tr>
          </thead>
          <tbody>
            ${matrixRowsHtml}
          </tbody>
        </table>
      </div>

      <div class="pxw-compare-cols">
        ${renderPlatformCol(pA, '平台 A')}
        ${renderPlatformCol(pB, '平台 B')}
      </div>
    `;
  }

  function renderDetectiveView() {
    if (state.detectiveDeck.length === 0) {
      startDetectiveRun(state.detectiveDomain);
    }

    const domainOptionsHtml = [
      `<option value="all"${state.detectiveDomain === 'all' ? ' selected' : ''}>全部 48 座平台随机出题</option>`,
      ...PLATFORM_DOMAINS.map(
        (d) =>
          `<option value="${d.id}"${state.detectiveDomain === d.id ? ' selected' : ''}>${d.code} · ${escapeHtml(d.nameZh)}</option>`
      ),
    ].join('');

    const statsBarHtml = `
      <div class="pxw-detective-bar">
        <div class="pxw-detective-stats">
          <span>进度 <strong>${Math.min(state.detectiveIdx + 1, state.detectiveDeck.length)} / ${state.detectiveDeck.length}</strong></span>
          <span aria-hidden="true">·</span>
          <span>本局得分 <strong>${state.detectiveScore}</strong></span>
          <span aria-hidden="true">·</span>
          <span>当前连击 <strong>${state.detectiveStreak}</strong></span>
          <span aria-hidden="true">·</span>
          <span>历史最高 <strong>${state.detectiveStats.bestScore} 分</strong></span>
        </div>
        <div class="pxw-toolbar-actions">
          <select class="pxw-select" data-detective-domain aria-label="选择天线侦探出题范围">
            ${domainOptionsHtml}
          </select>
          <button type="button" class="pxw-btn" data-detective-restart>换一组新题</button>
        </div>
      </div>
    `;

    if (state.detectiveFinished) {
      const hits = state.detectiveHistory.filter((item) => item.result.isHit).length;
      const accuracy = Math.round((hits / Math.max(1, state.detectiveHistory.length)) * 100);
      const rowsHtml = state.detectiveHistory
        .map(
          (item, i) => `
            <div class="pxw-cat-row">
              <span class="pxw-cat-id">0${i + 1}</span>
              <span class="pxw-cat-name">${escapeHtml(item.platform.nameZh)} · ${escapeHtml(item.hotspot.antennaName)}</span>
              <span class="pxw-cat-row-antennas">${escapeHtml(item.result.verdictZh)} (+${item.result.points}) · 真实位置：${escapeHtml(item.hotspot.zoneName)}</span>
              <span>
                <button type="button" class="pxw-cat-live-btn" data-open-platform="${item.platform.id}" data-open-hotspot="${item.hotspot.id}">查看剖面</button>
              </span>
            </div>
          `
        )
        .join('');

      return `
        <div data-testid="detective-challenge-view">
          ${statsBarHtml}
          <div class="pxw-detective-summary">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem">
              <div>
                <div class="pxw-card-meta">ANTENNA DETECTIVE · 本局 5 题复盘</div>
                <h3 style="margin:0.2rem 0 0;font-size:1.18rem;font-weight:600;color:#0F172A">
                  挑战完成：共获得 ${state.detectiveScore} / ${state.detectiveHistory.length * 100} 分
                </h3>
              </div>
              <button type="button" class="pxw-btn pxw-btn-primary" data-detective-restart>再来一局（5 题）</button>
            </div>
            <dl class="pxw-detective-kpi-row">
              <div class="pxw-detective-kpi"><dt>本局总分</dt><dd>${state.detectiveScore}</dd></div>
              <div class="pxw-detective-kpi"><dt>命中率</dt><dd>${hits} / ${state.detectiveHistory.length} (${accuracy}%)</dd></div>
              <div class="pxw-detective-kpi"><dt>本局最高连击</dt><dd>${state.detectiveMaxStreak}</dd></div>
              <div class="pxw-detective-kpi"><dt>历史最高纪录</dt><dd>${state.detectiveStats.bestScore}</dd></div>
            </dl>
            <div class="pxw-cat-list">${rowsHtml}</div>
          </div>
        </div>
      `;
    }

    const current = state.detectiveDeck[state.detectiveIdx];
    const { platform, hotspot, clue } = current;
    const domain = domainMap[platform.domainId];
    const guess = state.detectiveCurrentGuess;
    const revealed = Boolean(guess);
    const closeup = getAntennaCloseupRender(hotspot.schematicKind, hotspot.id);

    const overlaySvgHtml = revealed
      ? `
        <svg class="pxw-detective-overlay" viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true">
          <line
            x1="${(guess.clickX / 100) * 160}"
            y1="${(guess.clickY / 100) * 90}"
            x2="${(hotspot.x / 100) * 160}"
            y2="${(hotspot.y / 100) * 90}"
            stroke="#FDE68A"
            stroke-width="0.65"
            stroke-dasharray="2 1.5"
          />
          <circle cx="${(hotspot.x / 100) * 160}" cy="${(hotspot.y / 100) * 90}" r="5.5" fill="rgba(20,184,166,0.22)" stroke="#5EEAD4" stroke-width="0.9" />
          <circle cx="${(hotspot.x / 100) * 160}" cy="${(hotspot.y / 100) * 90}" r="2.2" fill="#0F766E" stroke="#FFFFFF" stroke-width="0.6" />
          <g transform="translate(${(guess.clickX / 100) * 160}, ${(guess.clickY / 100) * 90})">
            <line x1="-2.6" y1="0" x2="2.6" y2="0" stroke="#F59E0B" stroke-width="0.9" />
            <line x1="0" y1="-2.6" x2="0" y2="2.6" stroke="#F59E0B" stroke-width="0.9" />
            <circle cx="0" cy="0" r="1.4" fill="none" stroke="#FFFFFF" stroke-width="0.55" />
          </g>
        </svg>
      `
      : '';

    return `
      <div data-testid="detective-challenge-view">
        ${statsBarHtml}
        <div class="pxw-detective-grid">
          <div class="pxw-detective-stage-wrap">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:0.5rem">
              <span class="pxw-card-meta">目标平台 · ${platform.id} · ${escapeHtml(domain?.nameZh || '')}</span>
              <span class="pxw-hint-meta">${revealed ? '绿圈为真实隐藏位置 · 橙十字为你的点击点' : '请直接点击整机图中的隐藏位置'}</span>
            </div>
            <div
              class="pxw-detective-stage"
              data-detective-stage
              data-clickable="${!revealed}"
              data-revealed="${revealed}"
              data-testid="detective-stage"
              role="button"
              tabindex="0"
              aria-label="${escapeHtml(platform.nameZh)} 整机图，点击定位 ${escapeHtml(clue.antennaName)}"
            >
              <img src="${escapeHtml(platform.image)}" alt="${escapeHtml(platform.nameZh)} 整机图" referrerpolicy="no-referrer" />
              ${
                revealed
                  ? `<div class="pxw-stage-wireframe" style="opacity:1">${renderPlatformWireframeSvg(platform, hotspot.id)}</div>`
                  : ''
              }
              ${overlaySvgHtml}
              <span class="pxw-detective-stage-note">
                ${revealed ? `真实热点 #0${hotspot.index} · 偏差 ${guess.visualDist}%` : '隐藏热点模式 · 点击图像作答'}
              </span>
            </div>
            <div class="pxw-challenges">
              <strong>平台名称：</strong>${escapeHtml(platform.nameZh)}（${escapeHtml(platform.nameEn)}）
            </div>
          </div>

          <div class="pxw-detective-panel" data-testid="detective-panel">
            <div>
              <div class="pxw-dossier-kicker">第 ${state.detectiveIdx + 1} / ${state.detectiveDeck.length} 题 · 请在左图定位这款天线</div>
              <h3 class="pxw-dossier-name">${escapeHtml(clue.antennaName)}</h3>
              <p class="pxw-dossier-type">${escapeHtml(clue.antennaType)}</p>
            </div>

            <dl class="pxw-spec-dl">
              <div style="grid-column: 1 / -1">
                <dt>工作频段线索</dt>
                <dd>${escapeHtml(clue.freqBand)}</dd>
              </div>
            </dl>

            ${
              !revealed
                ? `
                  ${
                    state.detectiveHintOpen
                      ? `<div class="pxw-detective-hint">${escapeHtml(clue.hint)}</div>`
                      : `<div><button type="button" class="pxw-btn" data-detective-hint>查看电磁提示</button></div>`
                  }
                  <p style="font-size:0.81rem;color:#64748B;line-height:1.6;margin:0">
                    结合工作频段、视距遮挡与平台金属壳体特征，在左侧整机图上点击你认为该天线隐藏的位置即可立刻揭晓剖面。
                  </p>
                `
                : `
                  <div class="pxw-detective-verdict" data-tier="${guess.tier}" data-testid="detective-verdict">
                    <span>${escapeHtml(guess.verdictZh)}</span>
                    <span>+${guess.points} 分</span>
                  </div>

                  <div style="display:flex;flex-wrap:wrap;gap:0.5rem">
                    <button type="button" class="pxw-btn pxw-btn-primary" data-detective-next>
                      ${state.detectiveIdx + 1 >= state.detectiveDeck.length ? '查看本局成绩复盘 →' : '下一题 →'}
                    </button>
                    <button type="button" class="pxw-btn" data-open-platform="${platform.id}" data-open-hotspot="${hotspot.id}">
                      打开完整剖面
                    </button>
                  </div>

                  ${
                    closeup
                      ? `
                        <div class="pxw-closeup-box">
                          <div class="pxw-closeup-bar">
                            <span class="pxw-closeup-label">${closeup.isPlatformSpecific ? '平台定制三维硬件特写' : '实物三维硬件特写'}</span>
                            <button
                              type="button"
                              class="pxw-closeup-zoom-btn"
                              data-open-detective-lightbox
                            >高清放大</button>
                          </div>
                          <figure class="pxw-closeup-figure">
                            <img src="${escapeHtml(closeup.image)}" alt="${escapeHtml(closeup.titleZh)}" class="pxw-closeup-photo" style="max-height:210px;object-fit:cover" data-open-detective-lightbox referrerpolicy="no-referrer" />
                          </figure>
                        </div>
                      `
                      : ''
                  }

                  <div class="pxw-prose-block">
                    <h4>真实隐藏位置：${escapeHtml(hotspot.zoneName)}</h4>
                    <p>${escapeHtml(hotspot.whyHere)}</p>
                  </div>
                `
            }
          </div>
        </div>
      </div>
    `;
  }

  function formatDistanceLabel(km) {
    if (!Number.isFinite(km) || km <= 0) return '—';
    if (km >= 100000) return '> 100,000 km';
    if (km >= 100) return `${Math.round(km)} km`;
    if (km >= 1) return `${km.toFixed(2).replace(/\.00$/, '')} km`;
    const m = km * 1000;
    return m >= 10 ? `${Math.round(m)} m` : `${m.toFixed(1)} m`;
  }

  function renderToursView() {
    const completedSet = new Set(state.notebook.completedTours || []);
    const visitedHotspotSet = new Set(state.notebook.visitedHotspots || []);
    const cardsHtml = CURATED_TOURS.map((tour) => {
      const stops = resolveTourStops(tour, LIVE_PLATFORMS);
      const isDone = completedSet.has(tour.id);
      const tourProg = computeTourProgress(tour, state.notebook);
      const thumbsHtml = stops
        .map((st, idx) => {
          const stopVisited =
            visitedHotspotSet.has(st.hotspot.id) ||
            visitedHotspotSet.has(`${st.platform.id}:${st.hotspot.id}`);
          return `
          <button
            type="button"
            class="pxw-tour-stop-mini${stopVisited ? ' is-visited' : ''}"
            data-start-tour="${tour.id}"
            data-tour-stop-idx="${idx}"
            title="第 ${st.step} 站 · ${escapeHtml(st.platform.nameZh)} — ${escapeHtml(st.hotspot.antennaName)}${stopVisited ? '（已探索）' : ''}"
          >
            <img src="${escapeHtml(st.platform.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" />
            <span>0${st.step} ${escapeHtml(st.platform.id)}${stopVisited ? ' ✓' : ''}</span>
          </button>`;
        })
        .join('');

      return `
        <article class="pxw-tour-card" data-testid="tour-card-${tour.id}">
          <div class="pxw-tour-meta">
            <span>${tour.code} · ${escapeHtml(tour.themeLabel)} · ${escapeHtml(tour.durationLabel)}</span>
            ${isDone ? '<span class="pxw-tour-done">已完成导览 ✓</span>' : `<span>${stops.length} 站主题串联</span>`}
          </div>
          <h4 class="pxw-tour-title">${escapeHtml(tour.titleZh)}</h4>
          <p class="pxw-tour-sub">${escapeHtml(tour.subtitleZh)}</p>
          <div class="pxw-tour-stops-strip">${thumbsHtml}</div>
          <div class="pxw-tour-prog-wrap" data-testid="tour-progress-${tour.id}">
            <div class="pxw-tour-prog-head">
              <span>路线探索进度 · 已看 ${tourProg.exploredStops} / ${tourProg.totalStops} 站</span>
              <span>${tourProg.pct}%</span>
            </div>
            <div class="pxw-tour-prog-track" aria-hidden="true">
              <div class="pxw-tour-prog-fill${tourProg.isDone ? ' is-complete' : ''}" style="width:${tourProg.pct}%"></div>
            </div>
          </div>
          <div class="pxw-tour-foot">
            <span class="pxw-tour-foot-meta">首站：${escapeHtml(stops[0]?.platform.nameZh || '')}</span>
            <button type="button" class="pxw-btn pxw-btn-primary" data-start-tour="${tour.id}" data-tour-stop-idx="0">
              ${isDone ? '重新走一遍路线 →' : tourProg.exploredStops > 0 ? '继续主题导览 →' : '开始主题导览 →'}
            </button>
          </div>
        </article>
      `;
    }).join('');

    return `
      <div data-testid="tours-workspace">
        <div class="pxw-tour-intro">
          <div>
            <h3>策展主题导览路线 · 6 条跨平台射频故事线</h3>
            <p>不再只是逐个翻阅目录：从日常口袋里的 7 副隐形天线，到逃出法拉第笼、贴近含水人体、毫米波前沿与深海火星极境，按策展人编排的路线一站站剖开隐藏天线。</p>
          </div>
          <span class="pxw-tour-foot-meta">已完成 ${completedSet.size} / ${CURATED_TOURS.length} 条主题路线</span>
        </div>
        <div class="pxw-tour-grid">${cardsHtml}</div>
      </div>
    `;
  }

  const platformsSortedById = [...LIVE_PLATFORMS].sort(
    (a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1))
  );

  function renderLinkBudgetReadoutInner() {
    const txPlat = platformById[state.linkTxPlatformId] || LIVE_PLATFORMS[0];
    const txHot = findHotspot(txPlat, state.linkTxHotspotId);
    const rxPlat = platformById[state.linkRxPlatformId] || LIVE_PLATFORMS[1];
    const rxHot = findHotspot(rxPlat, state.linkRxHotspotId);
    const txGainDbi = extractTypicalGainDbi(txHot.gainTypical);
    const rxGainDbi = extractTypicalGainDbi(rxHot.gainTypical);

    const budget = computeLinkBudget({
      freqMHz: state.linkFreqMHz,
      distanceKm: state.linkDistanceKm,
      txPowerDbm: state.linkTxPowerDbm,
      txGainDbi,
      rxGainDbi,
      obstacleId: state.linkObstacleId,
      miscLossDb: 2.0,
      rxSensitivityDbm: state.linkRxSensitivityDbm,
    });

    const activeScenario = CURATED_LINK_SCENARIOS.find((s) => s.id === state.linkScenarioId);
    const activeObstacle =
      PROPAGATION_OBSTACLES.find((o) => o.id === state.linkObstacleId) || PROPAGATION_OBSTACLES[0];
    const meterPct = Math.max(4, Math.min(100, Math.round(((budget.linkMarginDb + 25) / 70) * 100)));

    const propagationSvg = renderLinkPropagationDiagramSvg({
      txPlatform: txPlat,
      rxPlatform: rxPlat,
      txGainDbi,
      rxGainDbi,
      obstacleId: state.linkObstacleId,
      budget,
    });

    return `
      <div class="pxw-link-diagram-wrap" data-testid="link-propagation-diagram">
        ${propagationSvg}
      </div>

      <div class="pxw-link-status" data-status="${budget.statusId}" data-testid="link-status-banner">
        <div>
          <div style="font-size:0.7rem;color:#64748B;font-family:ui-monospace,SFMono-Regular,Menlo,monospace">LINK MARGIN VERDICT</div>
          <div class="pxw-link-status-label">${escapeHtml(budget.statusZh)}</div>
        </div>
        <div class="pxw-link-margin-big" data-testid="link-margin-value">${budget.linkMarginDb >= 0 ? '+' : ''}${budget.linkMarginDb} dB</div>
      </div>

      <div>
        <div style="display:flex;justify-content:space-between;font-size:0.71rem;color:#64748B;margin-bottom:0.28rem;font-variant-numeric:tabular-nums">
          <span>接收功率 ${budget.rxPowerDbm} dBm</span>
          <span>解调门限 ${budget.rxSensitivityDbm} dBm</span>
        </div>
        <div class="pxw-link-meter" aria-hidden="true">
          <div class="pxw-link-meter-fill" data-status="${budget.statusId}" style="width:${meterPct}%"></div>
        </div>
      </div>

      <div class="pxw-link-kpi-grid">
        <div class="pxw-link-kpi">
          <div class="pxw-link-kpi-lbl">等效全向辐射功率 EIRP</div>
          <div class="pxw-link-kpi-val">${budget.eirpDbm} dBm</div>
        </div>
        <div class="pxw-link-kpi">
          <div class="pxw-link-kpi-lbl">自由空间路径损耗 FSPL</div>
          <div class="pxw-link-kpi-val" data-testid="link-fspl-value">−${budget.fsplDb} dB</div>
        </div>
        <div class="pxw-link-kpi">
          <div class="pxw-link-kpi-lbl">障碍 / 气象附加衰减</div>
          <div class="pxw-link-kpi-val" data-testid="link-obstacle-loss">−${budget.obstacleLossDb} dB</div>
        </div>
        <div class="pxw-link-kpi">
          <div class="pxw-link-kpi-lbl">接收端实得功率 Prx</div>
          <div class="pxw-link-kpi-val">${budget.rxPowerDbm} dBm</div>
        </div>
        <div class="pxw-link-kpi">
          <div class="pxw-link-kpi-lbl">当前条件下理论最大视距</div>
          <div class="pxw-link-kpi-val">${formatDistanceLabel(budget.maxRangeKm)}</div>
        </div>
        <div class="pxw-link-kpi">
          <div class="pxw-link-kpi-lbl">半波长物理尺度 λ/2</div>
          <div class="pxw-link-kpi-val">${formatPhysicalLength(149896.229 / Math.max(0.003, state.linkFreqMHz))}</div>
        </div>
      </div>

      <div class="pxw-link-note">
        <div><strong>当前环境特性：</strong>${escapeHtml(activeObstacle.noteZh)}</div>
        ${activeScenario ? `<div style="margin-top:0.35rem"><strong>场景解读：</strong>${escapeHtml(activeScenario.noteZh)}</div>` : ''}
        <div style="margin-top:0.35rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.7rem;color:#64748B">
          FSPL = 32.44 + 20·log10(f_MHz) + 20·log10(d_km) · 含 2.0 dB 馈线/极化失配余量
        </div>
      </div>
    `;
  }

  function updateLinkSandboxLive() {
    const readoutEl = wingSection.querySelector('[data-testid="link-budget-readout"]');
    if (readoutEl) readoutEl.innerHTML = renderLinkBudgetReadoutInner();
    const distEl = wingSection.querySelector('[data-testid="link-dist-val"]');
    if (distEl) distEl.textContent = formatDistanceLabel(state.linkDistanceKm);
    const freqEl = wingSection.querySelector('[data-testid="link-freq-val"]');
    if (freqEl) freqEl.textContent = formatFreqLabel(state.linkFreqMHz);
    const ptxEl = wingSection.querySelector('[data-testid="link-ptx-val"]');
    if (ptxEl) ptxEl.textContent = `${state.linkTxPowerDbm} dBm`;
    const sensEl = wingSection.querySelector('[data-testid="link-sens-val"]');
    if (sensEl) sensEl.textContent = `${state.linkRxSensitivityDbm} dBm`;
    wingSection.querySelectorAll('[data-link-preset]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.linkScenarioId === btn.dataset.linkPreset));
    });
  }

  function renderLinkSandboxView() {
    const txPlat = platformById[state.linkTxPlatformId] || LIVE_PLATFORMS[0];
    const txHot = findHotspot(txPlat, state.linkTxHotspotId);
    const rxPlat = platformById[state.linkRxPlatformId] || LIVE_PLATFORMS[1];
    const rxHot = findHotspot(rxPlat, state.linkRxHotspotId);
    const txGainDbi = extractTypicalGainDbi(txHot.gainTypical);
    const rxGainDbi = extractTypicalGainDbi(rxHot.gainTypical);

    // Log distance slider: -3 (0.001 km = 1 m) to +3 (1000 km)
    const distLog = Math.max(-3, Math.min(3, Math.log10(Math.max(0.001, state.linkDistanceKm))));
    // Log frequency slider: -2 (10 kHz = 0.01 MHz) to 4.9 (~79.4 GHz)
    const freqLog = Math.max(-2, Math.min(4.9, Math.log10(Math.max(0.01, state.linkFreqMHz))));

    const platOptionsHtml = (selectedId) =>
      platformsSortedById
        .map(
          (p) =>
            `<option value="${p.id}"${p.id === selectedId ? ' selected' : ''}>${p.id} · ${escapeHtml(p.nameZh)}</option>`
        )
        .join('');
    const hotOptionsHtml = (plat, selectedId) =>
      plat.hotspots
        .map(
          (h) =>
            `<option value="${h.id}"${h.id === selectedId ? ' selected' : ''}>0${h.index} · ${escapeHtml(h.antennaName)}</option>`
        )
        .join('');

    const presetsHtml = CURATED_LINK_SCENARIOS.map(
      (sc) => `
        <button
          type="button"
          class="pxw-link-preset-btn"
          data-link-preset="${sc.id}"
          aria-pressed="${state.linkScenarioId === sc.id}"
        >${escapeHtml(sc.labelZh)}</button>`
    ).join('');

    const obstaclesHtml = PROPAGATION_OBSTACLES.map(
      (ob) => `
        <button
          type="button"
          class="pxw-ob-btn"
          data-link-obstacle="${ob.id}"
          aria-pressed="${state.linkObstacleId === ob.id}"
          title="${escapeHtml(ob.noteZh)}"
        >${escapeHtml(ob.labelZh)}</button>`
    ).join('');

    return `
      <div class="pxw-link-wrap" data-testid="link-sandbox-workspace">
        <div class="pxw-tour-intro" style="margin-bottom:0">
          <div>
            <h3>跨平台无线链路预算与穿墙 / 雨衰沙盘（Friis 方程实时推演）</h3>
            <p>任意挑选 48 座平台中的发射与接收天线，实时调整距离、频段、发射功率与建筑 / 人体 / 暴雨 / 井盖穿透损耗，亲眼看见为什么 5G、星链、NB-IoT 水表和潜艇必须选择截然不同的频率。</p>
          </div>
        </div>

        <div class="pxw-link-presets" role="group" aria-label="典型无线链路场景预设">
          ${presetsHtml}
        </div>

        <div class="pxw-link-grid">
          <div class="pxw-link-panel">
            <div class="pxw-link-endpoints">
              <div class="pxw-link-ep">
                <div class="pxw-link-ep-head">
                  <span>TX · 发射端天线</span>
                  <button type="button" class="pxw-util-btn" data-open-platform="${txPlat.id}" data-open-hotspot="${txHot.id}">透视 →</button>
                </div>
                <select class="pxw-link-select" data-link-tx-plat aria-label="发射端搭载平台">${platOptionsHtml(txPlat.id)}</select>
                <select class="pxw-link-select" data-link-tx-hot aria-label="发射端天线热点">${hotOptionsHtml(txPlat, txHot.id)}</select>
                <div class="pxw-link-ep-preview">
                  <img src="${escapeHtml(txPlat.image)}" alt="" referrerpolicy="no-referrer" />
                  <div class="pxw-link-ep-gain">
                    <div>估算增益：<strong>${txGainDbi >= 0 ? '+' : ''}${txGainDbi} dBi</strong></div>
                    <div style="color:#64748B;font-size:0.69rem">${escapeHtml(txHot.freqBand.split('（')[0])}</div>
                  </div>
                </div>
              </div>

              <div class="pxw-link-ep">
                <div class="pxw-link-ep-head">
                  <span>RX · 接收端天线</span>
                  <button type="button" class="pxw-util-btn" data-open-platform="${rxPlat.id}" data-open-hotspot="${rxHot.id}">透视 →</button>
                </div>
                <select class="pxw-link-select" data-link-rx-plat aria-label="接收端搭载平台">${platOptionsHtml(rxPlat.id)}</select>
                <select class="pxw-link-select" data-link-rx-hot aria-label="接收端天线热点">${hotOptionsHtml(rxPlat, rxHot.id)}</select>
                <div class="pxw-link-ep-preview">
                  <img src="${escapeHtml(rxPlat.image)}" alt="" referrerpolicy="no-referrer" />
                  <div class="pxw-link-ep-gain">
                    <div>估算增益：<strong>${rxGainDbi >= 0 ? '+' : ''}${rxGainDbi} dBi</strong></div>
                    <div style="color:#64748B;font-size:0.69rem">${escapeHtml(rxHot.freqBand.split('（')[0])}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="pxw-link-sliders">
              <div class="pxw-link-field">
                <label for="pxw-link-dist">传播距离 (对数标尺) <strong data-testid="link-dist-val">${formatDistanceLabel(state.linkDistanceKm)}</strong></label>
                <input id="pxw-link-dist" type="range" min="-3" max="3" step="0.02" value="${distLog.toFixed(2)}" data-link-dist-log />
              </div>
              <div class="pxw-link-field">
                <label for="pxw-link-freq">载波频率 (对数标尺) <strong data-testid="link-freq-val">${formatFreqLabel(state.linkFreqMHz)}</strong></label>
                <input id="pxw-link-freq" type="range" min="-2" max="4.9" step="0.02" value="${freqLog.toFixed(2)}" data-link-freq-log />
              </div>
              <div class="pxw-link-field">
                <label for="pxw-link-ptx">发射机功率 Ptx <strong data-testid="link-ptx-val">${state.linkTxPowerDbm} dBm</strong></label>
                <input id="pxw-link-ptx" type="range" min="-10" max="60" step="1" value="${state.linkTxPowerDbm}" data-link-ptx />
              </div>
              <div class="pxw-link-field">
                <label for="pxw-link-sens">接收机灵敏度门限 <strong data-testid="link-sens-val">${state.linkRxSensitivityDbm} dBm</strong></label>
                <input id="pxw-link-sens" type="range" min="-135" max="-70" step="1" value="${state.linkRxSensitivityDbm}" data-link-sens />
              </div>
            </div>

            <div class="pxw-link-obstacles">
              <p class="pxw-link-obstacles-title">信道遮挡与气象环境（随频率自动放大高频衰落）</p>
              <div class="pxw-ob-grid" role="group" aria-label="信道障碍与气象衰减">${obstaclesHtml}</div>
            </div>
          </div>

          <div class="pxw-link-panel" data-testid="link-budget-readout">
            ${renderLinkBudgetReadoutInner()}
          </div>
        </div>
      </div>
    `;
  }

  function renderNotebookView() {
    const prog = computeExplorationProgress(state.notebook, LIVE_PLATFORMS, PLATFORM_DOMAINS);
    const visitedPSet = new Set(state.notebook.visitedPlatforms || []);
    const bookmarks = state.notebook.bookmarks || [];

    const domainBarsHtml = prog.byDomain
      .map(
        (row) => `
        <div class="pxw-nb-domain-row">
          <div class="pxw-nb-domain-top">
            <span><strong>${row.domain.code}</strong> · ${escapeHtml(row.domain.nameZh)}</span>
            <span>${row.visited} / ${row.total} (${row.pct}%)${row.mastered ? ' · 已全览 ✓' : ''}</span>
          </div>
          <div class="pxw-nb-domain-bar">
            <div class="pxw-nb-domain-fill" style="width:${row.pct}%"></div>
          </div>
        </div>`
      )
      .join('');

    const stampsHtml = platformsSortedById
      .map((p) => {
        const visited = visitedPSet.has(p.id);
        return `
        <button
          type="button"
          class="pxw-nb-stamp${visited ? ' is-visited' : ''}"
          data-open-platform="${p.id}"
          title="${p.id} · ${escapeHtml(p.nameZh)}（${visited ? '已探索，点击再次透视' : '未探索，点击点亮'}）"
        >${p.id}</button>`;
      })
      .join('');

    const bookmarksHtml =
      bookmarks.length === 0
        ? `
          <div style="padding:1.4rem 0.8rem;text-align:center;color:#64748B;font-size:0.82rem;border:1px dashed #CBD5E1">
            暂无收藏条目。在任意平台透视窗口点击「收藏笔记」，或在 223 款原理展品详情中点击「收藏该展品」，即可汇入这里并随时写下你的射频观察笔记。
          </div>`
        : `
          <div class="pxw-nb-bm-list">
            ${bookmarks
              .map(
                (bm) => `
                <article class="pxw-nb-bm-card" data-testid="notebook-bm-card">
                  <div class="pxw-nb-bm-top">
                    <div>
                      <div class="pxw-nb-bm-meta">${bm.kind === 'exhibit' ? '电磁原理展品' : '搭载平台热点'} · ${escapeHtml(bm.savedAt || '')} <span data-nb-save-status="${escapeHtml(bm.key)}" style="color:#0F766E;margin-left:0.4rem"></span></div>
                      <h4 class="pxw-nb-bm-title">${escapeHtml(bm.titleZh)}</h4>
                      <p class="pxw-nb-bm-sub">${escapeHtml(bm.subtitleZh)}</p>
                    </div>
                    <div class="pxw-nb-bm-actions">
                      ${
                        bm.kind === 'exhibit'
                          ? `<button type="button" class="pxw-util-btn" data-nb-jump-exhibit="${escapeHtml(bm.exhibitId || '')}">查看展品 →</button>`
                          : `<button type="button" class="pxw-util-btn" data-open-platform="${escapeHtml(bm.platformId || '')}" data-open-hotspot="${escapeHtml(bm.hotspotId || '')}">透视 →</button>`
                      }
                      <button type="button" class="pxw-util-btn" data-nb-remove-bm="${escapeHtml(bm.key)}">移除</button>
                    </div>
                  </div>
                  <textarea
                    class="pxw-nb-note-input"
                    data-nb-note-key="${escapeHtml(bm.key)}"
                    placeholder="记录这条天线的工程启发、工作频段或你的对比观察（自动保存至浏览器本地）..."
                    aria-label="${escapeHtml(bm.titleZh)} 个人学习笔记"
                  >${escapeHtml(bm.note || '')}</textarea>
                </article>`
              )
              .join('')}
          </div>`;

    return `
      <div class="pxw-nb-wrap" data-testid="notebook-workspace">
        <div class="pxw-nb-head">
          <div>
            <h3 style="margin:0;font-size:1.05rem;font-weight:700;color:#0F172A">个人射频探索图鉴与学习笔记（本地自动持久化）</h3>
            <p style="margin:0.25rem 0 0;font-size:0.8rem;color:#475569">每次打开平台剖面、切换天线热点或完成策展导览都会自动点亮图鉴印记；支持随时收藏并导出个人专属可打印学习手册。</p>
          </div>
          <button type="button" class="pxw-btn pxw-btn-primary" data-export-handbook>导出个人学习手册 (.html)</button>
        </div>

        <div class="pxw-nb-kpis">
          <div class="pxw-nb-kpi">
            <div class="pxw-nb-kpi-val" data-testid="nb-visited-platforms">${prog.visitedPlatformsCount} / ${prog.totalPlatforms}</div>
            <div class="pxw-nb-kpi-lbl">已点亮搭载平台（${prog.platformPct}%）</div>
          </div>
          <div class="pxw-nb-kpi">
            <div class="pxw-nb-kpi-val" data-testid="nb-visited-hotspots">${prog.visitedHotspotsCount} / ${prog.totalHotspots}</div>
            <div class="pxw-nb-kpi-lbl">已解剖天线热点（${prog.hotspotPct}%）</div>
          </div>
          <div class="pxw-nb-kpi">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:0.4rem">
              <div class="pxw-nb-kpi-val">${prog.completedToursCount} / ${CURATED_TOURS.length}</div>
              <button type="button" class="pxw-util-btn" data-wing-mode="tours">前往路线 →</button>
            </div>
            <div class="pxw-nb-kpi-lbl">已完成策展导览路线</div>
          </div>
          <div class="pxw-nb-kpi">
            <div class="pxw-nb-kpi-val" data-testid="nb-bookmark-count">${prog.bookmarkCount}</div>
            <div class="pxw-nb-kpi-lbl">个人收藏与笔记条目</div>
          </div>
        </div>

        <div class="pxw-nb-grid">
          <section class="pxw-nb-panel">
            <h3>七大应用领域探索进度与 48 座平台印记（P01 – P48）</h3>
            ${domainBarsHtml}
            <div class="pxw-nb-stamp-grid" aria-label="48 座平台探索印记矩阵">
              ${stampsHtml}
            </div>
          </section>

          <section class="pxw-nb-panel">
            <h3>收藏条目与射频手记（${bookmarks.length}）</h3>
            ${bookmarksHtml}
          </section>
        </div>
      </div>
    `;
  }

  function renderWing() {
    let bodyHtml = '';
    if (state.wingMode === 'tours') {
      bodyHtml = renderToursView();
    } else if (state.wingMode === 'spectrum') {
      bodyHtml = renderSpectrumView();
    } else if (state.wingMode === 'compare') {
      bodyHtml = renderCompareView();
    } else if (state.wingMode === 'link') {
      bodyHtml = renderLinkSandboxView();
    } else if (state.wingMode === 'detective') {
      bodyHtml = renderDetectiveView();
    } else if (state.wingMode === 'notebook') {
      bodyHtml = renderNotebookView();
    } else {
      bodyHtml = renderGalleryView();
    }

    wingSection.innerHTML = `
      ${renderSubnavBar()}
      ${bodyHtml}
      ${renderRoadmapFooter()}
    `;

    // Bind subnav & shared actions
    wingSection.querySelectorAll('[data-wing-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setWingMode(btn.dataset.wingMode));
    });
    wingSection.querySelectorAll('[data-open-catalog35]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.showCatalog35 = true;
        state.openPlatformId = null;
        renderModals();
      });
    });
    wingSection.querySelectorAll('[data-open-platform]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const viewMode = btn.dataset.openView || null;
        openPlatform(btn.dataset.openPlatform, btn.dataset.openHotspot || null, { viewMode });
      });
    });

    // Gallery view bindings
    wingSection.querySelectorAll('[data-spotlight-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.spotlightIdx = Number(btn.dataset.spotlightIdx) || 0;
        renderWing();
      });
    });
    wingSection.querySelector('[data-toggle-unvisited]')?.addEventListener('click', () => {
      state.galleryOnlyUnvisited = !state.galleryOnlyUnvisited;
      renderWing();
    });
    const searchInput = wingSection.querySelector('[data-pxw-search]');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        const pos = e.target.selectionStart;
        renderWing();
        const nextInput = wingSection.querySelector('[data-pxw-search]');
        if (nextInput) {
          nextInput.focus();
          if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
        }
      });
    }
    wingSection.querySelectorAll('[data-domain]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.domainId = btn.dataset.domain;
        renderWing();
      });
    });
    wingSection.querySelectorAll('[data-reset-filters]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.domainId = 'all';
        state.query = '';
        state.galleryOnlyUnvisited = false;
        renderWing();
      });
    });

    // Spectrum view bindings
    const spectrumSearch = wingSection.querySelector('[data-spectrum-search]');
    if (spectrumSearch) {
      spectrumSearch.addEventListener('input', (e) => {
        state.spectrumQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderWing();
        const nextInput = wingSection.querySelector('[data-spectrum-search]');
        if (nextInput) {
          nextInput.focus();
          if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
        }
      });
    }
    wingSection.querySelectorAll('[data-spectrum-band]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.spectrumBand = btn.dataset.spectrumBand;
        renderWing();
      });
    });
    wingSection.querySelectorAll('[data-spectrum-pol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.spectrumPol = btn.dataset.spectrumPol;
        renderWing();
      });
    });
    wingSection.querySelector('[data-spectrum-domain]')?.addEventListener('change', (e) => {
      state.spectrumDomain = e.target.value;
      renderWing();
    });
    wingSection.querySelector('[data-reset-spectrum]')?.addEventListener('click', () => {
      state.spectrumBand = 'all';
      state.spectrumPol = 'all';
      state.spectrumDomain = 'all';
      state.spectrumQuery = '';
      renderWing();
    });

    // Compare view bindings
    wingSection.querySelector('[data-compare-a]')?.addEventListener('change', (e) => {
      state.compareA = e.target.value;
      renderWing();
    });
    wingSection.querySelector('[data-compare-b]')?.addEventListener('change', (e) => {
      state.compareB = e.target.value;
      renderWing();
    });
    wingSection.querySelector('[data-compare-swap]')?.addEventListener('click', () => {
      const tmp = state.compareA;
      state.compareA = state.compareB;
      state.compareB = tmp;
      renderWing();
    });
    wingSection.querySelectorAll('[data-compare-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.compareViewMode = btn.dataset.compareView;
        renderWing();
      });
    });
    wingSection.querySelectorAll('[data-compare-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [a, b] = btn.dataset.comparePreset.split(':');
        if (a && b) {
          state.compareA = a;
          state.compareB = b;
          renderWing();
        }
      });
    });

    // Detective view bindings
    wingSection.querySelector('[data-detective-domain]')?.addEventListener('change', (e) => {
      startDetectiveRun(e.target.value);
      renderWing();
    });
    wingSection.querySelectorAll('[data-detective-restart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        startDetectiveRun(state.detectiveDomain);
        renderWing();
      });
    });
    wingSection.querySelector('[data-detective-hint]')?.addEventListener('click', () => {
      state.detectiveHintOpen = true;
      renderWing();
    });

    const detectiveStage = wingSection.querySelector('[data-detective-stage]');
    if (detectiveStage && !state.detectiveCurrentGuess && !state.detectiveFinished) {
      const handleStageGuess = (clientX, clientY) => {
        const rect = detectiveStage.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const clickX = ((clientX - rect.left) / rect.width) * 100;
        const clickY = ((clientY - rect.top) / rect.height) * 100;
        const current = state.detectiveDeck[state.detectiveIdx];
        if (!current) return;
        const result = evaluateDetectiveGuess(current.hotspot, clickX, clickY);
        state.detectiveCurrentGuess = result;
        state.detectiveScore += result.points;
        if (result.isHit) {
          state.detectiveStreak += 1;
          if (state.detectiveStreak > state.detectiveMaxStreak) {
            state.detectiveMaxStreak = state.detectiveStreak;
          }
        } else {
          state.detectiveStreak = 0;
        }
        state.detectiveHistory.push({
          platform: current.platform,
          hotspot: current.hotspot,
          result,
        });
        renderWing();
      };

      detectiveStage.addEventListener('click', (e) => {
        handleStageGuess(e.clientX, e.clientY);
      });
    }

    wingSection.querySelectorAll('[data-open-detective-lightbox]').forEach((el) => {
      el.addEventListener('click', () => {
        const cur = state.detectiveDeck[state.detectiveIdx];
        if (!cur) return;
        const closeup = getAntennaCloseupRender(cur.hotspot.schematicKind, cur.hotspot.id);
        if (!closeup) return;
        openLightbox({
          image: closeup.image,
          titleZh: `${cur.platform.id} · ${cur.hotspot.antennaName}`,
          captionZh: closeup.captionZh,
          kicker: `${cur.platform.nameZh} · ${cur.hotspot.zoneName}`,
        });
      });
    });

    wingSection.querySelector('[data-detective-next]')?.addEventListener('click', () => {
      if (state.detectiveIdx + 1 >= state.detectiveDeck.length) {
        state.detectiveFinished = true;
        const hits = state.detectiveHistory.filter((item) => item.result.isHit).length;
        const nextStats = {
          bestScore: Math.max(state.detectiveStats.bestScore, state.detectiveScore),
          bestStreak: Math.max(state.detectiveStats.bestStreak, state.detectiveMaxStreak),
          gamesPlayed: state.detectiveStats.gamesPlayed + 1,
          totalHits: state.detectiveStats.totalHits + hits,
          totalQuestions: state.detectiveStats.totalQuestions + state.detectiveHistory.length,
        };
        state.detectiveStats = nextStats;
        saveDetectiveStats(storage, nextStats);
      } else {
        state.detectiveIdx += 1;
        state.detectiveCurrentGuess = null;
        state.detectiveHintOpen = false;
      }
      renderWing();
    });

    // Upgrade 1: Guided Tours bindings
    wingSection.querySelectorAll('[data-start-tour]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tourId = btn.dataset.startTour;
        const stopIdx = Number(btn.dataset.tourStopIdx) || 0;
        startTour(tourId, stopIdx);
      });
    });

    // Upgrade 3: Link Budget Sandbox bindings
    wingSection.querySelectorAll('[data-link-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLinkScenario(btn.dataset.linkPreset);
        renderWing();
      });
    });
    wingSection.querySelector('[data-link-tx-plat]')?.addEventListener('change', (e) => {
      const p = platformById[e.target.value];
      if (!p) return;
      state.linkScenarioId = 'custom';
      state.linkTxPlatformId = p.id;
      state.linkTxHotspotId = p.hotspots[0].id;
      const sc = computeWavelengthScale(p);
      const first = sc?.items?.[0];
      if (first) state.linkFreqMHz = normalizeRfFreqMHz(first.isOptical ? 28000 : first.primaryMHz);
      renderWing();
    });
    wingSection.querySelector('[data-link-tx-hot]')?.addEventListener('change', (e) => {
      state.linkScenarioId = 'custom';
      state.linkTxHotspotId = e.target.value;
      const p = platformById[state.linkTxPlatformId];
      const sc = computeWavelengthScale(p);
      const item = sc?.items?.find((it) => it.hotspotId === state.linkTxHotspotId);
      if (item) state.linkFreqMHz = normalizeRfFreqMHz(item.isOptical ? 28000 : item.primaryMHz);
      renderWing();
    });
    wingSection.querySelector('[data-link-rx-plat]')?.addEventListener('change', (e) => {
      const p = platformById[e.target.value];
      if (!p) return;
      state.linkScenarioId = 'custom';
      state.linkRxPlatformId = p.id;
      state.linkRxHotspotId = p.hotspots[0].id;
      renderWing();
    });
    wingSection.querySelector('[data-link-rx-hot]')?.addEventListener('change', (e) => {
      state.linkScenarioId = 'custom';
      state.linkRxHotspotId = e.target.value;
      renderWing();
    });
    // Live 60fps in-place updates so range sliders never lose drag focus!
    wingSection.querySelector('[data-link-dist-log]')?.addEventListener('input', (e) => {
      state.linkScenarioId = 'custom';
      state.linkDistanceKm = Math.pow(10, Number(e.target.value));
      updateLinkSandboxLive();
    });
    wingSection.querySelector('[data-link-freq-log]')?.addEventListener('input', (e) => {
      state.linkScenarioId = 'custom';
      state.linkFreqMHz = normalizeRfFreqMHz(Math.pow(10, Number(e.target.value)));
      updateLinkSandboxLive();
    });
    wingSection.querySelector('[data-link-ptx]')?.addEventListener('input', (e) => {
      state.linkScenarioId = 'custom';
      state.linkTxPowerDbm = Number(e.target.value);
      updateLinkSandboxLive();
    });
    wingSection.querySelector('[data-link-sens]')?.addEventListener('input', (e) => {
      state.linkScenarioId = 'custom';
      state.linkRxSensitivityDbm = Number(e.target.value);
      updateLinkSandboxLive();
    });
    wingSection.querySelectorAll('[data-link-obstacle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.linkObstacleId = btn.dataset.linkObstacle;
        wingSection.querySelectorAll('[data-link-obstacle]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.linkObstacle === state.linkObstacleId));
        });
        updateLinkSandboxLive();
      });
    });

    // Upgrade 5: Personal Exploration Atlas & Field Study Notebook bindings
    wingSection.querySelector('[data-export-handbook]')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const html = buildStudyHandbookHtml(state.notebook, LIVE_PLATFORMS, PLATFORM_DOMAINS);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '天线博物馆-个人射频探索图鉴与学习手册.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      btn.textContent = '已导出个人学习手册 ✓';
      setTimeout(() => {
        btn.textContent = '导出个人学习手册 (.html)';
      }, 1800);
    });
    wingSection.querySelectorAll('[data-nb-note-key]').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        const key = ta.dataset.nbNoteKey;
        state.notebook = updateBookmarkNote(state.notebook, key, e.target.value);
        saveFieldNotebook(storage, state.notebook);
        const statusEl = wingSection.querySelector(`[data-nb-save-status="${CSS.escape(key)}"]`);
        if (statusEl) statusEl.textContent = '· 已自动保存 ✓';
      });
    });
    wingSection.querySelectorAll('[data-nb-remove-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = toggleBookmark(state.notebook, { key: btn.dataset.nbRemoveBm });
        state.notebook = res.notebook;
        saveFieldNotebook(storage, state.notebook);
        renderWing();
      });
    });
    wingSection.querySelectorAll('[data-nb-jump-exhibit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.nbJumpExhibit;
        if (!exId) return;
        setWing('principles', { syncHash: false });
        if (typeof window.__openMuseumExhibitById === 'function') {
          window.__openMuseumExhibitById(exId);
        } else {
          location.hash = '#' + exId;
        }
      });
    });
  }

  function renderLightbox() {
    const lb = state.lightbox;
    if (!lb) {
      lightboxHost.innerHTML = '';
      return;
    }

    lightboxHost.innerHTML = `
      <div class="pxw-lightbox-backdrop" data-lb-backdrop>
        <div class="pxw-lightbox-card" role="dialog" aria-modal="true" aria-label="硬件三维特写高清放大镜">
          <div class="pxw-lightbox-head">
            <div>
              <h3 class="pxw-lightbox-title">${escapeHtml(lb.titleZh)}</h3>
              <div class="pxw-lightbox-sub">${escapeHtml(lb.kicker)}</div>
            </div>
            <div class="pxw-lightbox-controls">
              <button type="button" class="pxw-lb-btn" data-lb-zoom="1" aria-pressed="${lb.zoom === 1}">1× 适配</button>
              <button type="button" class="pxw-lb-btn" data-lb-zoom="2" aria-pressed="${lb.zoom === 2}">2× 细节</button>
              <button type="button" class="pxw-lb-btn" data-lb-zoom="3" aria-pressed="${lb.zoom === 3}">3× 微距</button>
              <button type="button" class="pxw-lb-btn" data-lb-close>关闭</button>
            </div>
          </div>
          <div class="pxw-lightbox-viewport" data-lb-viewport data-zoom="${lb.zoom}" data-testid="closeup-lightbox-viewport">
            <img
              src="${escapeHtml(lb.image)}"
              alt="${escapeHtml(lb.titleZh)}"
              class="pxw-lightbox-img"
              data-lb-img
              style="transform:scale(${lb.zoom});transform-origin:${lb.originX}% ${lb.originY}%"
              referrerpolicy="no-referrer"
            />
          </div>
          <div class="pxw-lightbox-foot">
            <span>${escapeHtml(lb.captionZh)}</span>
            <span style="color:#94A3B8;font-size:0.72rem;white-space:nowrap">${lb.zoom === 1 ? '点击画面可放大至 2× 细看硬件细节' : `当前 ${lb.zoom}× 放大 · 移动指针平移观察 · 点击恢复 1×`}</span>
          </div>
        </div>
      </div>
    `;

    lightboxHost.querySelector('[data-lb-backdrop]')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeLightbox();
    });
    lightboxHost.querySelector('[data-lb-close]')?.addEventListener('click', closeLightbox);
    lightboxHost.querySelectorAll('[data-lb-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.lightbox) return;
        state.lightbox.zoom = Number(btn.dataset.lbZoom) || 1;
        if (state.lightbox.zoom === 1) {
          state.lightbox.originX = 50;
          state.lightbox.originY = 50;
        }
        renderLightbox();
      });
    });

    const viewport = lightboxHost.querySelector('[data-lb-viewport]');
    const imgEl = lightboxHost.querySelector('[data-lb-img]');
    if (viewport && imgEl) {
      viewport.addEventListener('pointermove', (e) => {
        if (!state.lightbox || state.lightbox.zoom <= 1) return;
        const { xPct, yPct } = computeZoomOrigin(e.clientX, e.clientY, viewport.getBoundingClientRect());
        state.lightbox.originX = xPct;
        state.lightbox.originY = yPct;
        imgEl.style.transformOrigin = `${xPct}% ${yPct}%`;
      });
      viewport.addEventListener('click', (e) => {
        if (!state.lightbox) return;
        if (state.lightbox.zoom === 1) {
          const { xPct, yPct } = computeZoomOrigin(e.clientX, e.clientY, viewport.getBoundingClientRect());
          state.lightbox.zoom = 2;
          state.lightbox.originX = xPct;
          state.lightbox.originY = yPct;
        } else {
          state.lightbox.zoom = 1;
          state.lightbox.originX = 50;
          state.lightbox.originY = 50;
        }
        renderLightbox();
      });
    }
  }

  function stopScanAnimation() {
    if (state.scanAnimFrame !== null) {
      cancelAnimationFrame(state.scanAnimFrame);
      state.scanAnimFrame = null;
    }
  }

  function renderModals() {
    stopScanAnimation();
    if (state.openPlatformId) {
      const pIdx = LIVE_PLATFORMS.findIndex((x) => x.id === state.openPlatformId);
      const platform = LIVE_PLATFORMS[pIdx];
      if (!platform) {
        modalHost.innerHTML = '';
        return;
      }
      const domain = domainMap[platform.domainId];
      const activeHotspot = findHotspot(platform, state.activeHotspotId);
      const closeupRender = getAntennaCloseupRender(activeHotspot.schematicKind, activeHotspot.id);
      const showPhoto = Boolean(closeupRender) && state.closeupMode !== 'schematic';
      const splitPct = clampSplitPercent(state.scanSplit);
      const cutawayLayout = computeCutawayOverlayLayout(platform.hotspots);
      const cutawayMode = state.stageCutawayMode || 'focus';
      const showCutawaysOnStage =
        state.viewMode === 'scan' || (state.viewMode === 'xray' && cutawayMode !== 'off');
      const isHotspotRevealed = (h) =>
        state.viewMode === 'xray' || (state.viewMode === 'scan' && h.x <= splitPct);
      const revealedCount = platform.hotspots.filter(isHotspotRevealed).length;
      const visibleCutawayNodes =
        state.viewMode === 'xray' && cutawayMode === 'focus'
          ? cutawayLayout.filter((node) => node.id === activeHotspot.id)
          : cutawayLayout;

      // In 'exterior' mode, keep stage 100% clean (zero pins/boxes) so user sees true hidden exterior
      const pinsHtml =
        state.viewMode === 'exterior'
          ? ''
          : platform.hotspots
              .map((h) => {
                const revealed = isHotspotRevealed(h);
                const isActive = h.id === activeHotspot.id;
                const render = getAntennaCloseupRender(h.schematicKind, h.id);
                const freqShort = formatShortFreqChip(h.freqBand);
                const hoverCardHtml =
                  state.viewMode === 'xray' && cutawayMode === 'focus' && !isActive && render
                    ? `
                      <span class="pxw-pin-hover-card" aria-hidden="true">
                        <img src="${escapeHtml(render.image)}" alt="" class="pxw-pin-hover-img" referrerpolicy="no-referrer" />
                        <span class="pxw-pin-hover-title" style="display:block">0${h.index} · ${escapeHtml(h.antennaName)}</span>
                        <span class="pxw-pin-hover-meta" style="display:block">${escapeHtml(freqShort)}</span>
                      </span>
                    `
                    : '';
                return `
                  <button
                    type="button"
                    class="pxw-hotspot-pin${revealed ? '' : ' is-hidden-unscanned'}"
                    style="left:${h.x}%;top:${h.y}%"
                    data-select-hotspot="${h.id}"
                    data-scan-anchor-x="${h.x}"
                    aria-pressed="${isActive}"
                    aria-label="热点 ${h.index}：${escapeHtml(h.zoneName)} — ${escapeHtml(h.antennaName)}"
                    title="${h.index}. ${escapeHtml(h.zoneName)}"
                  >${h.index}${hoverCardHtml}</button>
                `;
              })
              .join('');

      // Real 3D hardware cutaway portholes & leader lines overlaid directly on the wide view
      const cutawayOverlayHtml = showCutawaysOnStage
        ? `
          <svg class="pxw-cutaway-leaders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            ${visibleCutawayNodes
              .map((node) => {
                const h = platform.hotspots.find((item) => item.id === node.id);
                const revealed = isHotspotRevealed(h);
                const isActive = h.id === activeHotspot.id;
                return `
                  <line
                    class="pxw-cutaway-leader${revealed ? ' is-revealed' : ''}"
                    data-scan-item-x="${h.x}"
                    x1="${node.anchorX}"
                    y1="${node.anchorY}"
                    x2="${node.cx}"
                    y2="${node.cy}"
                    stroke="${isActive ? '#F59E0B' : '#5EEAD4'}"
                    stroke-width="${isActive ? '0.48' : '0.32'}"
                    stroke-dasharray="${isActive ? 'none' : '1.1 0.8'}"
                  />
                `;
              })
              .join('')}
          </svg>
          ${visibleCutawayNodes
            .map((node) => {
              const h = platform.hotspots.find((item) => item.id === node.id);
              const render = getAntennaCloseupRender(h.schematicKind, h.id);
              if (!render) return '';
              const revealed = isHotspotRevealed(h);
              const isActive = h.id === activeHotspot.id;
              const freqChip = formatShortFreqChip(h.freqBand);
              return `
                <button
                  type="button"
                  class="pxw-cutaway-card${revealed ? ' is-revealed' : ''}"
                  style="left:${node.cx}%;top:${node.cy}%"
                  data-select-hotspot="${h.id}"
                  data-scan-item-x="${h.x}"
                  data-testid="stage-cutaway-porthole-${h.index}"
                  aria-pressed="${isActive}"
                  title="0${h.index} · ${escapeHtml(h.antennaName)}（点击查看右侧深度解析）"
                >
                  <img
                    src="${escapeHtml(render.image)}"
                    alt="${escapeHtml(h.antennaName)} 剖面预览"
                    class="pxw-cutaway-card-img"
                    referrerpolicy="no-referrer"
                  />
                  <span class="pxw-cutaway-card-bar">
                    <span class="pxw-cutaway-card-num">0${h.index}</span>
                    <span class="pxw-cutaway-card-freq">${escapeHtml(freqChip)}</span>
                  </span>
                </button>
              `;
            })
            .join('')}
        `
        : '';

      const stripHtml = platform.hotspots
        .map((h) => {
          const shortFreq = formatShortFreqChip(h.freqBand);
          return `
            <button
              type="button"
              class="pxw-strip-btn"
              data-select-hotspot="${h.id}"
              aria-pressed="${h.id === activeHotspot.id}"
            >
              <span class="pxw-strip-top">
                <span class="pxw-strip-num">0${h.index}</span>
                <span class="pxw-strip-freq">${escapeHtml(shortFreq)}</span>
              </span>
              <span class="pxw-strip-label">${escapeHtml(h.zoneName)}</span>
            </button>
          `;
        })
        .join('');

      const relatedHtml = (activeHotspot.relatedExhibits || [])
        .map(
          (rel) => `
            <button
              type="button"
              class="pxw-link-btn"
              data-jump-exhibit="${rel.id}"
              aria-label="跳转到馆藏原理解析 ${escapeHtml(rel.label)}"
            >
              <span>查看馆藏原理解析 · ${escapeHtml(rel.label)}</span>
              <span aria-hidden="true">→</span>
            </button>
          `
        )
        .join('');

      const beamOverlayHtml =
        state.showBeamOverlay && state.viewMode !== 'exterior'
          ? `<div class="pxw-beam-layer" data-testid="platform-beam-overlay">${renderPlatformBeamOverlaySvg(platform, activeHotspot.id)}</div>`
          : '';

      const activeBeamSpec = inferHotspotBeamSpec(activeHotspot);
      const beamLegendHtml =
        state.showBeamOverlay && state.viewMode !== 'exterior'
          ? `
            <div class="pxw-beam-legend" data-testid="platform-beam-legend">
              <div class="pxw-beam-legend-items">
                <span><i class="pxw-beam-swatch" style="background:#F59E0B"></i>窄波束雷达/卫星</span>
                <span><i class="pxw-beam-swatch" style="background:#0D9488"></i>扇区/半球定向</span>
                <span><i class="pxw-beam-swatch" style="background:#0EA5E9"></i>360° 全向环</span>
                <span><i class="pxw-beam-swatch" style="background:#A855F7"></i>近场磁耦/屏蔽区</span>
              </div>
              <span style="color:#5EEAD4">当前 0${activeHotspot.index}：${escapeHtml(activeBeamSpec.labelZh)}</span>
            </div>
          `
          : '';

      // Floating bottom stage HUD bar (non-overlapping, translucent dark glass)
      const stageHudHtml =
        state.viewMode === 'scan'
          ? `
            <div class="pxw-stage-hud">
              <button type="button" class="pxw-hud-btn is-amber" data-auto-scan aria-pressed="false">自动扫描</button>
              <button type="button" class="pxw-hud-btn" data-toggle-beam-overlay aria-pressed="${state.showBeamOverlay}">
                ${state.showBeamOverlay ? '隐藏波束覆盖' : '波束覆盖'}
              </button>
            </div>
          `
          : state.viewMode === 'xray'
            ? `
              <div class="pxw-stage-hud">
                <button
                  type="button"
                  class="pxw-hud-btn is-amber"
                  data-toggle-stage-cutaways
                  aria-pressed="${cutawayMode === 'all'}"
                >
                  ${cutawayMode === 'focus' ? '展开全部 5 处剖面' : '聚焦当前剖面'}
                </button>
                <button type="button" class="pxw-hud-btn" data-toggle-beam-overlay aria-pressed="${state.showBeamOverlay}">
                  ${state.showBeamOverlay ? '隐藏波束覆盖' : '波束覆盖'}
                </button>
              </div>
            `
            : '';

      // Upgrade 2: Physical Wavelength (λ/2) vs. Platform Scale Ruler
      const waveScale = computeWavelengthScale(platform);
      const activeWaveItem =
        waveScale?.items?.find((it) => it.hotspotId === activeHotspot.id) || waveScale?.items?.[0];
      const placedWaveItems = computeWavelengthMarkerLayout(waveScale?.items || []);
      const waveMarkersHtml = placedWaveItems
        .map((it) => {
          const laneTop = it.lane === 0 ? 32 : 60;
          return `
            <button
              type="button"
              class="pxw-wave-marker"
              style="left:${it.drawPct.toFixed(1)}%;top:${laneTop}px"
              data-select-hotspot="${it.hotspotId}"
              aria-pressed="${it.hotspotId === activeHotspot.id}"
              title="0${it.index} ${escapeHtml(it.antennaName)} · ${escapeHtml(it.freqLabel)} · λ/2 ≈ ${escapeHtml(it.halfWaveLabel)}"
            >0${it.index}</button>
          `;
        })
        .join('');
      const waveTicksHtml = (waveScale?.ticks || [])
        .map((tk) => `<span class="pxw-wave-tick" style="left:${tk.pct}%">${escapeHtml(tk.label)}</span>`)
        .join('');
      const waveRulerHtml =
        waveScale && activeWaveItem
          ? `
            <div class="pxw-wave-ruler" data-testid="platform-wavelength-ruler">
              <div class="pxw-wave-head">
                <span class="pxw-wave-title">物理波长 λ/2 与整机尺度对比尺（对数刻度）</span>
                <span class="pxw-wave-plat-meta">${escapeHtml(waveScale.platformLengthLabel)}</span>
              </div>
              <div class="pxw-wave-track-wrap">
                <div class="pxw-wave-track" aria-hidden="true"></div>
                <div class="pxw-wave-plat-line" style="left:${waveScale.platformPct}%">
                  <span class="pxw-wave-plat-tag">机身尺度</span>
                </div>
                ${waveMarkersHtml}
              </div>
              <div class="pxw-wave-ticks" aria-hidden="true">${waveTicksHtml}</div>
              <div class="pxw-wave-insight">
                <strong>0${activeWaveItem.index} ${escapeHtml(activeWaveItem.zoneName)}</strong> ·
                f ≈ ${escapeHtml(activeWaveItem.freqLabel)} ·
                <strong>λ/2 = ${escapeHtml(activeWaveItem.halfWaveLabel)}</strong>${activeWaveItem.isOptical ? '' : ` · 尺度比 ${activeWaveItem.ratio}×`} ·
                <span class="pxw-wave-regime" data-regime="${activeWaveItem.regimeId}">${escapeHtml(activeWaveItem.regimeLabel)}</span>
                — ${escapeHtml(activeWaveItem.insightZh)}
              </div>
            </div>
          `
          : '';

      // Upgrade 1: Active Guided Tour Banner inside Modal
      let tourBannerHtml = '';
      let activeTourStops = [];
      let activeTourObj = null;
      if (state.activeTourId) {
        activeTourObj = CURATED_TOURS.find((t) => t.id === state.activeTourId) || null;
        if (activeTourObj) {
          activeTourStops = resolveTourStops(activeTourObj, LIVE_PLATFORMS);
          const stopObj = activeTourStops[state.activeTourStopIdx];
          if (stopObj) {
            const isFirst = state.activeTourStopIdx <= 0;
            const isLast = state.activeTourStopIdx >= activeTourStops.length - 1;
            tourBannerHtml = `
              <div class="pxw-tour-banner" data-testid="modal-tour-banner">
                <div class="pxw-tour-banner-text">
                  <div class="pxw-tour-banner-kicker">${activeTourObj.code} · 第 ${state.activeTourStopIdx + 1} / ${activeTourStops.length} 站 · ${escapeHtml(activeTourObj.titleZh)}</div>
                  <p class="pxw-tour-banner-story">${escapeHtml(stopObj.storyZh)}</p>
                </div>
                <div class="pxw-tour-banner-nav">
                  <button type="button" class="pxw-btn" data-tour-prev ${isFirst ? 'disabled' : ''}>← 上一站</button>
                  <button type="button" class="pxw-btn pxw-btn-primary" data-tour-next>${isLast ? '完成导览 ✓' : '下一站 →'}</button>
                  <button type="button" class="pxw-btn" data-tour-exit>退出导览</button>
                </div>
              </div>
            `;
          }
        }
      }

      const bmKey = `hotspot:${platform.id}:${activeHotspot.id}`;
      const isBookmarked = (state.notebook.bookmarks || []).some((b) => b.key === bmKey);

      const scanLayerHtml =
        state.viewMode === 'scan'
          ? `
            <div
              class="pxw-scan-xray-layer"
              data-scan-xray-layer
              style="clip-path:inset(0 ${100 - splitPct}% 0 0)"
            >
              <img
                src="${escapeHtml(platform.image)}"
                alt=""
                class="pxw-scan-xray-img"
                referrerpolicy="no-referrer"
              />
              <div class="pxw-stage-wireframe" style="opacity:1">
                ${renderPlatformWireframeSvg(platform, activeHotspot.id)}
              </div>
              ${beamOverlayHtml}
            </div>
            <span class="pxw-scan-tag pxw-scan-tag-left" data-scan-count-tag>X-Ray 透视剖面 · 已剖开 ${revealedCount} / ${platform.hotspots.length}</span>
            <span class="pxw-scan-tag pxw-scan-tag-right">实景外观（未扫描）</span>
            <div class="pxw-scan-divider" data-scan-divider style="left:${splitPct}%">
              <button
                type="button"
                class="pxw-scan-handle"
                data-scan-handle
                role="slider"
                aria-label="左右拖动 X-Ray 透视扫描线"
                aria-valuemin="4"
                aria-valuemax="96"
                aria-valuenow="${Math.round(splitPct)}"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                  <path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>
                </svg>
              </button>
            </div>
            ${stageHudHtml}
          `
          : state.viewMode === 'xray'
            ? `
              <div class="pxw-stage-wireframe">
                ${renderPlatformWireframeSvg(platform, activeHotspot.id)}
              </div>
              ${beamOverlayHtml}
              ${stageHudHtml}
            `
            : '';

      const stageCaptionHtml =
        state.viewMode === 'scan'
          ? '<p class="pxw-scan-caption">拖动青色激光扫描线或点击「自动扫描」：左侧实时剖开隐藏天线三维结构，右侧保留完整工业外观。</p>'
          : state.viewMode === 'exterior'
            ? '<p class="pxw-scan-caption">纯实景外观模式：隐藏全部标线与剖面窗，直观感受隐藏式天线在整机上的隐蔽程度。</p>'
            : cutawayMode === 'focus'
              ? '<p class="pxw-scan-caption">智能聚焦透视：画面仅浮现当前选中天线的硬件剖面窗，悬停其余编号即时预览，亦可在右下角一键展开全部 5 处。</p>'
              : '<p class="pxw-scan-caption">全机 5 处剖面总览：全部硬件剖面窗已在远景就位，点击任意窗格或编号可切换右侧深度档案。</p>';

      modalHost.innerHTML = `
        <div class="pxw-modal-backdrop" data-modal-backdrop>
          <div class="pxw-modal" role="dialog" aria-modal="true" aria-labelledby="pxw-explorer-title">
            <div class="pxw-modal-head">
              <div class="pxw-modal-title-block">
                <span class="pxw-modal-kicker">${platform.id} · ${escapeHtml(domain?.nameZh || '')} · 光学暗房剖面透视</span>
                <h2 id="pxw-explorer-title" class="pxw-modal-title">${escapeHtml(platform.nameZh)}</h2>
              </div>
              <div class="pxw-modal-controls">
                <div class="pxw-seg-group" role="group" aria-label="视图切换">
                  <button type="button" class="pxw-seg-btn" data-view-mode="exterior" aria-pressed="${state.viewMode === 'exterior'}">实景外观</button>
                  <button type="button" class="pxw-seg-btn" data-view-mode="scan" aria-pressed="${state.viewMode === 'scan'}">扫描对比</button>
                  <button type="button" class="pxw-seg-btn" data-view-mode="xray" aria-pressed="${state.viewMode === 'xray'}">剖面透视</button>
                </div>
                <button type="button" class="pxw-btn" data-compare-with-this>对比</button>
                <button type="button" class="pxw-btn" data-prev-platform aria-label="上一个平台">←</button>
                <button type="button" class="pxw-btn" data-next-platform aria-label="下一个平台">→</button>
                <button type="button" class="pxw-btn" data-close-modal aria-label="关闭平台透视窗口">关闭</button>
              </div>
            </div>
            ${tourBannerHtml}

            <div class="pxw-modal-body">
              <div class="pxw-viewer-col">
                <div class="pxw-stage" data-mode="${state.viewMode}" data-cutaway-mode="${cutawayMode}" data-testid="platform-xray-stage">
                  <img
                    src="${escapeHtml(platform.image)}"
                    alt="${escapeHtml(platform.nameZh)} 透视视图"
                    class="pxw-stage-img"
                    referrerpolicy="no-referrer"
                  />
                  ${scanLayerHtml}
                  ${cutawayOverlayHtml}
                  ${pinsHtml}
                </div>
                ${beamLegendHtml}
                ${stageCaptionHtml}

                <div class="pxw-hotspot-strip" role="group" aria-label="天线安装位置切换">
                  ${stripHtml}
                </div>

                ${waveRulerHtml}

                <div class="pxw-challenges">
                  <strong>平台核心电磁约束：</strong>${escapeHtml((platform.emChallenges || []).join(' · '))}
                </div>

                <div class="pxw-util-bar" aria-label="档案分享、链路推演与笔记收藏工具">
                  <div class="pxw-util-group">
                    <button type="button" class="pxw-util-btn${isBookmarked ? ' is-saved' : ''}" data-toggle-bookmark aria-pressed="${isBookmarked}">${isBookmarked ? '已收藏 ✓' : '收藏笔记'}</button>
                    <button type="button" class="pxw-util-btn" data-send-to-link>带入链路沙盘</button>
                    <button type="button" class="pxw-util-btn" data-copy-deeplink>复制链接</button>
                    <button type="button" class="pxw-util-btn" data-copy-hotspot-md>复制参数</button>
                    <button type="button" class="pxw-util-btn" data-export-dossier>导出档案</button>
                  </div>
                  <div class="pxw-kbd-legend" aria-hidden="true">
                    <span><kbd class="pxw-kbd-key">←</kbd><kbd class="pxw-kbd-key">→</kbd>切热点</span>
                    <span><kbd class="pxw-kbd-key">[</kbd><kbd class="pxw-kbd-key">]</kbd>切平台</span>
                    <span><kbd class="pxw-kbd-key">B</kbd>波束</span>
                    <span><kbd class="pxw-kbd-key">F</kbd>收藏</span>
                  </div>
                </div>
              </div>

              <div class="pxw-dossier-col" data-testid="platform-hotspot-dossier">
                <div>
                  <div class="pxw-dossier-kicker">位置 0${activeHotspot.index} / 0${platform.hotspots.length} · ${escapeHtml(activeHotspot.zoneName)}</div>
                  <h3 class="pxw-dossier-name">${escapeHtml(activeHotspot.antennaName)}</h3>
                  <p class="pxw-dossier-type">${escapeHtml(activeHotspot.antennaType)}</p>
                </div>

                <div class="pxw-closeup-box" data-testid="platform-closeup-box">
                  ${
                    closeupRender
                      ? `
                        <div class="pxw-closeup-bar">
                          <span class="pxw-closeup-label ${showPhoto ? '' : 'is-schematic'}">${showPhoto ? (closeupRender.isPlatformSpecific ? '平台定制三维硬件特写' : '实物三维硬件特写') : '电磁原理结构框图'}</span>
                          <div class="pxw-closeup-bar-actions">
                            ${
                              showPhoto
                                ? `<button type="button" class="pxw-closeup-zoom-btn" data-open-lightbox>高清放大</button>`
                                : ''
                            }
                            <div class="pxw-closeup-tabs" role="group" aria-label="天线特写视图切换">
                              <button type="button" class="pxw-closeup-tab" data-closeup-mode="photo" aria-pressed="${showPhoto}">实物渲染</button>
                              <button type="button" class="pxw-closeup-tab" data-closeup-mode="schematic" aria-pressed="${!showPhoto}">原理框图</button>
                            </div>
                          </div>
                        </div>
                        ${
                          showPhoto
                            ? `
                              <figure class="pxw-closeup-figure">
                                <img
                                  src="${escapeHtml(closeupRender.image)}"
                                  alt="${escapeHtml(closeupRender.titleZh)}"
                                  class="pxw-closeup-photo"
                                  data-open-lightbox
                                  title="点击放大查看高清剖面细节"
                                  referrerpolicy="no-referrer"
                                />
                                <figcaption class="pxw-closeup-caption">${escapeHtml(closeupRender.captionZh)}</figcaption>
                              </figure>
                            `
                            : renderAntennaCloseupSvg(activeHotspot.schematicKind)
                        }
                      `
                      : `
                        <div class="pxw-closeup-bar">
                          <span class="pxw-closeup-label is-schematic">电磁原理结构框图</span>
                          <span class="pxw-closeup-pending">实物渲染待升级</span>
                        </div>
                        ${renderAntennaCloseupSvg(activeHotspot.schematicKind)}
                      `
                  }
                </div>

                <dl class="pxw-spec-dl">
                  <div>
                    <dt>工作频段</dt>
                    <dd>${escapeHtml(activeHotspot.freqBand)}</dd>
                  </div>
                  <div>
                    <dt>极化方式</dt>
                    <dd>${escapeHtml(activeHotspot.polarization)}</dd>
                  </div>
                  <div>
                    <dt>波束覆盖特征</dt>
                    <dd>${escapeHtml(activeBeamSpec.labelZh)}</dd>
                  </div>
                  <div>
                    <dt>典型增益</dt>
                    <dd>${escapeHtml(activeHotspot.gainTypical)}</dd>
                  </div>
                </dl>

                <div class="pxw-prose-block">
                  <h4>为何藏在这里</h4>
                  <p>${escapeHtml(activeHotspot.whyHere)}</p>
                </div>

                <div class="pxw-prose-block">
                  <h4>电磁结构与工程巧思</h4>
                  <p>${escapeHtml(activeHotspot.engineeringDetail)}</p>
                </div>

                ${
                  relatedHtml
                    ? `
                      <div class="pxw-related-box">
                        <div class="pxw-related-title">馆藏同原理 3D 展品联动</div>
                        <div class="pxw-related-links">${relatedHtml}</div>
                      </div>
                    `
                    : ''
                }
              </div>
            </div>
          </div>
        </div>
      `;

      // Bind Explorer Modal Events
      modalHost.querySelector('[data-modal-backdrop]')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModals();
      });
      modalHost.querySelector('[data-close-modal]')?.addEventListener('click', closeModals);
      modalHost.querySelector('[data-toggle-stage-cutaways]')?.addEventListener('click', () => {
        state.stageCutawayMode = state.stageCutawayMode === 'focus' ? 'all' : 'focus';
        state.showStageCutaways = state.stageCutawayMode !== 'off';
        renderModals();
      });
      modalHost.querySelector('[data-toggle-beam-overlay]')?.addEventListener('click', () => {
        state.showBeamOverlay = !state.showBeamOverlay;
        renderModals();
      });
      modalHost.querySelector('[data-tour-prev]')?.addEventListener('click', () => {
        if (activeTourObj && state.activeTourStopIdx > 0) {
          startTour(activeTourObj.id, state.activeTourStopIdx - 1);
        }
      });
      modalHost.querySelector('[data-tour-next]')?.addEventListener('click', () => {
        if (!activeTourObj) return;
        if (state.activeTourStopIdx + 1 < activeTourStops.length) {
          startTour(activeTourObj.id, state.activeTourStopIdx + 1);
        } else {
          state.notebook = markTourCompleted(state.notebook, activeTourObj.id);
          saveFieldNotebook(storage, state.notebook);
          closeModals();
          setWing('platforms');
          setWingMode('tours');
        }
      });
      modalHost.querySelector('[data-tour-exit]')?.addEventListener('click', () => {
        state.activeTourId = null;
        state.activeTourStopIdx = 0;
        renderModals();
      });
      modalHost.querySelector('[data-toggle-bookmark]')?.addEventListener('click', () => {
        const res = toggleBookmark(state.notebook, {
          key: bmKey,
          kind: 'hotspot',
          platformId: platform.id,
          hotspotId: activeHotspot.id,
          titleZh: `${platform.id} · ${platform.nameZh} — ${activeHotspot.antennaName}`,
          subtitleZh: `位置 0${activeHotspot.index} ${activeHotspot.zoneName} · ${activeHotspot.freqBand.split('（')[0]}`,
        });
        state.notebook = res.notebook;
        saveFieldNotebook(storage, state.notebook);
        renderModals();
      });
      modalHost.querySelector('[data-send-to-link]')?.addEventListener('click', () => {
        sendHotspotToLinkSandbox(platform, activeHotspot);
      });
      modalHost.querySelector('[data-compare-with-this]')?.addEventListener('click', () => {
        if (state.compareB === platform.id) {
          state.compareB = state.compareA;
        }
        state.compareA = platform.id;
        closeModals();
        setWing('platforms');
        setWingMode('compare');
      });
      modalHost.querySelector('[data-prev-platform]')?.addEventListener('click', () => {
        const prev = LIVE_PLATFORMS[(pIdx - 1 + LIVE_PLATFORMS.length) % LIVE_PLATFORMS.length];
        openPlatform(prev.id);
      });
      modalHost.querySelector('[data-next-platform]')?.addEventListener('click', () => {
        const next = LIVE_PLATFORMS[(pIdx + 1) % LIVE_PLATFORMS.length];
        openPlatform(next.id);
      });
      modalHost.querySelectorAll('[data-view-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.viewMode = btn.dataset.viewMode;
          syncDeepLinkHash();
          renderModals();
        });
      });
      modalHost.querySelectorAll('[data-closeup-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.closeupMode = btn.dataset.closeupMode;
          renderModals();
        });
      });
      modalHost.querySelectorAll('[data-open-lightbox]').forEach((el) => {
        el.addEventListener('click', () => {
          if (!closeupRender) return;
          openLightbox({
            image: closeupRender.image,
            titleZh: `${platform.id} · ${activeHotspot.antennaName}`,
            captionZh: closeupRender.captionZh,
            kicker: `${platform.nameZh} · 位置 0${activeHotspot.index} · ${activeHotspot.zoneName}`,
          });
        });
      });
      modalHost.querySelectorAll('[data-select-hotspot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.activeHotspotId = btn.dataset.selectHotspot;
          recordExploration(platform.id, state.activeHotspotId);
          syncDeepLinkHash();
          renderModals();
        });
      });
      modalHost.querySelector('[data-copy-deeplink]')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const hash = buildPlatformDeepLink({
          platformId: platform.id,
          hotspotId: activeHotspot.id,
          viewMode: state.viewMode,
        });
        const fullUrl = `${location.origin}${location.pathname}${location.search}${hash}`;
        copyTextToClipboard(fullUrl).then(() => {
          btn.textContent = '已复制链接';
          btn.classList.add('is-done');
          setTimeout(() => {
            btn.textContent = '复制链接';
            btn.classList.remove('is-done');
          }, 1800);
        });
      });
      modalHost.querySelector('[data-copy-hotspot-md]')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const md = buildPlatformDossierMarkdown(platform, domain?.nameZh || '', activeHotspot);
        copyTextToClipboard(md).then(() => {
          btn.textContent = '已复制参数';
          btn.classList.add('is-done');
          setTimeout(() => {
            btn.textContent = '复制参数';
            btn.classList.remove('is-done');
          }, 1800);
        });
      });
      modalHost.querySelector('[data-export-dossier]')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const html = buildPlatformDossierHtml(platform, domain?.nameZh || '');
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${platform.id}-${platform.nameZh.replace(/[^\u4e00-\u9fa5A-Za-z0-9_-]+/g, '')}-天线透视档案.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        btn.textContent = '已导出 HTML';
        btn.classList.add('is-done');
        setTimeout(() => {
          btn.textContent = '导出档案';
          btn.classList.remove('is-done');
        }, 1800);
      });
      modalHost.querySelectorAll('[data-jump-exhibit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const exId = btn.dataset.jumpExhibit;
          closeModals({ syncHash: false });
          setWing('principles', { syncHash: false });
          if (typeof window.__openMuseumExhibitById === 'function') {
            window.__openMuseumExhibitById(exId);
          } else {
            location.hash = '#' + exId;
          }
        });
      });

      // Bind interactive X-Ray split-curtain dragging, Auto-Scan sweep & live progressive peel-open
      if (state.viewMode === 'scan') {
        const stageEl = modalHost.querySelector('[data-testid="platform-xray-stage"]');
        const xrayLayer = modalHost.querySelector('[data-scan-xray-layer]');
        const dividerEl = modalHost.querySelector('[data-scan-divider]');
        const handleEl = modalHost.querySelector('[data-scan-handle]');
        const autoBtn = modalHost.querySelector('[data-auto-scan]');
        const countTag = modalHost.querySelector('[data-scan-count-tag]');
        const scanItems = Array.from(modalHost.querySelectorAll('[data-scan-item-x]'));
        const scanPins = Array.from(modalHost.querySelectorAll('[data-scan-anchor-x]'));

        const applySplit = (nextPct) => {
          const clamped = clampSplitPercent(nextPct);
          state.scanSplit = clamped;
          if (xrayLayer) xrayLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
          if (dividerEl) dividerEl.style.left = `${clamped}%`;
          if (handleEl) handleEl.setAttribute('aria-valuenow', String(Math.round(clamped)));

          let openCount = 0;
          for (const pin of scanPins) {
            const ax = Number(pin.getAttribute('data-scan-anchor-x'));
            const revealed = ax <= clamped;
            pin.classList.toggle('is-hidden-unscanned', !revealed);
            if (revealed) openCount++;
          }
          for (const el of scanItems) {
            const ax = Number(el.getAttribute('data-scan-item-x'));
            el.classList.toggle('is-revealed', ax <= clamped);
          }
          if (countTag) {
            countTag.textContent = `X-Ray 透视剖面 · 已剖开 ${openCount} / ${platform.hotspots.length}`;
          }
        };

        const runAutoScan = () => {
          if (state.scanAnimFrame !== null) {
            stopScanAnimation();
            if (autoBtn) {
              autoBtn.setAttribute('aria-pressed', 'false');
              autoBtn.textContent = '自动扫描';
            }
            return;
          }
          if (autoBtn) {
            autoBtn.setAttribute('aria-pressed', 'true');
            autoBtn.textContent = '停止扫描';
          }
          const durationMs = 2600;
          const startTime = performance.now();
          const tick = (now) => {
            const t = Math.min(1, (now - startTime) / durationMs);
            // Smooth sweep: 10% -> 92% -> 58%
            let pct;
            if (t < 0.65) {
              const p = t / 0.65;
              const eased = 0.5 - Math.cos(p * Math.PI) / 2;
              pct = 10 + eased * 82;
            } else {
              const p = (t - 0.65) / 0.35;
              const eased = 0.5 - Math.cos(p * Math.PI) / 2;
              pct = 92 - eased * 34;
            }
            applySplit(pct);
            if (t < 1 && state.openPlatformId && state.viewMode === 'scan') {
              state.scanAnimFrame = requestAnimationFrame(tick);
            } else {
              state.scanAnimFrame = null;
              if (autoBtn) {
                autoBtn.setAttribute('aria-pressed', 'false');
                autoBtn.textContent = '自动扫描';
              }
            }
          };
          state.scanAnimFrame = requestAnimationFrame(tick);
        };

        autoBtn?.addEventListener('click', runAutoScan);

        const updateFromPointer = (clientX) => {
          if (!stageEl) return;
          const rect = stageEl.getBoundingClientRect();
          if (rect.width <= 0) return;
          const pct = ((clientX - rect.left) / rect.width) * 100;
          applySplit(pct);
        };

        let dragging = false;
        if (stageEl) {
          stageEl.addEventListener('pointerdown', (e) => {
            if (e.target.closest('[data-select-hotspot], [data-toggle-beam-overlay], [data-auto-scan]')) return;
            stopScanAnimation();
            if (autoBtn) {
              autoBtn.setAttribute('aria-pressed', 'false');
              autoBtn.textContent = '自动扫描';
            }
            dragging = true;
            stageEl.setPointerCapture?.(e.pointerId);
            updateFromPointer(e.clientX);
          });
          stageEl.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            updateFromPointer(e.clientX);
          });
          stageEl.addEventListener('pointerup', (e) => {
            dragging = false;
            stageEl.releasePointerCapture?.(e.pointerId);
          });
          stageEl.addEventListener('pointercancel', () => {
            dragging = false;
          });
        }

        if (handleEl) {
          handleEl.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              e.stopPropagation();
              stopScanAnimation();
              applySplit(state.scanSplit - 5);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              e.stopPropagation();
              stopScanAnimation();
              applySplit(state.scanSplit + 5);
            }
          });
        }
      }
      return;
    }

    if (state.showCatalog35) {
      const groupsHtml = PLATFORM_DOMAINS.map((d) => {
        const items = PLATFORM_CATALOG_35.filter((x) => x.domainId === d.id);
        const liveN = items.filter((x) => x.status === 'live').length;
        const rowsHtml = items
          .map(
            (item) => `
              <div class="pxw-cat-row">
                <span class="pxw-cat-id">${item.id}</span>
                <span class="pxw-cat-name">${escapeHtml(item.nameZh)}</span>
                <span class="pxw-cat-row-antennas">${escapeHtml(item.keyAntennas.join(' · '))}</span>
                <span>
                  ${
                    item.status === 'live'
                      ? `<button type="button" class="pxw-cat-live-btn" data-open-live="${item.id}">已上线 · 透视</button>`
                      : `<span class="pxw-cat-planned">第 ${item.batch} 批规划</span>`
                  }
                </span>
              </div>
            `
          )
          .join('');
        return `
          <div>
            <div class="pxw-cat-group-head">
              <h3 class="pxw-cat-group-title">${d.code} · ${escapeHtml(d.nameZh)}</h3>
              <span class="pxw-cat-group-count">已上线 ${liveN} / ${items.length}</span>
            </div>
            <div class="pxw-cat-list">${rowsHtml}</div>
          </div>
        `;
      }).join('');

      modalHost.innerHTML = `
        <div class="pxw-modal-backdrop" data-modal-backdrop>
          <div class="pxw-catalog-modal" role="dialog" aria-modal="true" aria-labelledby="pxw-cat35-title">
            <div class="pxw-modal-head">
              <div class="pxw-modal-title-block">
                <span class="pxw-modal-kicker">PLATFORM X-RAY MASTER DIRECTORY · 7 大领域 / ${PLATFORM_CATALOG_35.length} 座平台</span>
                <h2 id="pxw-cat35-title" class="pxw-modal-title">${PLATFORM_CATALOG_35.length} 平台全谱系策展名录</h2>
              </div>
              <button type="button" class="pxw-btn" data-close-modal aria-label="关闭 ${PLATFORM_CATALOG_35.length} 平台名录">关闭</button>
            </div>
            <div class="pxw-catalog-body">
              ${groupsHtml}
            </div>
          </div>
        </div>
      `;

      modalHost.querySelector('[data-modal-backdrop]')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModals();
      });
      modalHost.querySelector('[data-close-modal]')?.addEventListener('click', closeModals);
      modalHost.querySelectorAll('[data-open-live]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setWing('platforms');
          openPlatform(btn.dataset.openLive);
        });
      });
      return;
    }

    modalHost.innerHTML = '';
  }

  // Global keyboard shortcuts: Escape, Left/Right hotspots, [/] platforms, B beam, F bookmark
  window.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (state.lightbox) {
      if (e.key === 'Escape') {
        closeLightbox();
      }
      return;
    }
    if (!state.openPlatformId && !state.showCatalog35) return;
    if (e.key === 'Escape') {
      closeModals();
      return;
    }
    if (!state.openPlatformId) return;

    const pIdx = LIVE_PLATFORMS.findIndex((x) => x.id === state.openPlatformId);
    const p = LIVE_PLATFORMS[pIdx];
    if (!p) return;

    if (
      (e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
      !document.activeElement?.hasAttribute('data-scan-handle')
    ) {
      if (p.hotspots.length < 2) return;
      e.preventDefault();
      const curIdx = Math.max(0, p.hotspots.findIndex((h) => h.id === state.activeHotspotId));
      const step = e.key === 'ArrowRight' ? 1 : -1;
      const next = p.hotspots[(curIdx + step + p.hotspots.length) % p.hotspots.length];
      state.activeHotspotId = next.id;
      recordExploration(p.id, next.id);
      syncDeepLinkHash();
      renderModals();
    } else if (e.key === '[' || e.key === ']') {
      e.preventDefault();
      const step = e.key === ']' ? 1 : -1;
      const nextPlat = LIVE_PLATFORMS[(pIdx + step + LIVE_PLATFORMS.length) % LIVE_PLATFORMS.length];
      openPlatform(nextPlat.id);
    } else if (e.key === 'b' || e.key === 'B') {
      if (state.viewMode !== 'exterior') {
        e.preventDefault();
        state.showBeamOverlay = !state.showBeamOverlay;
        renderModals();
      }
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      const activeHot = findHotspot(p, state.activeHotspotId);
      if (activeHot) {
        const res = toggleBookmark(state.notebook, {
          key: `hotspot:${p.id}:${activeHot.id}`,
          kind: 'hotspot',
          platformId: p.id,
          hotspotId: activeHot.id,
          titleZh: `${p.id} · ${p.nameZh} — ${activeHot.antennaName}`,
          subtitleZh: `位置 0${activeHot.index} ${activeHot.zoneName} · ${activeHot.freqBand.split('（')[0]}`,
        });
        state.notebook = res.notebook;
        saveFieldNotebook(storage, state.notebook);
        renderModals();
      }
    }
  });

  // Feature 5: Bidirectional reverse links + exhibit bookmarking inside the 223-exhibit specimen detail modal
  function syncExhibitModalReverseLinks() {
    const dialog = document.querySelector('[role="dialog"][aria-labelledby="specimen-modal-title"]');
    if (!dialog) return;
    const rightCol = dialog.querySelector('.lg\\:col-span-5');
    if (!rightCol) return;

    const noText = dialog.querySelector('.font-mono')?.textContent || '';
    const match = noText.match(/NO\.(\d+)/i);
    const exhibitId = match ? match[1] : null;
    const exhibitTitle =
      dialog.querySelector('#specimen-modal-title')?.textContent?.trim() || `NO.${exhibitId || ''}`;
    const existing = rightCol.querySelector('[data-pxw-reverse-panel]');

    if (!exhibitId) {
      if (existing) existing.remove();
      return;
    }

    if (existing && existing.dataset.exhibitId === exhibitId) return;
    if (existing) existing.remove();

    const sightings = exhibitPlatformIndex.get(exhibitId) || [];
    const uniquePlatformCount = new Set(sightings.map((s) => s.platformId)).size;
    const exBmKey = `exhibit:${exhibitId}`;
    const panel = document.createElement('section');
    panel.className = 'pxw-rev-panel';
    panel.setAttribute('data-pxw-reverse-panel', '');
    panel.setAttribute('data-testid', 'exhibit-reverse-platforms');
    panel.dataset.exhibitId = exhibitId;
    panel.setAttribute('aria-label', '实战搭载平台反向透视与笔记收藏');

    const renderSightingsList = (expanded) => {
      const isExSaved = (state.notebook.bookmarks || []).some((b) => b.key === exBmKey);
      const visible = expanded ? sightings : sightings.slice(0, 3);
      const rowsHtml = visible
        .map(
          (s) => `
          <button
            type="button"
            class="pxw-rev-item"
            data-rev-platform="${s.platformId}"
            data-rev-hotspot="${s.hotspotId}"
            aria-label="前往 ${escapeHtml(s.platformNameZh)} 透视 ${escapeHtml(s.antennaName)}"
          >
            <img src="${escapeHtml(s.platformImage)}" alt="" class="pxw-rev-thumb" loading="lazy" referrerpolicy="no-referrer" />
            <div class="pxw-rev-info">
              <div class="pxw-rev-plat">${s.platformId} · ${escapeHtml(s.platformNameZh)}</div>
              <div class="pxw-rev-zone">0${s.hotspotIndex} · ${escapeHtml(s.zoneName)} · ${escapeHtml(s.freqBand.split('（')[0])}</div>
            </div>
            <span class="pxw-rev-go">剖面透视 →</span>
          </button>`
        )
        .join('');

      const remaining = sightings.length - visible.length;
      panel.innerHTML = `
        <div class="pxw-rev-head">
          <span class="pxw-rev-kicker">${sightings.length > 0 ? '实战搭载平台 · 反向透视' : '个人探索图鉴 · 展品收藏'}</span>
          <div class="pxw-rev-actions">
            ${sightings.length > 0 ? `<span class="pxw-rev-count">${uniquePlatformCount} 座平台 · ${sightings.length} 处实装</span>` : ''}
            <button type="button" class="pxw-rev-save${isExSaved ? ' is-saved' : ''}" data-rev-save-exhibit aria-pressed="${isExSaved}">${isExSaved ? '已收藏 ✓' : '收藏该展品'}</button>
          </div>
        </div>
        ${sightings.length > 0 ? `<div class="pxw-rev-list">${rowsHtml}</div>` : ''}
        ${
          sightings.length > 3
            ? `<button type="button" class="pxw-rev-more" data-rev-toggle>${expanded ? '收起搭载列表' : `展开其余 ${remaining} 处真实搭载案例`}</button>`
            : ''
        }
      `;

      panel.querySelector('[data-rev-save-exhibit]')?.addEventListener('click', () => {
        const res = toggleBookmark(state.notebook, {
          key: exBmKey,
          kind: 'exhibit',
          exhibitId,
          titleZh: `NO.${exhibitId} · ${exhibitTitle}`,
          subtitleZh:
            sightings.length > 0
              ? `223 馆藏原理展品 · 关联 ${uniquePlatformCount} 座实战搭载平台`
              : '223 馆藏电磁原理展品',
        });
        state.notebook = res.notebook;
        saveFieldNotebook(storage, state.notebook);
        renderSightingsList(expanded);
      });

      panel.querySelectorAll('[data-rev-platform]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pid = btn.dataset.revPlatform;
          const hid = btn.dataset.revHotspot;
          dialog.querySelector('button[aria-label="关闭鉴赏详情"]')?.click();
          setWing('platforms', { syncHash: false });
          openPlatform(pid, hid, { viewMode: 'scan', syncHash: true });
        });
      });

      panel.querySelector('[data-rev-toggle]')?.addEventListener('click', () => {
        renderSightingsList(!expanded);
      });
    };

    renderSightingsList(false);
    // Insert cleanly right after the mobile-only back button (or at the top of the right archival column)
    const firstChild = rightCol.firstElementChild;
    if (firstChild && firstChild.tagName === 'BUTTON') {
      rightCol.insertBefore(panel, firstChild.nextSibling);
    } else {
      rightCol.prepend(panel);
    }
  }

  const specimenObserver = new MutationObserver(() => {
    syncExhibitModalReverseLinks();
  });
  specimenObserver.observe(document.body, { childList: true, subtree: true });

  // Apply URL deep-links on hashchange & initial boot
  function applyDeepLinkFromHash() {
    const parsed = parsePlatformDeepLink(location.hash);
    if (!parsed.isPlatforms) return;
    setWing('platforms', { syncHash: false });
    if (parsed.platformId && platformById[parsed.platformId]) {
      openPlatform(parsed.platformId, parsed.hotspotId, {
        viewMode: parsed.viewMode,
        syncHash: false,
      });
    }
  }
  window.addEventListener('hashchange', applyDeepLinkFromHash);

  // Expose programmatic open helper
  window.__openPlatformXRay = (id, hotspotId = null, viewMode = null) => {
    setWing('platforms', { syncHash: false });
    if (id) {
      openPlatform(id, hotspotId, { viewMode, syncHash: true });
    } else {
      syncDeepLinkHash();
    }
  };

  if (state.activeWing === 'platforms') {
    applyDeepLinkFromHash();
  }
  syncExhibitModalReverseLinks();
  return true;
}

function boot() {
  if (initPlatformXRayWing()) return;
  const obs = new MutationObserver(() => {
    if (initPlatformXRayWing()) obs.disconnect();
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
