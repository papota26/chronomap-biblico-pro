import L from 'leaflet';
import type { Character, MonumentOrCity, MonumentStatus, MonumentType } from '@/types/bible';
import { ROLE_META } from '@/data';
import { initials } from '@/lib/search';

export const GOLD = '#C59B27';
export const TERRACOTTA = '#B85042';
export const SAND = '#F4EFE6';
export const INK = '#2F2A24';

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

/** Glifos SVG por tipo de monumento (24×24). */
function monumentGlyph(type: MonumentType, fill: string, ruins: boolean): string {
  const stroke = INK;
  const crack = ruins
    ? `<path d="M7 9 L10 13 L8 16 M15 8 L13 12 L16 15" stroke="${SAND}" stroke-width="1.4" fill="none"/>`
    : '';
  switch (type) {
    case 'Ciudad':
      return ruins
        ? `<path d="M3 21 V12 H6 V10 H8 V14 H11 V9 H13 V11 H16 V15 H18 V12 H21 V21 Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/>${crack}`
        : `<path d="M3 21 V9 H5 V7 H7 V9 H9 V12 H11 V5 H13 V3 H15 V5 H17 V12 H19 V9 H21 V21 Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/><rect x="10.5" y="15" width="3" height="6" fill="${SAND}"/>`;
    case 'Templo':
      return ruins
        ? `<path d="M3 21 H21 V19 H3 Z" fill="${fill}" stroke="${stroke}"/><rect x="5" y="12" width="2.5" height="7" fill="${fill}" stroke="${stroke}" stroke-width=".8"/><rect x="10.5" y="15" width="2.5" height="4" fill="${fill}" stroke="${stroke}" stroke-width=".8"/><rect x="16" y="10" width="2.5" height="9" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`
        : `<path d="M2 9 L12 3 L22 9 Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/><path d="M3 21 H21 V19 H3 Z" fill="${fill}" stroke="${stroke}"/><g fill="${fill}" stroke="${stroke}" stroke-width=".8"><rect x="4.5" y="10" width="2.5" height="9"/><rect x="9" y="10" width="2.5" height="9"/><rect x="13" y="10" width="2.5" height="9"/><rect x="17" y="10" width="2.5" height="9"/></g>`;
    case 'Altar':
      return `<g fill="${fill}" stroke="${stroke}" stroke-width="1"><rect x="4" y="16" width="16" height="5" rx="1"/><rect x="6" y="11" width="12" height="5" rx="1"/>${
        ruins ? '' : '<rect x="8" y="7" width="8" height="4" rx="1"/>'
      }</g>${ruins ? '' : `<path d="M12 2 C10 4 14 5 12 7 C15 5 13 3 12 2 Z" fill="${TERRACOTTA}"/>`}`;
    case 'Fortaleza':
      return `<path d="M3 21 V8 H6 V5 H8 V8 H10 V5 H14 V8 H16 V5 H18 V8 H21 V21 Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/><path d="M10 21 V15 A2 2 0 0 1 14 15 V21 Z" fill="${SAND}"/>${crack}`;
    case 'Tumba':
      return `<path d="M3 21 C3 11 7 6 12 6 C17 6 21 11 21 21 Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/><circle cx="12" cy="16" r="3.2" fill="${INK}" opacity=".75"/>`;
  }
}

const iconCache = new Map<string, L.DivIcon>();
const cached = (key: string, make: () => L.DivIcon) => {
  let icon = iconCache.get(key);
  if (!icon) {
    icon = make();
    iconCache.set(key, icon);
  }
  return icon;
};

export function monumentIcon(m: MonumentOrCity, status: MonumentStatus, showLabel: boolean): L.DivIcon {
  return cached(`m:${m.id}:${status}:${showLabel}`, () => {
    const ruins = status === 'ruins';
    const fill = ruins ? TERRACOTTA : GOLD;
    const size = m.importance === 1 ? 26 : 22;
    const label = showLabel
      ? `<span class="map-label ${ruins ? 'map-label--ruins' : ''} ${m.importance === 1 ? 'map-label--major' : ''}">${escapeHtml(
          m.name,
        )}</span>`
      : '';
    return L.divIcon({
      className: 'monument-marker',
      html: `<div class="monument-inner ${ruins ? 'is-ruins' : ''}"><svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${monumentGlyph(
        m.type,
        fill,
        ruins,
      )}</svg>${label}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  });
}

export function characterIcon(c: Character): L.DivIcon {
  return cached(`c:${c.id}`, () => {
    const color = ROLE_META[c.role].color;
    return L.divIcon({
      className: 'character-marker',
      html: `<div class="char-dot" style="--role:${color}"><span>${initials(c.name)}</span></div><span class="map-label map-label--char">${escapeHtml(
        c.name,
      )}</span>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });
  });
}

export function pulseIcon(c: Character, alive: boolean): L.DivIcon {
  return cached(`p:${c.id}:${alive}`, () =>
    L.divIcon({
      className: 'pulse-marker',
      html: `<div class="pulse ${alive ? '' : 'pulse--inactive'}"><span class="pulse-ring"></span><span class="pulse-ring pulse-ring--2"></span><div class="pulse-core"><span>${initials(
        c.name,
      )}</span></div></div><span class="map-label map-label--selected">${escapeHtml(c.name)}</span>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    }),
  );
}

export function stepIcon(steps: number[], state: 'past' | 'active' | 'future'): L.DivIcon {
  const text = steps.length > 3 ? `${steps[0]}…${steps[steps.length - 1]}` : steps.join('·');
  return cached(`s:${text}:${state}`, () => {
    const w = Math.max(24, 10 + text.length * 7);
    return L.divIcon({
      className: 'step-marker',
      html: `<div class="step-node step-node--${state}" style="min-width:${w}px">${text}</div>`,
      iconSize: [w, 24],
      iconAnchor: [w / 2, 12],
    });
  });
}

export function regionIcon(name: string, size: 'lg' | 'md' | 'sm', water?: boolean): L.DivIcon {
  return cached(`r:${name}:${size}`, () =>
    L.divIcon({
      className: 'region-marker',
      html: `<span class="region-label region-label--${size} ${water ? 'region-label--water' : ''}">${escapeHtml(name)}</span>`,
      iconSize: [0, 0],
    }),
  );
}

export function clusterIcon(count: number): L.DivIcon {
  const size = count < 5 ? 38 : count < 15 ? 46 : 54;
  return L.divIcon({
    className: 'cluster-marker',
    html: `<div class="cluster" style="width:${size}px;height:${size}px"><span>${count}</span></div>`,
    iconSize: [size, size],
  });
}
