import test from 'node:test';
import assert from 'node:assert/strict';

import {
  THEMES,
  DEFAULT_THEME,
  THEME_CONFIGS,
  isValidTheme,
  getThemeConfig
} from '../src/styles/themeManager.js';
import { NEWTON_THEME_CSS } from '../src/styles/themeStyles.js';
import {
  THEME_STYLE_ID,
  THEME_BACKDROP_ID,
  generateBackdropContent,
  ensureThemeStylesInjected,
  ensureBackdropElement,
  applyThemeToDom
} from '../src/content/themeInjector.js';
import { storageService, STORAGE_KEYS } from '../src/services/storageService.js';

// Setup Mock Chrome Storage for testing
function setupMockStorage(initialData = {}) {
  const store = { ...initialData };
  global.chrome = {
    runtime: {},
    storage: {
      local: {
        get: (keys, callback) => {
          const res = {};
          if (Array.isArray(keys)) {
            for (const k of keys) res[k] = store[k];
          } else if (typeof keys === 'string') {
            res[keys] = store[keys];
          } else if (keys && typeof keys === 'object') {
            for (const k of Object.keys(keys)) {
              res[k] = store[k] !== undefined ? store[k] : keys[k];
            }
          }
          callback(res);
        },
        set: (items, callback) => {
          Object.assign(store, items);
          if (callback) callback();
        },
        remove: (keys, callback) => {
          const arr = Array.isArray(keys) ? keys : [keys];
          for (const k of arr) delete store[k];
          if (callback) callback();
        }
      }
    }
  };
  return store;
}

// Setup Mock DOM environment for node:test
function setupMockDom() {
  const elements = new Map();
  const attributes = new Map();

  const docEl = {
    id: 'html',
    tagName: 'HTML',
    setAttribute: (k, v) => attributes.set(k, v),
    getAttribute: (k) => attributes.get(k),
    removeAttribute: (k) => attributes.delete(k),
    appendChild: (el) => {
      elements.set(el.id, el);
      return el;
    }
  };

  const bodyEl = {
    id: 'body',
    tagName: 'BODY',
    appendChild: (el) => {
      elements.set(el.id, el);
      return el;
    }
  };

  const headEl = {
    id: 'head',
    tagName: 'HEAD',
    appendChild: (el) => {
      elements.set(el.id, el);
      return el;
    }
  };

  global.sessionStorage = {
    _data: new Map(),
    getItem: (k) => global.sessionStorage._data.get(k) || null,
    setItem: (k, v) => global.sessionStorage._data.set(k, String(v)),
    removeItem: (k) => global.sessionStorage._data.delete(k),
    clear: () => global.sessionStorage._data.clear()
  };

  global.document = {
    documentElement: docEl,
    head: headEl,
    body: bodyEl,
    getElementById: (id) => elements.get(id) || null,
    createElement: (tag) => {
      const el = {
        tagName: tag.toUpperCase(),
        id: '',
        textContent: '',
        innerHTML: '',
        attributes: new Map(),
        setAttribute: (k, v) => el.attributes.set(k, v),
        getAttribute: (k) => el.attributes.get(k)
      };
      return el;
    }
  };

  return { docEl, headEl, bodyEl, elements, attributes };
}

test('1. Five Themes: correctly defined with icons, descriptions, and color palettes', () => {
  assert.equal(THEMES.NORMAL, 'normal');
  assert.equal(THEMES.SNOWFALL, 'snowfall');
  assert.equal(THEMES.SUNRISE, 'sunrise');
  assert.equal(THEMES.RAINFALL, 'rainfall');
  assert.equal(THEMES.AURORA, 'aurora');

  assert.equal(DEFAULT_THEME, 'normal');
  assert.equal(THEME_CONFIGS.length, 5);

  const normal = getThemeConfig(THEMES.NORMAL);
  assert.equal(normal.name, 'Normal');
  assert.equal(normal.icon, '🎓');
  assert.ok(normal.description.includes('Original Newton'));

  const snowfall = getThemeConfig(THEMES.SNOWFALL);
  assert.equal(snowfall.name, 'Snowfall');
  assert.equal(snowfall.icon, '❄️');
  assert.ok(snowfall.description.includes('Icy white'));

  const sunrise = getThemeConfig(THEMES.SUNRISE);
  assert.equal(sunrise.name, 'Sunrise');
  assert.equal(sunrise.icon, '🌅');
  assert.ok(sunrise.description.includes('peach') || sunrise.description.includes('orange'));

  const rainfall = getThemeConfig(THEMES.RAINFALL);
  assert.equal(rainfall.name, 'Rainfall');
  assert.equal(rainfall.icon, '🌧️');
  assert.ok(rainfall.description.includes('Deep blue') || rainfall.description.includes('rain'));

  const aurora = getThemeConfig(THEMES.AURORA);
  assert.equal(aurora.name, 'Aurora');
  assert.equal(aurora.icon, '🌌');
  assert.ok(aurora.description.includes('Deep navy') || aurora.description.includes('aurora'));
});

test('2. isValidTheme: validates valid theme IDs and safely rejects invalid input', () => {
  assert.equal(isValidTheme('normal'), true);
  assert.equal(isValidTheme('snowfall'), true);
  assert.equal(isValidTheme('sunrise'), true);
  assert.equal(isValidTheme('rainfall'), true);
  assert.equal(isValidTheme('aurora'), true);
  assert.equal(isValidTheme('NORMAL'), true);
  assert.equal(isValidTheme('SNOWFALL'), true);
  assert.equal(isValidTheme('Aurora'), true);

  assert.equal(isValidTheme('unknown_theme'), false);
  assert.equal(isValidTheme(''), false);
  assert.equal(isValidTheme(null), false);
  assert.equal(isValidTheme(undefined), false);
  assert.equal(isValidTheme(123), false);
});

test('3. getThemeConfig: returns correct config and safely falls back to default Normal', () => {
  assert.equal(getThemeConfig('normal').id, THEMES.NORMAL);
  assert.equal(getThemeConfig('sunrise').id, THEMES.SUNRISE);
  assert.equal(getThemeConfig('invalid_theme').id, DEFAULT_THEME);
  assert.equal(getThemeConfig(null).id, DEFAULT_THEME);
  assert.equal(DEFAULT_THEME, 'normal');
});

test('4. Storage Service: getTheme defaults to Normal when no theme stored', async () => {
  setupMockStorage();
  const theme = await storageService.getTheme();
  assert.equal(theme, DEFAULT_THEME);
  assert.equal(theme, 'normal');
});

test('5. Storage Service: setTheme persists theme and getTheme retrieves it', async () => {
  const store = setupMockStorage();

  const saved = await storageService.setTheme(THEMES.AURORA);
  assert.equal(saved, 'aurora');
  assert.equal(store[STORAGE_KEYS.SELECTED_THEME], 'aurora');

  const retrieved = await storageService.getTheme();
  assert.equal(retrieved, 'aurora');

  // Switch to normal
  const savedNormal = await storageService.setTheme(THEMES.NORMAL);
  assert.equal(savedNormal, 'normal');
  assert.equal(store[STORAGE_KEYS.SELECTED_THEME], 'normal');
});

test('6. Storage Service: setTheme safely handles invalid theme by storing default Normal', async () => {
  const store = setupMockStorage();

  const saved = await storageService.setTheme('invalid_weather_theme');
  assert.equal(saved, DEFAULT_THEME);
  assert.equal(store[STORAGE_KEYS.SELECTED_THEME], 'normal');
});

test('7. DOM Injection: ensureThemeStylesInjected injects style tag into head/root', () => {
  const { elements } = setupMockDom();

  ensureThemeStylesInjected();
  const styleEl = elements.get(THEME_STYLE_ID);
  assert.ok(styleEl, 'Style element must exist');
  assert.equal(styleEl.id, THEME_STYLE_ID);
  assert.ok(styleEl.textContent.includes('--nao-bg-page'));
  assert.ok(styleEl.textContent.includes('data-nao-theme'));

  // Calling again does not create duplicate
  ensureThemeStylesInjected();
  assert.equal(elements.size, 1);
});

test('8. DOM Injection: applyThemeToDom handles weather themes and Normal restoration', () => {
  const { docEl, elements } = setupMockDom();

  // 1. Apply Sunrise
  applyThemeToDom(THEMES.SUNRISE);
  assert.equal(docEl.getAttribute('data-nao-theme'), 'sunrise');
  const backdrop = elements.get(THEME_BACKDROP_ID);
  assert.ok(backdrop, 'Backdrop element must exist');
  assert.equal(backdrop.getAttribute('aria-hidden'), 'true');
  assert.ok(backdrop.innerHTML.includes('nao-sunrise-glow'));

  // 2. Switch to rainfall
  applyThemeToDom(THEMES.RAINFALL);
  assert.equal(docEl.getAttribute('data-nao-theme'), 'rainfall');
  assert.ok(backdrop.innerHTML.includes('nao-rain-streak'));

  // 3. Switch to aurora
  applyThemeToDom(THEMES.AURORA);
  assert.equal(docEl.getAttribute('data-nao-theme'), 'aurora');
  assert.ok(backdrop.innerHTML.includes('nao-aurora-glow'));

  // 4. Switch to snowfall
  applyThemeToDom(THEMES.SNOWFALL);
  assert.equal(docEl.getAttribute('data-nao-theme'), 'snowfall');
  assert.ok(backdrop.innerHTML.includes('nao-snow-particle'));

  // 5. Switch to Normal -> Must completely remove data-nao-theme and empty backdrop
  applyThemeToDom(THEMES.NORMAL);
  assert.equal(docEl.getAttribute('data-nao-theme'), undefined);
  assert.equal(backdrop.innerHTML, '');
});

test('9. Weather Animation Backdrops: generateBackdropContent produces valid markup for weather themes and empty string for Normal', () => {
  const normal = generateBackdropContent(THEMES.NORMAL);
  assert.equal(normal, '');

  const snow = generateBackdropContent(THEMES.SNOWFALL);
  assert.ok(snow.includes('nao-snow-particle'));
  assert.ok(snow.includes('animation-duration'));

  const sunrise = generateBackdropContent(THEMES.SUNRISE);
  assert.ok(sunrise.includes('nao-sunrise-glow'));

  const rain = generateBackdropContent(THEMES.RAINFALL);
  assert.ok(rain.includes('nao-rain-streak'));
  assert.ok(rain.includes('animation-duration'));

  const aurora = generateBackdropContent(THEMES.AURORA);
  assert.ok(aurora.includes('nao-aurora-glow'));
});

test('10. Enhanced Snowfall Effect: 65-80 flakes, 3 size tiers, natural drift, negative delays, and contrast', () => {
  const snow = generateBackdropContent(THEMES.SNOWFALL);

  // 1. Particle count between 65 and 80
  const flakeMatches = snow.match(/class="[^"]*nao-snow-particle[^"]*"/g) || [];
  assert.ok(flakeMatches.length >= 65 && flakeMatches.length <= 80, `Expected 65-80 snowflakes, got ${flakeMatches.length}`);
  assert.equal(flakeMatches.length, 72);

  // 2. Three distinct size tiers
  const sizeMatches = [...snow.matchAll(/width:\s*([\d.]+)px/g)].map(m => parseFloat(m[1]));
  assert.equal(sizeMatches.length, 72);
  const smallFlakes = sizeMatches.filter(s => s >= 2 && s <= 3.5);
  const mediumFlakes = sizeMatches.filter(s => s >= 4 && s <= 6);
  const largeFlakes = sizeMatches.filter(s => s >= 7 && s <= 9);

  assert.ok(smallFlakes.length > 25, 'Should have sufficient small flakes (~50%)');
  assert.ok(mediumFlakes.length > 15, 'Should have sufficient medium flakes (~30%)');
  assert.ok(largeFlakes.length > 5, 'Should have large accent flakes (~15-20%)');

  // 3. Viewport distribution across 0% to ~99%
  const leftMatches = [...snow.matchAll(/left:\s*([\d.]+)%/g)].map(m => parseFloat(m[1]));
  assert.equal(leftMatches.length, 72);
  const minLeft = Math.min(...leftMatches);
  const maxLeft = Math.max(...leftMatches);
  assert.ok(minLeft < 3, `Expected snow starting near left edge, got ${minLeft}%`);
  assert.ok(maxLeft > 95, `Expected snow spanning near right edge, got ${maxLeft}%`);

  // 4. Staggered negative delays for immediate continuous snowfall
  const delayMatches = [...snow.matchAll(/animation-delay:\s*(-[\d.]+)s/g)].map(m => parseFloat(m[1]));
  assert.ok(delayMatches.length > 60, 'Majority of flakes should have negative animation-delay');
  assert.ok(delayMatches.some(d => d < -10), 'Should have long negative delays');
  assert.ok(delayMatches.some(d => d > -3), 'Should have short negative delays');

  // 5. Sway drift animation variations (left & right sway)
  assert.ok(snow.includes('nao-snow-sway-sm-r') || snow.includes('nao-snow-sway-sm-l'));
  assert.ok(snow.includes('nao-snow-sway-med-r') || snow.includes('nao-snow-sway-med-l'));
  assert.ok(snow.includes('nao-snow-sway-large-r') || snow.includes('nao-snow-sway-large-l'));

  // 6. Natural duration variation
  const durationMatches = [...snow.matchAll(/animation-duration:\s*([\d.]+)s/g)].map(m => parseFloat(m[1]));
  const minDuration = Math.min(...durationMatches);
  const maxDuration = Math.max(...durationMatches);
  assert.ok(minDuration >= 6.0, `Min duration should be >= 6.0s, got ${minDuration}`);
  assert.ok(maxDuration <= 18.0, `Max duration should be <= 18.0s, got ${maxDuration}`);
  assert.ok(maxDuration - minDuration >= 8, 'Should have wide variation in falling speed');

  // 7. High contrast styles in NEWTON_THEME_CSS
  assert.ok(NEWTON_THEME_CSS.includes('.nao-snow-particle'));
  assert.ok(NEWTON_THEME_CSS.includes('radial-gradient'));
  assert.ok(NEWTON_THEME_CSS.includes('box-shadow'));
  assert.ok(NEWTON_THEME_CSS.includes('translate3d'));
});

test('11. CSS Rules: NEWTON_THEME_CSS covers all required Newton DOM components, z-index 999999, and accessibility', () => {
  // All 4 weather theme token blocks
  assert.ok(NEWTON_THEME_CSS.includes('html[data-nao-theme="snowfall"]'));
  assert.ok(NEWTON_THEME_CSS.includes('html[data-nao-theme="sunrise"]'));
  assert.ok(NEWTON_THEME_CSS.includes('html[data-nao-theme="rainfall"]'));
  assert.ok(NEWTON_THEME_CSS.includes('html[data-nao-theme="aurora"]'));

  // Scoped to NOT normal
  assert.ok(NEWTON_THEME_CSS.includes(':not([data-nao-theme="normal"])'));

  // Design token re-binding
  assert.ok(NEWTON_THEME_CSS.includes('--neutral-0'));
  assert.ok(NEWTON_THEME_CSS.includes('--neutral-100'));
  assert.ok(NEWTON_THEME_CSS.includes('--neutral-900'));
  assert.ok(NEWTON_THEME_CSS.includes('--brand-500'));

  // Intermediate containers transparency
  assert.ok(NEWTON_THEME_CSS.includes('#__next > div'));
  assert.ok(NEWTON_THEME_CSS.includes('background-color: transparent !important'));

  // Navigation & Sidebar
  assert.ok(NEWTON_THEME_CSS.includes('header'));
  assert.ok(NEWTON_THEME_CSS.includes('nav'));
  assert.ok(NEWTON_THEME_CSS.includes('aside'));
  assert.ok(NEWTON_THEME_CSS.includes('App-menu'));

  // Cards, modules, panels
  assert.ok(NEWTON_THEME_CSS.includes('.card'));
  assert.ok(NEWTON_THEME_CSS.includes('lecture-card'));
  assert.ok(NEWTON_THEME_CSS.includes('slot-card'));
  assert.ok(NEWTON_THEME_CSS.includes('course-card'));

  // Tables
  assert.ok(NEWTON_THEME_CSS.includes('table'));
  assert.ok(NEWTON_THEME_CSS.includes('thead'));
  assert.ok(NEWTON_THEME_CSS.includes('tbody'));
  assert.ok(NEWTON_THEME_CSS.includes('tr'));

  // Dialogs & Modals
  assert.ok(NEWTON_THEME_CSS.includes('[role="dialog"]'));
  assert.ok(NEWTON_THEME_CSS.includes('modal'));

  // Buttons
  assert.ok(NEWTON_THEME_CSS.includes('.btn-primary'));
  assert.ok(NEWTON_THEME_CSS.includes('load-more-btn'));

  // Status indicators protection
  assert.ok(NEWTON_THEME_CSS.includes('badge-success'));
  assert.ok(NEWTON_THEME_CSS.includes('badge-danger'));

  // Backdrop z-index is elevated above portal content
  assert.ok(NEWTON_THEME_CSS.includes('z-index: 999999 !important'));

  // Reduced motion
  assert.ok(NEWTON_THEME_CSS.includes('prefers-reduced-motion: reduce'));
  assert.ok(NEWTON_THEME_CSS.includes('animation: none !important'));

  // Non-interfering pointer events
  assert.ok(NEWTON_THEME_CSS.includes('pointer-events: none !important'));
});
