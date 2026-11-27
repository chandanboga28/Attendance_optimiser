(function(){"use strict";const P=["newtonschool.co","my.newtonschool.co"];function x(t){try{if(!t||typeof t!="string")return!1;const n=new URL(t);return P.some(a=>n.hostname===a||n.hostname.endsWith(`.${a}`))}catch{return!1}}function O(t){return!t||typeof t!="string"?!1:/^[a-zA-Z0-9_-]{4,64}$/.test(t.trim())}function N(t){try{if(!t||typeof t!="string"||!x(t))return null;const a=new URL(t).pathname.match(/\/course\/([a-zA-Z0-9_-]+)/);if(a&&a[1]){const e=a[1].trim();if(O(e))return e}return null}catch{return null}}const w={SELF_PERFORMANCE:"self_performance",LECTURE_ALL:"lecture_all",CALENDAR_ENTITY_ALL:"calendar_entity_all",LEARNING_COURSE_ALL:"learning_course_all"},U=`
/* ==========================================================================
   1. DESIGN TOKEN RE-BINDING FOR WEATHER THEMES
   ========================================================================== */

/* Theme 1: Snowfall - Icy white surfaces, light blue tints, winter gradient */
html[data-nao-theme="snowfall"],
html[data-nao-theme="snowfall"] body {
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
html[data-nao-theme="sunrise"] body {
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
html[data-nao-theme="rainfall"] body {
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

/* Theme 4: Aurora - Deep navy, glowing teal, electric violet cosmic aura */
html[data-nao-theme="aurora"],
html[data-nao-theme="aurora"] body {
  --neutral-0: #0f1527 !important;
  --neutral-100: #070a13 !important;
  --neutral-200: #131a2e !important;
  --neutral-300: #1f2842 !important;
  --neutral-400: #334155 !important;
  --neutral-500: #64748b !important;
  --neutral-600: #94a3b8 !important;
  --neutral-700: #cbd5e1 !important;
  --neutral-800: #e2e8f0 !important;
  --neutral-900: #f1f5f9 !important;
  --neutral-1000: #ffffff !important;
  --brand-0: #070a13 !important;
  --brand-100: #101626 !important;
  --brand-500: #2dd4bf !important;
  --brand-600: #14b8a6 !important;
  --nao-bg-page: #070a13;
  --nao-bg-gradient: linear-gradient(145deg, #060912 0%, #0c1222 30%, #150f2e 70%, #060912 100%);
  --nao-bg-card: #0f1527;
  --nao-border: rgba(99, 102, 241, 0.35);
  --nao-accent: #2dd4bf;
  --nao-accent-gradient: linear-gradient(135deg, #06b6d4 0%, #8b5cf6 50%, #ec4899 100%);
  --nao-accent-text: #042f2e;
  --nao-backdrop-opacity: 0.85;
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

/* Aurora Waves Animation */
.nao-aurora-glow {
  position: absolute;
  top: -10%;
  left: 5%;
  width: 90%;
  height: 55%;
  background: radial-gradient(ellipse at 50% 30%, rgba(45, 212, 191, 0.22) 0%, rgba(139, 92, 246, 0.18) 40%, rgba(236, 72, 153, 0.08) 70%, transparent 100%);
  filter: blur(48px);
  pointer-events: none;
  animation: nao-aurora-drift 18s ease-in-out infinite alternate;
}

@keyframes nao-aurora-drift {
  0% {
    transform: translateY(0) scale(1) skewX(0deg);
  }
  50% {
    transform: translateY(30px) scale(1.1) skewX(5deg);
  }
  100% {
    transform: translateY(0) scale(1) skewX(0deg);
  }
}

/* Reduced Motion Support (Accessibility) */
@media (prefers-reduced-motion: reduce) {
  #nao-theme-backdrop,
  .nao-snow-particle,
  .nao-sunrise-glow,
  .nao-rain-streak,
  .nao-aurora-glow {
    animation: none !important;
    transition: none !important;
  }
}
`,f={NORMAL:"normal",SNOWFALL:"snowfall",SUNRISE:"sunrise",RAINFALL:"rainfall",AURORA:"aurora"},b=f.NORMAL;function p(t){return typeof t=="string"&&Object.values(f).includes(t.toLowerCase())}const c={COURSE_HASH:"courseHash",COURSE_HASH_UPDATED_AT:"courseHashUpdatedAt",LAST_DETECTED_URL:"lastDetectedUrl",ACTIVE_COLLECTION_SESSION:"active_collection_session",SELECTED_THEME:"selected_theme"};function S(t){return`course_data_${t}`}function v(t){return`subject_preferences_${t}`}const T={async getCourseContext(){return new Promise(t=>{var n;if(typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){t({courseHash:null,courseHashUpdatedAt:null,lastDetectedUrl:null});return}chrome.storage.local.get([c.COURSE_HASH,c.COURSE_HASH_UPDATED_AT,c.LAST_DETECTED_URL],a=>{if(chrome.runtime.lastError){t({courseHash:null,courseHashUpdatedAt:null,lastDetectedUrl:null});return}t({courseHash:a[c.COURSE_HASH]||null,courseHashUpdatedAt:a[c.COURSE_HASH_UPDATED_AT]||null,lastDetectedUrl:a[c.LAST_DETECTED_URL]||null})})})},async setCourseContext(t,n,a=new Date().toISOString()){return new Promise((e,o)=>{var d;if(typeof chrome>"u"||!((d=chrome.storage)!=null&&d.local)){e(!1);return}const l={[c.COURSE_HASH]:t,[c.LAST_DETECTED_URL]:n,[c.COURSE_HASH_UPDATED_AT]:a};chrome.storage.local.set(l,()=>{chrome.runtime.lastError?o(chrome.runtime.lastError):e(!0)})})},async getCourseAttendanceData(t){return new Promise(n=>{var e;if(!t||typeof chrome>"u"||!((e=chrome.storage)!=null&&e.local)){n(null);return}const a=S(t);chrome.storage.local.get([a],o=>{const l=o[a]||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},collectionMetadata:{lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1},lastCapturedAt:null};l.collectionMetadata||(l.collectionMetadata={lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1}),n(l)})})},async saveCapturedEndpoint(t,n,a,e=new Date().toISOString()){const o=await this.getCourseAttendanceData(t)||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},lastCapturedAt:null};switch(n){case w.SELF_PERFORMANCE:{o.selfPerformance={total_lectures:a.total_lectures,total_lectures_attended:a.total_lectures_attended,updatedAt:e},o.diagnostics.selfPerformanceCaptured=!0;break}case w.LECTURE_ALL:{const d=Array.isArray(a.results)?a.results:[],m=typeof a.count=="number"?a.count:o.lectures.count||d.length,i=new Map;for(const s of o.lectures.records||[])s&&s.hash&&i.set(s.hash,s);const r=s=>typeof s=="boolean"?s:null;for(const s of d)if(s&&s.hash){const g=r(s.attended!==void 0?s.attended:s.is_attended),E=r(s.attendance_waived),W=r(s.watched);let C=null;typeof s.course=="object"&&s.course!==null?C={hash:s.course.hash||null,short_display_name:s.course.short_display_name||null,title:s.course.title||null}:typeof s.course=="string"&&s.course?C={hash:s.course,short_display_name:null,title:null}:C={hash:t,short_display_name:null,title:null},i.set(s.hash,{hash:s.hash,title:s.title||null,start_timestamp:s.start_timestamp||null,end_timestamp:s.end_timestamp||null,attended:g,attendance_waived:E,watched:W,is_attended:g,attendance_status:s.attendance_status||null,course:C})}const u=Array.from(i.values()),h=m>0?u.length>=m:!1;o.lectures={records:u,count:m,next:a.next||null,previous:a.previous||null,isComplete:h,updatedAt:e},o.diagnostics.lectureAllCaptured=!0;break}case w.CALENDAR_ENTITY_ALL:{const d=Array.isArray(a)?a:[],m=new Map;for(const r of o.calendar.records||[])r&&r.hash&&m.set(r.hash,r);for(const r of d)r&&r.hash&&m.set(r.hash,{hash:r.hash,title:r.title,start_timestamp:r.start_timestamp,end_timestamp:r.end_timestamp,type:r.type});const i=Array.from(m.values());o.calendar={records:i,count:i.length,updatedAt:e},o.diagnostics.calendarCaptured=!0;break}case w.LEARNING_COURSE_ALL:{const d=Array.isArray(a)?a:[],m=new Map;for(const r of o.learningCourse.records||[])r&&r.hash&&m.set(r.hash,r);for(const r of d)r&&r.hash&&m.set(r.hash,{hash:r.hash,title:r.title,short_display_name:r.short_display_name});const i=Array.from(m.values());o.learningCourse={records:i,count:i.length,updatedAt:e},o.diagnostics.learningCourseCaptured=!0;break}}o.lastCapturedAt=e;const l=S(t);return new Promise((d,m)=>{chrome.storage.local.set({[l]:o},()=>{chrome.runtime.lastError?m(chrome.runtime.lastError):d(o)})})},async saveCollectionMetadata(t,n){const a=await this.getCourseAttendanceData(t)||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},collectionMetadata:{lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1},lastCapturedAt:null};a.collectionMetadata={...a.collectionMetadata||{},...n};const e=S(t);return new Promise((o,l)=>{var d;if(typeof chrome>"u"||!((d=chrome.storage)!=null&&d.local)){o(a);return}chrome.storage.local.set({[e]:a},()=>{var m;(m=chrome.runtime)!=null&&m.lastError?l(chrome.runtime.lastError):o(a)})})},async getActiveSession(){return new Promise(t=>{var n;if(typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){t(null);return}chrome.storage.local.get([c.ACTIVE_COLLECTION_SESSION],a=>{var e;(e=chrome.runtime)!=null&&e.lastError?t(null):t(a[c.ACTIVE_COLLECTION_SESSION]||null)})})},async setActiveSession(t){return new Promise(n=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){n();return}chrome.storage.local.set({[c.ACTIVE_COLLECTION_SESSION]:t},()=>{n()})})},async clearActiveSession(){return new Promise(t=>{var n;if(typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){t();return}chrome.storage.local.remove([c.ACTIVE_COLLECTION_SESSION],()=>{t()})})},async getSubjectPreferences(t){return new Promise(n=>{var e;if(!t||typeof chrome>"u"||!((e=chrome.storage)!=null&&e.local)){n(null);return}const a=v(t);chrome.storage.local.get([a],o=>{var l;if((l=chrome.runtime)!=null&&l.lastError){n(null);return}n(o[a]||null)})})},async saveSubjectPreferences(t,n){return new Promise((a,e)=>{var d;if(!t||typeof chrome>"u"||!((d=chrome.storage)!=null&&d.local)){a({courseHash:t,preferences:n,updatedAt:new Date().toISOString()});return}const o=v(t),l={courseHash:t,preferences:n&&typeof n=="object"?n:{},updatedAt:new Date().toISOString()};chrome.storage.local.set({[o]:l},()=>{var m;(m=chrome.runtime)!=null&&m.lastError?e(chrome.runtime.lastError):a(l)})})},async resetSubjectPreferences(t){return new Promise((n,a)=>{var o;if(!t||typeof chrome>"u"||!((o=chrome.storage)!=null&&o.local)){n(!0);return}const e=v(t);chrome.storage.local.remove([e],()=>{var l;(l=chrome.runtime)!=null&&l.lastError?a(chrome.runtime.lastError):n(!0)})})},async resolveSubjectPreferences(t,n=[]){const a=await this.getSubjectPreferences(t),e={},o=a!=null&&a.preferences&&typeof a.preferences=="object"?a.preferences:{};for(const l of n)typeof o[l]=="boolean"?e[l]=o[l]:e[l]=!0;return e},async getTheme(){return new Promise(t=>{var n;if(typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){t(b);return}chrome.storage.local.get([c.SELECTED_THEME],a=>{var o;if((o=chrome.runtime)!=null&&o.lastError){t(b);return}const e=a[c.SELECTED_THEME];t(p(e)?e.toLowerCase():b)})})},async setTheme(t){const n=p(t)?t.toLowerCase():b;return new Promise((a,e)=>{var o;if(typeof chrome>"u"||!((o=chrome.storage)!=null&&o.local)){a(n);return}chrome.storage.local.set({[c.SELECTED_THEME]:n},()=>{var l;(l=chrome.runtime)!=null&&l.lastError?e(chrome.runtime.lastError):a(n)})})}},R="nao-theme-styles",L="nao-theme-backdrop",M="nao_cached_theme";function F(t){const n=p(t)?t.toLowerCase():b;if(n===f.NORMAL)return"";switch(n){case f.SNOWFALL:return Array.from({length:72}).map((e,o)=>{const l=((o*1.38+o%5*4.2+o%11*2.1)%99.2).toFixed(1);let d,m,i,r;o%6===0?(d=7+o%3,m=(6.5+o%4*.8).toFixed(1),i=(.75+o%3*.08).toFixed(2),r=o%2===0?"nao-snow-sway-large-r":"nao-snow-sway-large-l"):o%6===2||o%6===4?(d=4+o%3,m=(9+o%5*.9).toFixed(1),i=(.65+o%4*.06).toFixed(2),r=o%2===0?"nao-snow-sway-med-r":"nao-snow-sway-med-l"):(d=2+o%3*.7,m=(12+o%6*1.1).toFixed(1),i=(.45+o%4*.08).toFixed(2),r=o%2===0?"nao-snow-sway-sm-r":"nao-snow-sway-sm-l");const u=-(o*.28%15).toFixed(1);return`<div class="nao-snow-particle ${r}" style="left:${l}%;width:${Number(d).toFixed(1)}px;height:${Number(d).toFixed(1)}px;animation-duration:${m}s;animation-delay:${u}s;opacity:${i};"></div>`}).join("");case f.SUNRISE:return'<div class="nao-sunrise-glow"></div>';case f.RAINFALL:return Array.from({length:24}).map((a,e)=>{const o=(e*4.2+e%4*1.8)%98,l=1.1+e%4*.25,d=e*.15%1.2,m=20+e%4*6;return`<div class="nao-rain-streak" style="left:${o}%;height:${m}px;animation-duration:${l}s;animation-delay:${d}s;"></div>`}).join("");case f.AURORA:return'<div class="nao-aurora-glow"></div>';default:return""}}function k(){if(typeof document>"u")return;let t=document.getElementById(R);if(t)document.head&&t.parentNode!==document.head&&document.head.appendChild(t);else{t=document.createElement("style"),t.id=R,t.textContent=U;const n=document.head||document.documentElement;n&&n.appendChild(t)}}function H(t){if(typeof document>"u")return null;const n=p(t)?t.toLowerCase():b;let a=document.getElementById(L);if(n===f.NORMAL)return a&&(a.innerHTML=""),a;if(a)document.body&&a.parentNode!==document.body&&document.body.appendChild(a);else{a=document.createElement("div"),a.id=L,a.setAttribute("aria-hidden","true");const e=document.body||document.documentElement;e&&e.appendChild(a)}return a.innerHTML=F(n),a}function y(t){if(typeof document>"u")return;const n=p(t)?t.toLowerCase():b;try{sessionStorage.setItem(M,n)}catch{}if(n===f.NORMAL){document.documentElement.removeAttribute("data-nao-theme");const a=document.getElementById(L);a&&(a.innerHTML="");return}document.documentElement.setAttribute("data-nao-theme",n),k(),H(n)}async function B(){var n,a;if(typeof document>"u")return;try{const e=sessionStorage.getItem(M);e&&p(e)&&e!==f.NORMAL&&y(e)}catch{}try{const e=await T.getTheme();y(e)}catch{}const t=async()=>{try{const e=await T.getTheme();e!==f.NORMAL&&y(e)}catch{}};document.readyState==="loading"&&document.addEventListener("DOMContentLoaded",t),typeof MutationObserver<"u"&&document.documentElement&&new MutationObserver(()=>{const o=document.documentElement.getAttribute("data-nao-theme");o&&p(o)&&o!==f.NORMAL&&(k(),H(o))}).observe(document.documentElement,{childList:!0,subtree:!1}),typeof chrome<"u"&&((n=chrome.storage)!=null&&n.onChanged)&&chrome.storage.onChanged.addListener((e,o)=>{if(o==="local"&&e[c.SELECTED_THEME]){const l=e[c.SELECTED_THEME].newValue;p(l)&&y(l)}}),typeof chrome<"u"&&((a=chrome.runtime)!=null&&a.onMessage)&&chrome.runtime.onMessage.addListener(e=>{(e==null?void 0:e.type)==="THEME_CHANGED"&&p(e.theme)&&y(e.theme)}),window.addEventListener("message",e=>{var o;e.origin===window.location.origin&&((o=e.data)==null?void 0:o.type)==="THEME_CHANGED"&&p(e.data.theme)&&y(e.data.theme)}),window.addEventListener("popstate",async()=>{try{const e=await T.getTheme();y(e)}catch{}})}console.log("[Newton ContentScript] Content script loaded in isolated world."),B();let I=null,_=window.location.href;function A(){const t=window.location.href;if(!x(t))return;const n=N(t);!n||n===I||chrome.runtime.sendMessage({type:"COURSE_HASH_DETECTED",payload:{courseHash:n,url:t,timestamp:new Date().toISOString()}},a=>{!chrome.runtime.lastError&&(a==null?void 0:a.status)==="success"&&(I=n)})}A(),window.addEventListener("popstate",A),window.addEventListener("hashchange",A);const D=new MutationObserver(()=>{window.location.href!==_&&(_=window.location.href,A())});function j(){document.body?D.observe(document.body,{childList:!0,subtree:!0}):document.addEventListener("DOMContentLoaded",()=>{document.body&&D.observe(document.body,{childList:!0,subtree:!0})})}j(),setInterval(()=>{window.location.href!==_&&(_=window.location.href,A())},2e3);const V=new Set(Object.values(w));window.addEventListener("message",t=>{if(t.origin!==window.location.origin)return;const n=t.data;if(!n||n.source!=="NEWTON_OBSERVER_V1")return;const{endpointType:a,courseHash:e,data:o,url:l,timestamp:d}=n;V.has(a)&&O(e)&&(!o||typeof o!="object"||(console.log(`[Newton ContentScript] Received ${a} for course ${e}. Forwarding to service worker.`),chrome.runtime.sendMessage({type:"CAPTURED_API_RESPONSE",payload:{endpointType:a,courseHash:e,data:o,url:l,timestamp:d||new Date().toISOString()}},m=>{chrome.runtime.lastError?console.warn("[Newton ContentScript] Error relaying captured data to background:",chrome.runtime.lastError.message):(m==null?void 0:m.status)==="success"&&console.log(`[Newton ContentScript] Service worker confirmed storage of ${a}.`)})))});try{window.postMessage({source:"NEWTON_CONTENT_SCRIPT_READY"},window.location.origin)}catch{}if(window.location.search.includes("autoSync=true")||window.location.hash.includes("auto-sync")){let l=function(){const i=[],r=document.querySelectorAll('div[class*="sc-3fcd8b21-0"], div[class*="past-lectures"], div[class*="scroll"], div[class*="Lectures"]');for(const h of r)h.scrollHeight>h.clientHeight&&h.clientHeight>0&&i.push(h);const u=document.querySelectorAll("div, main, section");for(const h of u)if(h.scrollHeight>h.clientHeight&&h.clientHeight>0)try{const s=window.getComputedStyle(h),g=s.overflowY,E=s.overflow;(g==="auto"||g==="scroll"||E==="auto"||E==="scroll")&&(i.includes(h)||i.push(h))}catch{}return i},d=function(){if(!n||a>=e)return;a++;const i=l();let r=!1;for(const u of i)try{u.scrollTop=u.scrollHeight,u.dispatchEvent(new Event("scroll",{bubbles:!0,cancelable:!1})),r=!0}catch{}try{window.scrollTo(0,document.documentElement.scrollHeight||document.body.scrollHeight),window.dispatchEvent(new Event("scroll",{bubbles:!0,cancelable:!1}))}catch{}try{const h=Array.from(document.querySelectorAll("button")).find(s=>{const g=(s.className||"").toLowerCase(),E=(s.textContent||"").trim().toLowerCase();return g.includes("load-more")||g.includes("loadmore")||E.includes("load more")||E.includes("load-more")});h&&!h.disabled&&h.click()}catch{}};console.log("[Newton ContentScript] Running in autoSync mode for background collection.");const t=window.location.pathname.toLowerCase();(t.includes("/login")||t.includes("/signin"))&&chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_LOGIN_REQUIRED",payload:{url:window.location.href}});let n=!0,a=0;const e=50,o=setTimeout(()=>{if(n){console.warn("[Newton ContentScript] In-tab watchdog reached 25s. Signaling timeout.");const i=N(window.location.href);chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_TIMEOUT",payload:{courseHash:i,url:window.location.href}})}},25e3);window.addEventListener("message",i=>{if(i.origin!==window.location.origin)return;const r=i.data;if((r==null?void 0:r.source)==="NEWTON_OBSERVER_V1"&&(r==null?void 0:r.endpointType)===w.LECTURE_ALL){const u=r.data;u&&u.next!==null&&u.next!==void 0?(n=!0,setTimeout(()=>{d()},400)):u&&u.next===null&&(n=!1,clearTimeout(o))}}),window.addEventListener("DOMContentLoaded",()=>{setTimeout(d,1e3)}),setTimeout(d,2e3);const m=setInterval(()=>{if(!n||a>=e){clearInterval(m);return}d()},1500)}})();
