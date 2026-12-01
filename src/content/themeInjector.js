/**
 * Newton Attendance Optimiser - Theme Injector for Newton Portal
 *
 * Injects CSS tokens, handles DOM theming across the entire Newton School portal,
 * renders lightweight weather animations, and synchronizes theme changes instantly
 * across open tabs via dual-channel messaging (storage.onChanged + tabs.sendMessage).
 *
 * Supports "normal" theme (default) which completely restores Newton's original
 * appearance with zero overrides, overlays, or animations.
 */

import { NEWTON_THEME_CSS } from '../styles/themeStyles.js';
import { THEMES, DEFAULT_THEME, isValidTheme } from '../styles/themeManager.js';
import { storageService, STORAGE_KEYS } from '../services/storageService.js';

export const THEME_STYLE_ID = 'nao-theme-styles';
export const THEME_BACKDROP_ID = 'nao-theme-backdrop';
const SESSION_CACHE_KEY = 'nao_cached_theme';

/**
 * Generate lightweight animation backdrop elements based on active theme
 */
export function generateBackdropContent(themeId) {
  const theme = isValidTheme(themeId) ? themeId.toLowerCase() : DEFAULT_THEME;

  if (theme === THEMES.NORMAL) {
    return '';
  }

  switch (theme) {
    case THEMES.SNOWFALL: {
      const TOTAL_FLAKES = 72; // 65–80 flakes evenly distributed
      return Array.from({ length: TOTAL_FLAKES })
        .map((_, i) => {
          // Even distribution across viewport (0% to 99.2%)
          const left = ((i * 1.38 + (i % 5) * 4.2 + (i % 11) * 2.1) % 99.2).toFixed(1);

          // 3 size tiers: Small (2-3.4px, ~50%), Medium (4-6px, ~33%), Large (7-9px, ~17%)
          let size, duration, opacity, swayClass;
          if (i % 6 === 0) {
            // Large flakes: 7px to 9px (12 flakes, 16.7%)
            size = 7 + (i % 3);
            duration = (6.5 + (i % 4) * 0.8).toFixed(1); // 6.5s to 8.9s
            opacity = (0.75 + (i % 3) * 0.08).toFixed(2);
            swayClass = (i % 2 === 0) ? 'nao-snow-sway-large-r' : 'nao-snow-sway-large-l';
          } else if (i % 6 === 2 || i % 6 === 4) {
            // Medium flakes: 4px to 6px (24 flakes, 33.3%)
            size = 4 + (i % 3);
            duration = (9.0 + (i % 5) * 0.9).toFixed(1); // 9.0s to 12.6s
            opacity = (0.65 + (i % 4) * 0.06).toFixed(2);
            swayClass = (i % 2 === 0) ? 'nao-snow-sway-med-r' : 'nao-snow-sway-med-l';
          } else {
            // Small flakes: 2px to 3.4px (36 flakes, 50.0%)
            size = 2 + (i % 3) * 0.7;
            duration = (12.0 + (i % 6) * 1.1).toFixed(1); // 12.0s to 17.5s
            opacity = (0.45 + (i % 4) * 0.08).toFixed(2);
            swayClass = (i % 2 === 0) ? 'nao-snow-sway-sm-r' : 'nao-snow-sway-sm-l';
          }

          // Negative delays (-0.5s to -14.5s) ensure immediate, continuous snowfall without gaps
          const delay = -((i * 0.28) % 15).toFixed(1);

          return `<div class="nao-snow-particle ${swayClass}" style="left:${left}%;width:${Number(size).toFixed(1)}px;height:${Number(size).toFixed(1)}px;animation-duration:${duration}s;animation-delay:${delay}s;opacity:${opacity};"></div>`;
        })
        .join('');
    }

    case THEMES.SUNRISE: {
      return '<div class="nao-sunrise-glow"></div>';
    }

    case THEMES.RAINFALL: {
      return Array.from({ length: 24 })
        .map((_, i) => {
          const left = (i * 4.2 + (i % 4) * 1.8) % 98;
          const duration = 1.1 + (i % 4) * 0.25; // 1.1s to 1.85s
          const delay = (i * 0.15) % 1.2;
          const height = 20 + (i % 4) * 6; // 20px to 38px
          return `<div class="nao-rain-streak" style="left:${left}%;height:${height}px;animation-duration:${duration}s;animation-delay:${delay}s;"></div>`;
        })
        .join('');
    }

    case THEMES.COMIC: {
      return '<div class="nao-comic-halftone"></div>';
    }

    default:
      return '';
  }
}

/**
 * Ensure style tag is injected in document head or root
 */
export function ensureThemeStylesInjected() {
  if (typeof document === 'undefined') return;

  let styleEl = document.getElementById(THEME_STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = THEME_STYLE_ID;
    styleEl.textContent = NEWTON_THEME_CSS;
    const target = document.head || document.documentElement;
    if (target) {
      target.appendChild(styleEl);
    }
  } else {
    if (styleEl.textContent !== NEWTON_THEME_CSS) {
      styleEl.textContent = NEWTON_THEME_CSS;
    }
    if (document.head && styleEl.parentNode !== document.head) {
      document.head.appendChild(styleEl);
    }
  }
}

/**
 * Ensure the backdrop container is attached and configured
 */
export function ensureBackdropElement(themeId) {
  if (typeof document === 'undefined') return null;

  const validTheme = isValidTheme(themeId) ? themeId.toLowerCase() : DEFAULT_THEME;
  let backdrop = document.getElementById(THEME_BACKDROP_ID);

  if (validTheme === THEMES.NORMAL) {
    if (backdrop) {
      backdrop.innerHTML = '';
      backdrop.removeAttribute('data-nao-backdrop-theme');
    }
    return backdrop;
  }

  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = THEME_BACKDROP_ID;
    backdrop.setAttribute('aria-hidden', 'true');
    const target = document.body || document.documentElement;
    if (target) {
      target.appendChild(backdrop);
    }
  } else if (document.body && backdrop.parentNode !== document.body) {
    document.body.appendChild(backdrop);
  }

  if (backdrop.getAttribute('data-nao-backdrop-theme') !== validTheme || !backdrop.innerHTML) {
    backdrop.innerHTML = generateBackdropContent(validTheme);
    backdrop.setAttribute('data-nao-backdrop-theme', validTheme);
  }
  return backdrop;
}

/**
 * Apply the selected theme to the DOM
 */
export function applyThemeToDom(themeId) {
  if (typeof document === 'undefined') return;

  const validTheme = isValidTheme(themeId) ? themeId.toLowerCase() : DEFAULT_THEME;

  try {
    sessionStorage.setItem(SESSION_CACHE_KEY, validTheme);
  } catch {
    // Ignore storage restriction if disabled
  }

  if (validTheme === THEMES.NORMAL) {
    // Normal theme: Completely restore original unstyled Newton appearance
    document.documentElement.removeAttribute('data-nao-theme');
    const backdrop = document.getElementById(THEME_BACKDROP_ID);
    if (backdrop) {
      backdrop.innerHTML = '';
      backdrop.setAttribute('data-nao-backdrop-theme', '');
    }
    return;
  }

  document.documentElement.setAttribute('data-nao-theme', validTheme);
  ensureThemeStylesInjected();
  ensureBackdropElement(validTheme);
}

/**
 * Initialize theme system in content script
 */
export async function initNewtonThemeSystem() {
  if (typeof document === 'undefined') return;

  // 1. Check session cache for immediate zero-latency theme continuity during SPA / reloads
  try {
    const cached = sessionStorage.getItem(SESSION_CACHE_KEY);
    if (cached && isValidTheme(cached) && cached !== THEMES.NORMAL) {
      applyThemeToDom(cached);
    }
  } catch {
    // Ignore
  }

  // 2. Fetch authoritative theme from chrome.storage
  try {
    const initialTheme = await storageService.getTheme();
    applyThemeToDom(initialTheme);
  } catch { }

  // 3. Re-verify backdrop mounting on DOMContentLoaded and body attachment
  const handleDomReady = async () => {
    try {
      const theme = await storageService.getTheme();
      if (theme !== THEMES.NORMAL) {
        applyThemeToDom(theme);
      }
    } catch { }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', handleDomReady);
  }

  // Observe documentElement child changes so when document.body is parsed, backdrop moves into body
  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    const bodyObserver = new MutationObserver(() => {
      const currentTheme = document.documentElement.getAttribute('data-nao-theme');
      if (currentTheme && isValidTheme(currentTheme) && currentTheme !== THEMES.NORMAL) {
        ensureThemeStylesInjected();
        ensureBackdropElement(currentTheme);
      }
    });
    bodyObserver.observe(document.documentElement, { childList: true, subtree: false });
  }

  // 4. Listen for real-time theme changes via chrome.storage.onChanged
  if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && changes[STORAGE_KEYS.SELECTED_THEME]) {
        const newTheme = changes[STORAGE_KEYS.SELECTED_THEME].newValue;
        if (isValidTheme(newTheme)) {
          applyThemeToDom(newTheme);
        }
      }
    });
  }

  // 5. Listen for direct runtime messages from popup for instant tab notification
  if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((message) => {
      if (message?.type === 'THEME_CHANGED' && isValidTheme(message.theme)) {
        applyThemeToDom(message.theme);
      }
    });
  }

  // 6. Listen for window postMessages (cross-context notification)
  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return;
    if (event.data?.type === 'THEME_CHANGED' && isValidTheme(event.data.theme)) {
      applyThemeToDom(event.data.theme);
    }
  });

  // 7. Preserve theme across Next.js SPA history popstate events
  window.addEventListener('popstate', async () => {
    try {
      const theme = await storageService.getTheme();
      applyThemeToDom(theme);
    } catch { }
  });
}
