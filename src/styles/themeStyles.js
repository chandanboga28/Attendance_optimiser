/**
 * Newton Attendance Optimiser - Weather Themes Injected CSS Styles
 *
 * Architecture:
 * Newton School uses a design token system (:root { --neutral-0: #FFFFFF, --neutral-900: #16191D, etc. }).
 * By targeting html[data-nao-theme="..."] and re-binding Newton's native design tokens
 * (--neutral-0 through --neutral-1000, --brand-500, etc.) in synergy with targeted
 * structural component selectors, the ENTIRE Newton School portal (my.newtonschool.co)
 * is seamlessly and visibly re-themed without breaking layout, padding, or React state.
 *
 * When "normal" is selected, zero overrides apply, leaving Newton 100% original.
 */

export const NEWTON_THEME_CSS = `
/* ==========================================================================
   1. DESIGN TOKEN RE-BINDING FOR WEATHER THEMES
   ========================================================================== */

/* Theme 1: Snowfall - Icy white surfaces, light blue tints, winter gradient */
html[data-nao-theme="snowfall"],
html[data-nao-theme="snowfall"].grauity-theme-light,
html[data-nao-theme="snowfall"] body,
html[data-nao-theme="snowfall"] .grauity-theme-light {
  --neutral-0: #ffffff !important;
  --neutral-100: #f0f7ff !important;
  --neutral-200: #e0f2fe !important;
  --neutral-300: #bfdbfe !important;
  --neutral-400: #93c5fd !important;
  --neutral-500: #60a5fa !important;
  --neutral-600: #64748b !important;
  --neutral-700: #334155 !important;
  --neutral-800: #1e293b !important;
  --neutral-900: #0f172a !important;
  --neutral-1000: #0284c7 !important;
  --brand-0: #f0f9ff !important;
  --brand-100: #e0f2fe !important;
  --brand-500: #0284c7 !important;
  --brand-600: #0369a1 !important;
  --nao-bg-page: #f0f7ff;
  --nao-bg-gradient: linear-gradient(180deg, #dbeafe 0%, #eff6ff 40%, #f8fafc 100%);
  --nao-bg-card: rgba(255, 255, 255, 0.94);
  --nao-border: #bfdbfe;
  --nao-accent: #0284c7;
  --nao-accent-gradient: linear-gradient(135deg, #0284c7 0%, #38bdf8 100%);
  --nao-accent-text: #ffffff;
  --nao-backdrop-opacity: 0.85;
}

/* Theme 2: Sunrise - Warm peach surfaces, amber accents, morning dawn */
html[data-nao-theme="sunrise"],
html[data-nao-theme="sunrise"].grauity-theme-light,
html[data-nao-theme="sunrise"] body,
html[data-nao-theme="sunrise"] .grauity-theme-light {
  --neutral-0: #ffffff !important;
  --neutral-100: #fff7ed !important;
  --neutral-200: #ffedd5 !important;
  --neutral-300: #fed7aa !important;
  --neutral-400: #fdba74 !important;
  --neutral-500: #fb923c !important;
  --neutral-600: #78716c !important;
  --neutral-700: #44403c !important;
  --neutral-800: #292524 !important;
  --neutral-900: #1c1917 !important;
  --neutral-1000: #ea580c !important;
  --brand-0: #fff7ed !important;
  --brand-100: #ffedd5 !important;
  --brand-500: #ea580c !important;
  --brand-600: #c2410c !important;
  --nao-bg-page: #fff7ed;
  --nao-bg-gradient: linear-gradient(135deg, #fff7ed 0%, #ffedd5 35%, #fef3c7 70%, #fff7ed 100%);
  --nao-bg-card: rgba(255, 255, 255, 0.95);
  --nao-border: #fed7aa;
  --nao-accent: #ea580c;
  --nao-accent-gradient: linear-gradient(135deg, #ea580c 0%, #f59e0b 100%);
  --nao-accent-text: #ffffff;
  --nao-backdrop-opacity: 0.85;
}

/* Theme 3: Rainfall - Deep slate blue, midnight cyan, rain drizzle */
html[data-nao-theme="rainfall"],
html[data-nao-theme="rainfall"].grauity-theme-light,
html[data-nao-theme="rainfall"] body,
html[data-nao-theme="rainfall"] .grauity-theme-light {
  --neutral-0: #141f32 !important;
  --neutral-100: #0b1120 !important;
  --neutral-200: #1a273b !important;
  --neutral-300: #29384d !important;
  --neutral-400: #3e526d !important;
  --neutral-500: #64748b !important;
  --neutral-600: #94a3b8 !important;
  --neutral-700: #cbd5e1 !important;
  --neutral-800: #e2e8f0 !important;
  --neutral-900: #f8fafc !important;
  --neutral-1000: #ffffff !important;
  --brand-0: #0b1120 !important;
  --brand-100: #152033 !important;
  --brand-500: #06b6d4 !important;
  --brand-600: #0891b2 !important;
  --nao-bg-page: #0b1120;
  --nao-bg-gradient: linear-gradient(180deg, #070d18 0%, #0b1322 35%, #131d31 75%, #0b1120 100%);
  --nao-bg-card: #141f32;
  --nao-border: #29384d;
  --nao-accent: #06b6d4;
  --nao-accent-gradient: linear-gradient(135deg, #0891b2 0%, #06b6d4 100%);
  --nao-accent-text: #ffffff;
  --nao-backdrop-opacity: 0.85;
}

/* Theme 4: Comic Pop Zine - Newsprint halftone, 2px ink borders, hard offset drop-shadows */
html[data-nao-theme="comic"],
html[data-nao-theme="comic"].grauity-theme-light,
html[data-nao-theme="comic"] body,
html[data-nao-theme="comic"] .grauity-theme-light {
  --neutral-0: #ffffff !important;
  --neutral-100: #fffbeb !important;
  --neutral-200: #fef08a !important;
  --neutral-300: #e5dcc5 !important;
  --neutral-400: #374151 !important;
  --neutral-500: #4b5563 !important;
  --neutral-600: #374151 !important;
  --neutral-700: #1f2937 !important;
  --neutral-800: #111827 !important;
  --neutral-900: #111827 !important;
  --neutral-1000: #2563eb !important;
  --brand-0: #fef9c3 !important;
  --brand-100: #fde047 !important;
  --brand-500: #2563eb !important;
  --brand-600: #1d4ed8 !important;
  --nao-bg-page: #faf6e8;
  --nao-bg-gradient: linear-gradient(135deg, #faf6e8 0%, #fffbeb 100%);
  --nao-bg-card: #ffffff;
  --nao-border: #111827;
  --nao-accent: #2563eb;
  --nao-accent-gradient: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  --nao-accent-text: #ffffff;
  --nao-backdrop-opacity: 0.75;
}

/* ==========================================================================
   2. PORTAL-WIDE COMPONENT OVERRIDES
   Only active when data-nao-theme is set and NOT 'normal'.
   ========================================================================== */

/* Global Page Background & Root Wrappers */
html[data-nao-theme]:not([data-nao-theme="normal"]),
html[data-nao-theme]:not([data-nao-theme="normal"]) body {
  background: var(--nao-bg-gradient) !important;
  background-attachment: fixed !important;
  color: var(--neutral-900) !important;
  min-height: 100vh;
  transition: background-color 0.3s ease, color 0.3s ease;
}

/* Transparent Layout Wrappers so the Page Gradient Displays Through */
html[data-nao-theme]:not([data-nao-theme="normal"]) #__next,
html[data-nao-theme]:not([data-nao-theme="normal"]) #__next > div,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="App_appContainer"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="App_main-container"],
html[data-nao-theme]:not([data-nao-theme="normal"]) .main-container,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="layout"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="content-container"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="page-container"],
html[data-nao-theme]:not([data-nao-theme="normal"]) main,
html[data-nao-theme]:not([data-nao-theme="normal"]) section {
  background-color: transparent !important;
  color: var(--neutral-900) !important;
}

/* Top Navigation Bar & Sub-Headers */
html[data-nao-theme]:not([data-nao-theme="normal"]) header,
html[data-nao-theme]:not([data-nao-theme="normal"]) nav,
html[data-nao-theme]:not([data-nao-theme="normal"]) .App-menu_top,
html[data-nao-theme]:not([data-nao-theme="normal"]) div[class*="sc-137c06d-0"],
html[data-nao-theme]:not([data-nao-theme="normal"]) div[class*="sc-137c06d-12"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Header_headerContainer"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Header_headerWrapper"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Header_"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="nav-container"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="navbar"] {
  background: var(--neutral-0) !important;
  border-bottom: 1px solid var(--neutral-200) !important;
  color: var(--neutral-900) !important;
}

/* Sidebars & Navigation Menus */
html[data-nao-theme]:not([data-nao-theme="normal"]) aside,
html[data-nao-theme]:not([data-nao-theme="normal"]) .App-menu_left,
html[data-nao-theme]:not([data-nao-theme="normal"]) .App-menu,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="App-menu__left"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="sidebar"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Sidebar_"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="FixedSideContainer"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Drawer_"] {
  background: var(--neutral-0) !important;
  border-right: 1px solid var(--neutral-200) !important;
  color: var(--neutral-900) !important;
}

/* Cards, Modules & Lecture Containers */
html[data-nao-theme]:not([data-nao-theme="normal"]) .card,
html[data-nao-theme]:not([data-nao-theme="normal"]) .Card,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Card_"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="carousel-item"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="sc-5347c088-"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="lecture-card"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="slot-card"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="course-card"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="module-card"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="today-lecture"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="CourseCalendar_"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="doubt-portal"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="assignment-card"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="question-card"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="submission-card"] {
  background: var(--neutral-0) !important;
  border: 1px solid var(--neutral-300) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12) !important;
  color: var(--neutral-900) !important;
}

/* Past Lectures List Container */
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="past-lecture-container"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="past-lectures"],
html[data-nao-theme]:not([data-nao-theme="normal"]) div[class*="sc-3fcd8b21-0"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="timeline"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Lectures"] {
  color: var(--neutral-900) !important;
}

/* Tables, Rows & List Views */
html[data-nao-theme]:not([data-nao-theme="normal"]) table,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="table"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Table"] {
  background: var(--neutral-0) !important;
  color: var(--neutral-900) !important;
  border-color: var(--neutral-300) !important;
}

html[data-nao-theme]:not([data-nao-theme="normal"]) thead,
html[data-nao-theme]:not([data-nao-theme="normal"]) th {
  background: var(--neutral-100) !important;
  color: var(--neutral-900) !important;
  border-color: var(--neutral-300) !important;
}

html[data-nao-theme]:not([data-nao-theme="normal"]) tbody,
html[data-nao-theme]:not([data-nao-theme="normal"]) tr,
html[data-nao-theme]:not([data-nao-theme="normal"]) td {
  background: var(--neutral-0) !important;
  color: var(--neutral-900) !important;
  border-color: var(--neutral-200) !important;
}

html[data-nao-theme]:not([data-nao-theme="normal"]) tr:hover td {
  background: var(--neutral-100) !important;
}

/* Modals, Dialogs, Dropdowns & Popovers */
html[data-nao-theme]:not([data-nao-theme="normal"]) [role="dialog"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="modal"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Modal"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="dialog"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="popover"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="dropdown-menu"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="select__menu"] {
  background: var(--neutral-0) !important;
  border: 1px solid var(--neutral-300) !important;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4) !important;
  color: var(--neutral-900) !important;
}

/* Inputs, Textareas, Selects */
html[data-nao-theme]:not([data-nao-theme="normal"]) input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),
html[data-nao-theme]:not([data-nao-theme="normal"]) textarea,
html[data-nao-theme]:not([data-nao-theme="normal"]) select,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="select__control"] {
  background: var(--neutral-0) !important;
  border: 1px solid var(--neutral-300) !important;
  color: var(--neutral-900) !important;
}

/* Buttons & Primary Interactive Elements */
html[data-nao-theme]:not([data-nao-theme="normal"]) .btn-primary,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="btn-primary"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="load-more-btn"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="Header_blueButton"],
html[data-nao-theme]:not([data-nao-theme="normal"]) div[class*="sc-4fb65237-0"] {
  background: var(--nao-accent-gradient) !important;
  border: 1px solid var(--brand-500) !important;
  color: var(--nao-accent-text) !important;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2) !important;
  transition: opacity 0.2s ease, transform 0.15s ease;
}

html[data-nao-theme]:not([data-nao-theme="normal"]) .btn-secondary,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="btn-secondary"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="load-more"] {
  background: var(--neutral-100) !important;
  border: 1px solid var(--neutral-300) !important;
  color: var(--neutral-900) !important;
}

/* Typography & Headings */
html[data-nao-theme]:not([data-nao-theme="normal"]) h1,
html[data-nao-theme]:not([data-nao-theme="normal"]) h2,
html[data-nao-theme]:not([data-nao-theme="normal"]) h3,
html[data-nao-theme]:not([data-nao-theme="normal"]) h4,
html[data-nao-theme]:not([data-nao-theme="normal"]) h5,
html[data-nao-theme]:not([data-nao-theme="normal"]) h6,
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="past-lecture-heading"],
html[data-nao-theme]:not([data-nao-theme="normal"]) .month-subtitle {
  color: var(--neutral-900) !important;
}

/* Footer Container */
html[data-nao-theme]:not([data-nao-theme="normal"]) footer,
html[data-nao-theme]:not([data-nao-theme="normal"]) footer[class*="sc-92d67397-0"] {
  background: var(--neutral-0) !important;
  border-top: 1px solid var(--neutral-200) !important;
  color: var(--neutral-700) !important;
}

/* Protect Attendance Indicators and Status Badges from Monochromatic Flattening */
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="badge-success"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="status-attended"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="present"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="success"] {
  color: #15803d !important;
}

html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="badge-danger"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="status-absent"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="absent"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="danger"] {
  color: #b91c1c !important;
}

html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="badge-warning"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="status-waived"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="waived"],
html[data-nao-theme]:not([data-nao-theme="normal"]) [class*="warning"] {
  color: #b45309 !important;
}

/* ==========================================================================
   3. LIGHTWEIGHT WEATHER ANIMATIONS (BACKDROP)
   Backdrop floats at elevated z-index with pointer-events: none.
   ========================================================================== */

#nao-theme-backdrop {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none !important;
  z-index: 999999 !important;
  overflow: hidden;
  opacity: var(--nao-backdrop-opacity, 0.85);
  transition: opacity 0.5s ease;
}

/* Snowfall Animation - Natural multi-tier particle effect */
.nao-snow-particle {
  position: absolute;
  top: -24px;
  background: radial-gradient(circle, #ffffff 55%, rgba(224, 242, 254, 0.9) 100%);
  border-radius: 50%;
  pointer-events: none !important;
  box-shadow: 0 0 3px rgba(2, 132, 199, 0.45), 0 0 1px rgba(15, 23, 42, 0.25);
  will-change: transform;
  animation: nao-snowfall linear infinite;
}

.nao-snow-sway-large-r {
  animation: nao-snow-fall-large-r linear infinite;
}
.nao-snow-sway-large-l {
  animation: nao-snow-fall-large-l linear infinite;
}
.nao-snow-sway-med-r {
  animation: nao-snow-fall-med-r linear infinite;
}
.nao-snow-sway-med-l {
  animation: nao-snow-fall-med-l linear infinite;
}
.nao-snow-sway-sm-r {
  animation: nao-snow-fall-sm-r linear infinite;
}
.nao-snow-sway-sm-l {
  animation: nao-snow-fall-sm-l linear infinite;
}

@keyframes nao-snow-fall-large-r {
  0% { transform: translate3d(0, -15px, 0); }
  30% { transform: translate3d(18px, 35vh, 0); }
  70% { transform: translate3d(8px, 75vh, 0); }
  100% { transform: translate3d(32px, 105vh, 0); }
}

@keyframes nao-snow-fall-large-l {
  0% { transform: translate3d(0, -15px, 0); }
  35% { transform: translate3d(-15px, 38vh, 0); }
  65% { transform: translate3d(-6px, 70vh, 0); }
  100% { transform: translate3d(-24px, 105vh, 0); }
}

@keyframes nao-snow-fall-med-r {
  0% { transform: translate3d(0, -15px, 0); }
  25% { transform: translate3d(12px, 28vh, 0); }
  60% { transform: translate3d(4px, 62vh, 0); }
  100% { transform: translate3d(22px, 105vh, 0); }
}

@keyframes nao-snow-fall-med-l {
  0% { transform: translate3d(0, -15px, 0); }
  30% { transform: translate3d(-12px, 32vh, 0); }
  70% { transform: translate3d(-4px, 68vh, 0); }
  100% { transform: translate3d(-18px, 105vh, 0); }
}

@keyframes nao-snow-fall-sm-r {
  0% { transform: translate3d(0, -15px, 0); }
  40% { transform: translate3d(8px, 42vh, 0); }
  100% { transform: translate3d(15px, 105vh, 0); }
}

@keyframes nao-snow-fall-sm-l {
  0% { transform: translate3d(0, -15px, 0); }
  45% { transform: translate3d(-8px, 46vh, 0); }
  100% { transform: translate3d(-14px, 105vh, 0); }
}

@keyframes nao-snowfall {
  0% {
    transform: translateY(-10px) translateX(0);
    opacity: 0;
  }
  15% {
    opacity: 0.85;
  }
  85% {
    opacity: 0.85;
  }
  100% {
    transform: translateY(105vh) translateX(35px);
    opacity: 0;
  }
}

/* Sunrise Lighting Effect */
.nao-sunrise-glow {
  position: absolute;
  top: -150px;
  right: -100px;
  width: 650px;
  height: 650px;
  background: radial-gradient(circle, rgba(251, 191, 36, 0.3) 0%, rgba(249, 115, 22, 0.15) 40%, rgba(254, 243, 199, 0) 70%);
  border-radius: 50%;
  pointer-events: none;
  animation: nao-sunrise-pulse 10s ease-in-out infinite alternate;
}

@keyframes nao-sunrise-pulse {
  0% {
    transform: scale(1) translate(0, 0);
    opacity: 0.65;
  }
  50% {
    transform: scale(1.12) translate(-25px, 15px);
    opacity: 0.9;
  }
  100% {
    transform: scale(1) translate(0, 0);
    opacity: 0.65;
  }
}

/* Rainfall Animation */
.nao-rain-streak {
  position: absolute;
  top: -30px;
  width: 1.5px;
  height: 28px;
  background: linear-gradient(180deg, rgba(56, 189, 248, 0) 0%, rgba(56, 189, 248, 0.75) 100%);
  pointer-events: none;
  animation: nao-rainfall linear infinite;
}

@keyframes nao-rainfall {
  0% {
    transform: translateY(-30px) translateX(0);
    opacity: 0;
  }
  20% {
    opacity: 0.65;
  }
  80% {
    opacity: 0.65;
  }
  100% {
    transform: translateY(105vh) translateX(-18px);
    opacity: 0;
  }
}

/* Comic Pop Zine Halftone Accent & Neo-Brutalist Portal Overrides */
html[data-nao-theme="comic"]:not([data-nao-theme="normal"]),
html[data-nao-theme="comic"]:not([data-nao-theme="normal"]) body {
  background: radial-gradient(rgba(17, 24, 39, 0.14) 1.2px, transparent 1.2px) 0 0 / 16px 16px #faf6e8 !important;
  background-attachment: fixed !important;
}

html[data-nao-theme="comic"] header,
html[data-nao-theme="comic"] nav,
html[data-nao-theme="comic"] .App-menu_top,
html[data-nao-theme="comic"] div[class*="sc-137c06d-0"],
html[data-nao-theme="comic"] div[class*="sc-137c06d-12"],
html[data-nao-theme="comic"] [class*="Header_headerContainer"],
html[data-nao-theme="comic"] [class*="Header_headerWrapper"],
html[data-nao-theme="comic"] [class*="Header_"] {
  border-bottom: 2px solid #111827 !important;
}

html[data-nao-theme="comic"] aside,
html[data-nao-theme="comic"] .App-menu_left,
html[data-nao-theme="comic"] .App-menu,
html[data-nao-theme="comic"] [class*="App-menu__left"],
html[data-nao-theme="comic"] [class*="sidebar"],
html[data-nao-theme="comic"] [class*="Sidebar_"],
html[data-nao-theme="comic"] [class*="FixedSideContainer"] {
  background: #fffbeb !important;
  border-right: 2px solid #111827 !important;
}

html[data-nao-theme="comic"] aside a:hover,
html[data-nao-theme="comic"] aside [role="button"]:hover,
html[data-nao-theme="comic"] aside li:hover,
html[data-nao-theme="comic"] [class*="Sidebar_"] a:hover,
html[data-nao-theme="comic"] [class*="Sidebar_"] [role="button"]:hover,
html[data-nao-theme="comic"] [class*="App-menu"] a:hover,
html[data-nao-theme="comic"] [class*="App-menu"] [role="button"]:hover {
  background-color: #fef08a !important;
  color: #111827 !important;
}

html[data-nao-theme="comic"] aside a:hover *,
html[data-nao-theme="comic"] aside [role="button"]:hover *,
html[data-nao-theme="comic"] aside li:hover *,
html[data-nao-theme="comic"] [class*="Sidebar_"] *:hover {
  color: #111827 !important;
}

html[data-nao-theme="comic"] .card,
html[data-nao-theme="comic"] .Card,
html[data-nao-theme="comic"] [class*="Card_card"],
html[data-nao-theme="comic"] [class*="Card_container"],
html[data-nao-theme="comic"] [class*="carousel-item"],
html[data-nao-theme="comic"] [class*="sc-5347c088-0"],
html[data-nao-theme="comic"] [class*="lecture-card"],
html[data-nao-theme="comic"] [class*="slot-card"],
html[data-nao-theme="comic"] [class*="course-card"],
html[data-nao-theme="comic"] [class*="module-card"],
html[data-nao-theme="comic"] [class*="today-lecture"],
html[data-nao-theme="comic"] [class*="CourseCalendar_"],
html[data-nao-theme="comic"] [class*="doubt-portal"],
html[data-nao-theme="comic"] [class*="assignment-card"],
html[data-nao-theme="comic"] [class*="question-card"],
html[data-nao-theme="comic"] [class*="submission-card"],
html[data-nao-theme="comic"] table,
html[data-nao-theme="comic"] [role="dialog"],
html[data-nao-theme="comic"] [class*="modal"],
html[data-nao-theme="comic"] [class*="Modal"] {
  background: #ffffff !important;
  border: 2px solid #111827 !important;
  box-shadow: 4px 4px 0px #111827 !important;
  border-radius: 8px !important;
}

html[data-nao-theme="comic"] thead,
html[data-nao-theme="comic"] th {
  background: #fef08a !important;
  color: #111827 !important;
  border-bottom: 2px solid #111827 !important;
}

html[data-nao-theme="comic"] .btn-primary,
html[data-nao-theme="comic"] [class*="btn-primary"],
html[data-nao-theme="comic"] [class*="load-more-btn"],
html[data-nao-theme="comic"] [class*="Header_blueButton"],
html[data-nao-theme="comic"] div[class*="sc-4fb65237-0"] {
  background: #2563eb !important;
  color: #ffffff !important;
  border: 2px solid #111827 !important;
  box-shadow: 3px 3px 0px #111827 !important;
}

html[data-nao-theme="comic"] .btn-secondary,
html[data-nao-theme="comic"] [class*="btn-secondary"],
html[data-nao-theme="comic"] [class*="load-more"] {
  background: #fde047 !important;
  color: #111827 !important;
  border: 2px solid #111827 !important;
  box-shadow: 2px 2px 0px #111827 !important;
}

.nao-comic-halftone {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(circle at 96% 6%, rgba(250, 204, 21, 0.22) 0%, transparent 24%),
    radial-gradient(circle at 4% 94%, rgba(37, 99, 235, 0.12) 0%, transparent 22%);
  pointer-events: none;
}

/* Reduced Motion Support (Accessibility) */
@media (prefers-reduced-motion: reduce) {
  #nao-theme-backdrop,
  .nao-snow-particle,
  .nao-sunrise-glow,
  .nao-rain-streak,
  .nao-comic-halftone {
    animation: none !important;
    transition: none !important;
  }
}
`;
