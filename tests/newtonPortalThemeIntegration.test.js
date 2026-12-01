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

function setupMockPortalEnvironment() {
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

test('Portal Integration 1: Default Theme is Normal with Zero Injected Overlays', async () => {
  const { docEl, elements } = setupMockPortalEnvironment();

  // Fresh load should default to Normal
  const defaultTheme = DEFAULT_THEME;
  assert.equal(defaultTheme, 'normal');

  applyThemeToDom(defaultTheme);

  // Document must NOT have data-nao-theme
  assert.equal(docEl.getAttribute('data-nao-theme'), undefined);

  // Backdrop must not contain animation particles
  const backdrop = elements.get(THEME_BACKDROP_ID);
  if (backdrop) {
    assert.equal(backdrop.innerHTML, '');
  }
});

test('Portal Integration 2: Applying Snowfall transforms the portal and mounts particles', () => {
  const { docEl, elements } = setupMockPortalEnvironment();

  applyThemeToDom(THEMES.SNOWFALL);

  assert.equal(docEl.getAttribute('data-nao-theme'), 'snowfall');
  const styleEl = elements.get(THEME_STYLE_ID);
  assert.ok(styleEl, 'Style tag must be injected');
  assert.ok(styleEl.textContent.includes('html[data-nao-theme="snowfall"]'));

  const backdrop = elements.get(THEME_BACKDROP_ID);
  assert.ok(backdrop, 'Backdrop element must be mounted');
  assert.ok(backdrop.innerHTML.includes('nao-snow-particle'));
  assert.ok(NEWTON_THEME_CSS.includes('#nao-theme-backdrop'));
  assert.ok(NEWTON_THEME_CSS.includes('z-index: 999999 !important'));
});

test('Portal Integration 3: Applying Sunrise transforms portal with morning ambient glow', () => {
  const { docEl, elements } = setupMockPortalEnvironment();

  applyThemeToDom(THEMES.SUNRISE);

  assert.equal(docEl.getAttribute('data-nao-theme'), 'sunrise');
  const backdrop = elements.get(THEME_BACKDROP_ID);
  assert.ok(backdrop.innerHTML.includes('nao-sunrise-glow'));
  assert.ok(NEWTON_THEME_CSS.includes('nao-sunrise-pulse'));
});

test('Portal Integration 4: Applying Rainfall transforms portal with slate cyan & rain streaks', () => {
  const { docEl, elements } = setupMockPortalEnvironment();

  applyThemeToDom(THEMES.RAINFALL);

  assert.equal(docEl.getAttribute('data-nao-theme'), 'rainfall');
  const backdrop = elements.get(THEME_BACKDROP_ID);
  assert.ok(backdrop.innerHTML.includes('nao-rain-streak'));
  assert.ok(NEWTON_THEME_CSS.includes('html[data-nao-theme="rainfall"]'));
});

test('Portal Integration 5: Applying Comic Pop Zine transforms portal with neo-brutalist ink & halftone', () => {
  const { docEl, elements } = setupMockPortalEnvironment();

  applyThemeToDom(THEMES.COMIC);

  assert.equal(docEl.getAttribute('data-nao-theme'), 'comic');
  const backdrop = elements.get(THEME_BACKDROP_ID);
  assert.ok(backdrop.innerHTML.includes('nao-comic-halftone'));
  assert.ok(NEWTON_THEME_CSS.includes('box-shadow: 4px 4px 0px #111827'));
});

test('Portal Integration 6: Switching back to Normal completely strips all theme styles', () => {
  const { docEl, elements } = setupMockPortalEnvironment();

  // First apply Comic Pop Zine
  applyThemeToDom(THEMES.COMIC);
  assert.equal(docEl.getAttribute('data-nao-theme'), 'comic');

  // Then switch to Normal
  applyThemeToDom(THEMES.NORMAL);

  assert.equal(docEl.getAttribute('data-nao-theme'), undefined, 'data-nao-theme must be removed');
  const backdrop = elements.get(THEME_BACKDROP_ID);
  assert.equal(backdrop.innerHTML, '', 'Backdrop particles must be cleared');

  // Session storage reflects normal
  assert.equal(global.sessionStorage.getItem('nao_cached_theme'), 'normal');
});

test('Portal Integration 7: CSS Architecture covers all requested Newton School portal components', () => {
  // Newton School Design Tokens Re-binding
  assert.ok(NEWTON_THEME_CSS.includes('--neutral-0'));
  assert.ok(NEWTON_THEME_CSS.includes('--neutral-900'));
  assert.ok(NEWTON_THEME_CSS.includes('--brand-500'));

  // Navigation & Top Bar
  assert.ok(NEWTON_THEME_CSS.includes('header'));
  assert.ok(NEWTON_THEME_CSS.includes('nav'));
  assert.ok(NEWTON_THEME_CSS.includes('.App-menu_top'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="Header_"]'));

  // Sidebar & Navigation Menus
  assert.ok(NEWTON_THEME_CSS.includes('aside'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="App-menu__left"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="FixedSideContainer"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="Drawer_"]'));

  // Intermediate containers transparency (so page gradient shines through)
  assert.ok(NEWTON_THEME_CSS.includes('#__next > div'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="App_appContainer"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="App_main-container"]'));

  // Cards & Course Modules
  assert.ok(NEWTON_THEME_CSS.includes('.card'));
  assert.ok(NEWTON_THEME_CSS.includes('.Card'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="lecture-card"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="slot-card"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="course-card"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="module-card"]'));

  // Past Lectures & Timeline
  assert.ok(NEWTON_THEME_CSS.includes('[class*="past-lecture-container"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="past-lectures"]'));
  assert.ok(NEWTON_THEME_CSS.includes('sc-3fcd8b21-0'));

  // Tables, Headers & Rows
  assert.ok(NEWTON_THEME_CSS.includes('table'));
  assert.ok(NEWTON_THEME_CSS.includes('thead'));
  assert.ok(NEWTON_THEME_CSS.includes('tbody'));
  assert.ok(NEWTON_THEME_CSS.includes('tr'));
  assert.ok(NEWTON_THEME_CSS.includes('td'));

  // Dialogs, Modals & Dropdowns
  assert.ok(NEWTON_THEME_CSS.includes('[role="dialog"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="modal"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="dropdown-menu"]'));

  // Interactive buttons
  assert.ok(NEWTON_THEME_CSS.includes('.btn-primary'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="load-more-btn"]'));
  assert.ok(NEWTON_THEME_CSS.includes('.btn-secondary'));

  // Status badges protected
  assert.ok(NEWTON_THEME_CSS.includes('[class*="badge-success"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="badge-danger"]'));
  assert.ok(NEWTON_THEME_CSS.includes('[class*="badge-warning"]'));

  // Non-interfering pointer events & accessibility
  assert.ok(NEWTON_THEME_CSS.includes('pointer-events: none !important'));
  assert.ok(NEWTON_THEME_CSS.includes('prefers-reduced-motion: reduce'));
});
