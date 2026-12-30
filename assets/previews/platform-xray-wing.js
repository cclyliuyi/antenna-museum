// Interactive Platform X-Ray Wing ("搭载平台透视馆")
// Integrates cleanly with the existing 223-exhibit Antenna Museum without altering principle gallery state.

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

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
    .pxw-link-btn:focus-visible {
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
    .pxw-toolbar-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.6rem;
    }
    .pxw-btn {
      display: inline-flex;
      align-items: center;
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
      transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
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
      padding: 0.32rem 0.5rem;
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

    /* Left Interactive Viewport */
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
    }
    .pxw-stage-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: filter 200ms ease, opacity 200ms ease;
    }
    .pxw-stage[data-mode="xray"] .pxw-stage-img {
      filter: brightness(0.66) contrast(1.08) saturate(0.72);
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
    .pxw-hotspot-pin {
      position: absolute;
      transform: translate(-50%, -50%);
      min-width: 30px;
      height: 30px;
      padding: 0 0.35rem;
      border-radius: 9999px;
      background: rgba(15, 23, 42, 0.9);
      border: 2px solid #5EEAD4;
      color: #FFFFFF !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.38);
      transition: transform 150ms ease, background-color 150ms ease, border-color 150ms ease;
      z-index: 4;
    }
    .pxw-hotspot-pin:hover {
      transform: translate(-50%, -50%) scale(1.12);
      background: #0F766E !important;
      color: #FFFFFF !important;
    }
    .pxw-hotspot-pin[aria-pressed="true"] {
      transform: translate(-50%, -50%) scale(1.18);
      background: #B45309 !important;
      border-color: #FEF3C7;
      color: #FFFFFF !important;
      z-index: 6;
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
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.42rem 0.65rem;
      background: #FFFFFF;
      border-bottom: 1px solid #E2E8F0;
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
    .pxw-closeup-figure {
      margin: 0;
      background: #EEF1F5;
    }
    .pxw-closeup-photo {
      display: block;
      width: 100%;
      height: auto;
      background: #0F172A;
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

    /* 35-Platform Directory Modal */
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

    @media (prefers-reduced-motion: reduce) {
      .pxw-card, .pxw-card-img, .pxw-card-xray, .pxw-stage-img, .pxw-stage-wireframe, .pxw-hotspot-pin {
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

  const state = {
    activeWing: location.hash === '#platforms' ? 'platforms' : 'principles',
    domainId: 'all',
    query: '',
    openPlatformId: null,
    activeHotspotId: null,
    viewMode: 'xray', // 'xray' | 'exterior'
    closeupMode: 'photo', // 'photo' | 'schematic'
    showCatalog35: false,
  };

  // 1. Add clean single-line nav jump link to header nav (before the primary CTA button)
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
    // Also ensure clicking "馆藏标本" or "多维筛选" switches back to principles wing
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
      悬停整机查看剖面透视 · 点击天线热点展开特写与原理解析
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

  // Modal container attached to body
  const modalHost = document.createElement('div');
  modalHost.id = 'pxw-modal-host';
  document.body.appendChild(modalHost);

  function setWing(nextWing) {
    state.activeWing = nextWing === 'platforms' ? 'platforms' : 'principles';
    const isPlatforms = state.activeWing === 'platforms';
    filtersEl.hidden = isPlatforms;
    collectionEl.hidden = isPlatforms;
    wingSection.hidden = !isPlatforms;

    switcherWrap.querySelectorAll('[data-wing]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.wing === state.activeWing));
    });

    if (isPlatforms) renderGallery();
  }

  function openPlatform(platformId, hotspotId = null) {
    const p = LIVE_PLATFORMS.find((x) => x.id === platformId);
    if (!p) return;
    state.openPlatformId = p.id;
    state.activeHotspotId = findHotspot(p, hotspotId)?.id || null;
    state.viewMode = 'xray';
    state.showCatalog35 = false;
    renderModals();
  }

  function closeModals() {
    state.openPlatformId = null;
    state.showCatalog35 = false;
    renderModals();
  }

  function renderGallery() {
    const filtered = filterPlatforms(LIVE_PLATFORMS, {
      domainId: state.domainId,
      query: state.query,
    });

    const domainButtonsHtml = [
      `<button type="button" class="pxw-domain-btn" data-domain="all" aria-pressed="${state.domainId === 'all'}">全部已上线 (${progress.liveCount})</button>`,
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
            <span class="pxw-domain-code">${d.code}</span>${escapeHtml(d.nameZh)} (${c.live}/${c.total})
          </button>
        `;
      }),
    ].join('');

    const cardsHtml =
      filtered.length === 0
        ? `
          <div class="pxw-empty">
            <p style="font-size:0.88rem;color:#475569;margin:0">
              ${
                state.domainId !== 'all' && (domainCounts[state.domainId]?.live || 0) === 0
                  ? `「${escapeHtml(domainMap[state.domainId]?.nameZh)}」首批展品正在制作中，当前可先点击右上角「${progress.totalCount} 平台全谱系名录」查看该领域的全部规划清单。`
                  : '当前检索条件下暂无匹配的已上线搭载平台。'
              }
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
                      <div class="pxw-card-meta">${p.id} · ${escapeHtml(domain?.nameZh || p.domainId)} · ${p.hotspots.length} 处天线</div>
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

    wingSection.innerHTML = `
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
              placeholder="搜索平台、天线位置或频段…"
              aria-label="搜索搭载平台与隐藏天线"
            />
          </div>
          <div class="pxw-toolbar-actions">
            <button type="button" class="pxw-btn pxw-btn-primary" data-open-catalog35>
              ${progress.totalCount} 平台全谱系名录（${progress.liveCount}/${progress.totalCount}）
            </button>
            ${
              state.domainId !== 'all' || state.query.trim()
                ? `<button type="button" class="pxw-btn" data-reset-filters>重置筛选</button>`
                : ''
            }
            <span class="pxw-hint-meta">显示 ${filtered.length} / ${progress.liveCount} 已上线</span>
          </div>
        </div>
        <div class="pxw-domains" role="group" aria-label="按应用领域筛选搭载平台">
          ${domainButtonsHtml}
        </div>
      </div>

      ${cardsHtml}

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
                ? `实物三维特写全面收官：共上线 ${closeupProgress.totalUniqueAssets} 张高精度实物剖面（涵盖 ${closeupProgress.renderedKinds} 类核心天线家族 + ${closeupProgress.platformSpecificOverrides} 处跨平台定制造型，覆盖 ${closeupProgress.renderedHotspots} / ${closeupProgress.totalHotspots} 处热点 · ${closeupProgress.coveredPlatforms} / ${closeupProgress.totalPlatforms} 座平台），点击任意热点可在特写框内一键切换「实物渲染 / 原理框图」。`
                : `实物三维特写升级进行中：已完成 ${closeupProgress.renderedKinds} 大高频核心天线家族实物渲染（覆盖 ${closeupProgress.renderedHotspots} / ${closeupProgress.totalHotspots} 处热点 · ${closeupProgress.coveredPlatforms} / ${closeupProgress.totalPlatforms} 座平台），点击热点可在特写框内一键切换「实物渲染 / 原理框图」。`
              : `剩余 ${progress.remainingCount} 座新增常见平台即将补全，建齐后统一升级实物级天线特写渲染。`
          }</p>
        </div>
        <button type="button" class="pxw-btn" data-open-catalog35>查看全部 ${progress.totalCount} 平台全谱系名录</button>
      </div>
    `;

    // Bind events
    const searchInput = wingSection.querySelector('[data-pxw-search]');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        const pos = e.target.selectionStart;
        renderGallery();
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
        renderGallery();
      });
    });

    wingSection.querySelectorAll('[data-reset-filters]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.domainId = 'all';
        state.query = '';
        renderGallery();
      });
    });

    wingSection.querySelectorAll('[data-open-catalog35]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.showCatalog35 = true;
        state.openPlatformId = null;
        renderModals();
      });
    });

    wingSection.querySelectorAll('[data-open-platform]').forEach((btn) => {
      btn.addEventListener('click', () => openPlatform(btn.dataset.openPlatform));
    });
  }

  function renderModals() {
    if (state.openPlatformId) {
      const pIdx = LIVE_PLATFORMS.findIndex((x) => x.id === state.openPlatformId);
      const platform = LIVE_PLATFORMS[pIdx];
      if (!platform) {
        modalHost.innerHTML = '';
        return;
      }
      const domain = domainMap[platform.domainId];
      const activeHotspot = findHotspot(platform, state.activeHotspotId);

      const pinsHtml = platform.hotspots
        .map(
          (h) => `
            <button
              type="button"
              class="pxw-hotspot-pin"
              style="left:${h.x}%;top:${h.y}%"
              data-select-hotspot="${h.id}"
              aria-pressed="${h.id === activeHotspot.id}"
              aria-label="热点 ${h.index}：${escapeHtml(h.zoneName)} — ${escapeHtml(h.antennaName)}"
              title="${h.index}. ${escapeHtml(h.zoneName)}"
            >${h.index}</button>
          `
        )
        .join('');

      const stripHtml = platform.hotspots
        .map(
          (h) => `
            <button
              type="button"
              class="pxw-strip-btn"
              data-select-hotspot="${h.id}"
              aria-pressed="${h.id === activeHotspot.id}"
            >
              <span class="pxw-strip-num">0${h.index}</span>
              <span class="pxw-strip-label">${escapeHtml(h.zoneName)}</span>
            </button>
          `
        )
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

      modalHost.innerHTML = `
        <div class="pxw-modal-backdrop" data-modal-backdrop>
          <div class="pxw-modal" role="dialog" aria-modal="true" aria-labelledby="pxw-explorer-title">
            <div class="pxw-modal-head">
              <div class="pxw-modal-title-block">
                <span class="pxw-modal-kicker">${platform.id} · ${escapeHtml(domain?.nameZh || '')} · 剖面透视与天线特写</span>
                <h2 id="pxw-explorer-title" class="pxw-modal-title">${escapeHtml(platform.nameZh)}</h2>
              </div>
              <div class="pxw-modal-controls">
                <div class="pxw-seg-group" role="group" aria-label="视图切换">
                  <button type="button" class="pxw-seg-btn" data-view-mode="exterior" aria-pressed="${state.viewMode === 'exterior'}">实景外观</button>
                  <button type="button" class="pxw-seg-btn" data-view-mode="xray" aria-pressed="${state.viewMode === 'xray'}">剖面透视</button>
                </div>
                <button type="button" class="pxw-btn" data-prev-platform aria-label="上一个平台">← 上一个</button>
                <button type="button" class="pxw-btn" data-next-platform aria-label="下一个平台">下一个 →</button>
                <button type="button" class="pxw-btn" data-close-modal aria-label="关闭平台透视窗口">关闭</button>
              </div>
            </div>

            <div class="pxw-modal-body">
              <div class="pxw-viewer-col">
                <div class="pxw-stage" data-mode="${state.viewMode}" data-testid="platform-xray-stage">
                  <img
                    src="${escapeHtml(platform.image)}"
                    alt="${escapeHtml(platform.nameZh)} 透视视图"
                    class="pxw-stage-img"
                    referrerpolicy="no-referrer"
                  />
                  <div class="pxw-stage-wireframe">
                    ${renderPlatformWireframeSvg(platform, activeHotspot.id)}
                  </div>
                  ${pinsHtml}
                </div>

                <div class="pxw-hotspot-strip" role="group" aria-label="天线安装位置切换">
                  ${stripHtml}
                </div>

                <div class="pxw-challenges">
                  <strong>平台核心电磁约束：</strong>${escapeHtml((platform.emChallenges || []).join(' · '))}
                </div>
              </div>

              <div class="pxw-dossier-col" data-testid="platform-hotspot-dossier">
                <div>
                  <div class="pxw-dossier-kicker">位置 0${activeHotspot.index} / 0${platform.hotspots.length} · ${escapeHtml(activeHotspot.zoneName)}</div>
                  <h3 class="pxw-dossier-name">${escapeHtml(activeHotspot.antennaName)}</h3>
                  <p class="pxw-dossier-type">${escapeHtml(activeHotspot.antennaType)}</p>
                </div>

                <div class="pxw-closeup-box" data-testid="platform-closeup-box">
                  ${(() => {
                    const closeupRender = getAntennaCloseupRender(activeHotspot.schematicKind, activeHotspot.id);
                    const showPhoto = Boolean(closeupRender) && state.closeupMode !== 'schematic';
                    if (closeupRender) {
                      return `
                        <div class="pxw-closeup-bar">
                          <span class="pxw-closeup-label ${showPhoto ? '' : 'is-schematic'}">${showPhoto ? (closeupRender.isPlatformSpecific ? '平台定制三维硬件特写' : '实物三维硬件特写') : '电磁原理结构框图'}</span>
                          <div class="pxw-closeup-tabs" role="group" aria-label="天线特写视图切换">
                            <button type="button" class="pxw-closeup-tab" data-closeup-mode="photo" aria-pressed="${showPhoto}">实物渲染</button>
                            <button type="button" class="pxw-closeup-tab" data-closeup-mode="schematic" aria-pressed="${!showPhoto}">原理框图</button>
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
                                  referrerpolicy="no-referrer"
                                />
                                <figcaption class="pxw-closeup-caption">${escapeHtml(closeupRender.captionZh)}</figcaption>
                              </figure>
                            `
                            : renderAntennaCloseupSvg(activeHotspot.schematicKind)
                        }
                      `;
                    }
                    return `
                      <div class="pxw-closeup-bar">
                        <span class="pxw-closeup-label is-schematic">电磁原理结构框图</span>
                        <span class="pxw-closeup-pending">实物渲染待升级</span>
                      </div>
                      ${renderAntennaCloseupSvg(activeHotspot.schematicKind)}
                    `;
                  })()}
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
                  <div style="grid-column: 1 / -1">
                    <dt>典型增益 / 覆盖特性</dt>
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
          renderModals();
        });
      });
      modalHost.querySelectorAll('[data-closeup-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.closeupMode = btn.dataset.closeupMode;
          renderModals();
        });
      });
      modalHost.querySelectorAll('[data-select-hotspot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.activeHotspotId = btn.dataset.selectHotspot;
          renderModals();
        });
      });
      modalHost.querySelectorAll('[data-jump-exhibit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const exId = btn.dataset.jumpExhibit;
          closeModals();
          if (typeof window.__openMuseumExhibitById === 'function') {
            window.__openMuseumExhibitById(exId);
          } else {
            location.hash = '#' + exId;
          }
        });
      });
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

  // Global keyboard shortcuts for explorer modal (Escape, Left/Right hotspot stepping)
  window.addEventListener('keydown', (e) => {
    if (!state.openPlatformId && !state.showCatalog35) return;
    if (e.key === 'Escape') {
      closeModals();
      return;
    }
    if (state.openPlatformId && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const p = LIVE_PLATFORMS.find((x) => x.id === state.openPlatformId);
      if (!p || p.hotspots.length < 2) return;
      const curIdx = Math.max(0, p.hotspots.findIndex((h) => h.id === state.activeHotspotId));
      const step = e.key === 'ArrowRight' ? 1 : -1;
      const next = p.hotspots[(curIdx + step + p.hotspots.length) % p.hotspots.length];
      state.activeHotspotId = next.id;
      renderModals();
    }
  });

  // Expose programmatic open helper
  window.__openPlatformXRay = (id) => {
    setWing('platforms');
    if (id) openPlatform(id);
  };

  if (state.activeWing === 'platforms') {
    setWing('platforms');
  }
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
