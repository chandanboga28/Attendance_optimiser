(function(){"use strict";const Z=["newtonschool.co","my.newtonschool.co"];function R(t){try{if(!t||typeof t!="string")return!1;const e=new URL(t);return Z.some(a=>e.hostname===a||e.hostname.endsWith(`.${a}`))}catch{return!1}}function M(t){return!t||typeof t!="string"?!1:/^[a-zA-Z0-9_-]{4,64}$/.test(t.trim())}function j(t){try{if(!t||typeof t!="string"||!R(t))return null;const a=new URL(t).pathname.match(/\/course\/([a-zA-Z0-9_-]+)/);if(a&&a[1]){const n=a[1].trim();if(M(n))return n}return null}catch{return null}}const g={SELF_PERFORMANCE:"self_performance",LECTURE_ALL:"lecture_all",CALENDAR_ENTITY_ALL:"calendar_entity_all",LEARNING_COURSE_ALL:"learning_course_all"},q=[{type:g.SELF_PERFORMANCE,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/self_performance\/?$/},{type:g.LECTURE_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/lecture\/all\/?$/},{type:g.CALENDAR_ENTITY_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/calendar_entity\/all\/?$/},{type:g.LEARNING_COURSE_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/learning_course\/all\/?$/}];function I(t,e="https://my.newtonschool.co"){if(!t||typeof t!="string")return null;try{const a=new URL(t,e);if(a.hostname&&!R(a.href))return null;const n=a.pathname;for(const o of q){const r=n.match(o.regex);if(r&&r[1]){const i=r[1].trim();if(M(i))return{endpointType:o.type,courseHash:i,pathname:n}}}return null}catch{return null}}const k=`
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
`,y={NORMAL:"normal",SNOWFALL:"snowfall",SUNRISE:"sunrise",RAINFALL:"rainfall",COMIC:"comic"},A=y.NORMAL;function w(t){return typeof t=="string"&&Object.values(y).includes(t.toLowerCase())}const f={COURSE_HASH:"courseHash",COURSE_HASH_UPDATED_AT:"courseHashUpdatedAt",LAST_DETECTED_URL:"lastDetectedUrl",ACTIVE_COLLECTION_SESSION:"active_collection_session",SELECTED_THEME:"selected_theme"};function H(t){return`course_data_${t}`}function D(t){return`subject_preferences_${t}`}const L=new Map;function W(t,e){if(!t)return e();const n=(L.get(t)||Promise.resolve()).then(()=>e(),()=>e()),o=n.finally(()=>{L.get(t)===o&&L.delete(t)});return L.set(t,o),n}const P={async getCourseContext(){return new Promise(t=>{var e;if(typeof chrome>"u"||!((e=chrome.storage)!=null&&e.local)){t({courseHash:null,courseHashUpdatedAt:null,lastDetectedUrl:null});return}chrome.storage.local.get([f.COURSE_HASH,f.COURSE_HASH_UPDATED_AT,f.LAST_DETECTED_URL],a=>{if(chrome.runtime.lastError){t({courseHash:null,courseHashUpdatedAt:null,lastDetectedUrl:null});return}t({courseHash:a[f.COURSE_HASH]||null,courseHashUpdatedAt:a[f.COURSE_HASH_UPDATED_AT]||null,lastDetectedUrl:a[f.LAST_DETECTED_URL]||null})})})},async setCourseContext(t,e,a=new Date().toISOString()){return new Promise((n,o)=>{var i;if(typeof chrome>"u"||!((i=chrome.storage)!=null&&i.local)){n(!1);return}const r={[f.COURSE_HASH]:t,[f.LAST_DETECTED_URL]:e,[f.COURSE_HASH_UPDATED_AT]:a};chrome.storage.local.set(r,()=>{chrome.runtime.lastError?o(chrome.runtime.lastError):n(!0)})})},async getCourseAttendanceData(t){return new Promise(e=>{var n;if(!t||typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){e(null);return}const a=H(t);chrome.storage.local.get([a],o=>{const r=o[a]||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},collectionMetadata:{lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1},lastCapturedAt:null};r.collectionMetadata||(r.collectionMetadata={lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1}),e(r)})})},async saveCapturedEndpoint(t,e,a,n=new Date().toISOString()){return W(t,async()=>{const o=await this.getCourseAttendanceData(t)||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},lastCapturedAt:null};switch(e){case g.SELF_PERFORMANCE:{o.selfPerformance={total_lectures:a.total_lectures,total_lectures_attended:a.total_lectures_attended,updatedAt:n},o.diagnostics.selfPerformanceCaptured=!0;break}case g.LECTURE_ALL:{const i=Array.isArray(a.results)?a.results:[],s=typeof a.count=="number"?a.count:o.lectures.count||i.length,h=new Map;for(const c of o.lectures.records||[])c&&c.hash&&h.set(c.hash,c);const l=c=>typeof c=="boolean"?c:null;for(const c of i)if(c&&c.hash){const N=l(c.attended!==void 0?c.attended:c.is_attended),F=l(c.attendance_waived),B=l(c.watched);let _=null;typeof c.course=="object"&&c.course!==null?_={hash:c.course.hash||null,short_display_name:c.course.short_display_name||null,title:c.course.title||null}:typeof c.course=="string"&&c.course?_={hash:c.course,short_display_name:null,title:null}:_={hash:t,short_display_name:null,title:null},h.set(c.hash,{hash:c.hash,title:c.title||null,start_timestamp:c.start_timestamp||null,end_timestamp:c.end_timestamp||null,attended:N,attendance_waived:F,watched:B,is_attended:N,attendance_status:c.attendance_status||null,course:_})}const E=Array.from(h.values()),v=s>0?E.length>=s:!1;o.lectures={records:E,count:s,next:a.next||null,previous:a.previous||null,isComplete:v,updatedAt:n},o.diagnostics.lectureAllCaptured=!0;break}case g.CALENDAR_ENTITY_ALL:{const i=Array.isArray(a)?a:[],s=new Map;for(const l of o.calendar.records||[])l&&l.hash&&s.set(l.hash,l);for(const l of i)l&&l.hash&&s.set(l.hash,{hash:l.hash,title:l.title,start_timestamp:l.start_timestamp,end_timestamp:l.end_timestamp,type:l.type});const h=Array.from(s.values());o.calendar={records:h,count:h.length,updatedAt:n},o.diagnostics.calendarCaptured=!0;break}case g.LEARNING_COURSE_ALL:{const i=Array.isArray(a)?a:[],s=new Map;for(const l of o.learningCourse.records||[])l&&l.hash&&s.set(l.hash,l);for(const l of i)l&&l.hash&&s.set(l.hash,{hash:l.hash,title:l.title,short_display_name:l.short_display_name});const h=Array.from(s.values());o.learningCourse={records:h,count:h.length,updatedAt:n},o.diagnostics.learningCourseCaptured=!0;break}}o.lastCapturedAt=n;const r=H(t);return new Promise((i,s)=>{chrome.storage.local.set({[r]:o},()=>{chrome.runtime.lastError?s(chrome.runtime.lastError):i(o)})})})},async saveCollectionMetadata(t,e){return W(t,async()=>{const a=await this.getCourseAttendanceData(t)||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},collectionMetadata:{lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1},lastCapturedAt:null};a.collectionMetadata={...a.collectionMetadata||{},...e};const n=H(t);return new Promise((o,r)=>{var i;if(typeof chrome>"u"||!((i=chrome.storage)!=null&&i.local)){o(a);return}chrome.storage.local.set({[n]:a},()=>{var s;(s=chrome.runtime)!=null&&s.lastError?r(chrome.runtime.lastError):o(a)})})})},async getActiveSession(){return new Promise(t=>{var e;if(typeof chrome>"u"||!((e=chrome.storage)!=null&&e.local)){t(null);return}chrome.storage.local.get([f.ACTIVE_COLLECTION_SESSION],a=>{var n;(n=chrome.runtime)!=null&&n.lastError?t(null):t(a[f.ACTIVE_COLLECTION_SESSION]||null)})})},async setActiveSession(t){return new Promise(e=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){e();return}chrome.storage.local.set({[f.ACTIVE_COLLECTION_SESSION]:t},()=>{e()})})},async clearActiveSession(){return new Promise(t=>{var e;if(typeof chrome>"u"||!((e=chrome.storage)!=null&&e.local)){t();return}chrome.storage.local.remove([f.ACTIVE_COLLECTION_SESSION],()=>{t()})})},async getSubjectPreferences(t){return new Promise(e=>{var n;if(!t||typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){e(null);return}const a=D(t);chrome.storage.local.get([a],o=>{var r;if((r=chrome.runtime)!=null&&r.lastError){e(null);return}e(o[a]||null)})})},async saveSubjectPreferences(t,e){return new Promise((a,n)=>{var i;if(!t||typeof chrome>"u"||!((i=chrome.storage)!=null&&i.local)){a({courseHash:t,preferences:e,updatedAt:new Date().toISOString()});return}const o=D(t),r={courseHash:t,preferences:e&&typeof e=="object"?e:{},updatedAt:new Date().toISOString()};chrome.storage.local.set({[o]:r},()=>{var s;(s=chrome.runtime)!=null&&s.lastError?n(chrome.runtime.lastError):a(r)})})},async resetSubjectPreferences(t){return new Promise((e,a)=>{var o;if(!t||typeof chrome>"u"||!((o=chrome.storage)!=null&&o.local)){e(!0);return}const n=D(t);chrome.storage.local.remove([n],()=>{var r;(r=chrome.runtime)!=null&&r.lastError?a(chrome.runtime.lastError):e(!0)})})},async resolveSubjectPreferences(t,e=[]){const a=await this.getSubjectPreferences(t),n={},o=a!=null&&a.preferences&&typeof a.preferences=="object"?a.preferences:{};for(const r of e)typeof o[r]=="boolean"?n[r]=o[r]:n[r]=!0;return n},async getTheme(){return new Promise(t=>{var e;if(typeof chrome>"u"||!((e=chrome.storage)!=null&&e.local)){t(A);return}chrome.storage.local.get([f.SELECTED_THEME],a=>{var o;if((o=chrome.runtime)!=null&&o.lastError){t(A);return}const n=a[f.SELECTED_THEME];t(w(n)?n.toLowerCase():A)})})},async setTheme(t){const e=w(t)?t.toLowerCase():A;return new Promise((a,n)=>{var o;if(typeof chrome>"u"||!((o=chrome.storage)!=null&&o.local)){a(e);return}chrome.storage.local.set({[f.SELECTED_THEME]:e},()=>{var r;(r=chrome.runtime)!=null&&r.lastError?n(chrome.runtime.lastError):a(e)})})}},G="nao-theme-styles",U="nao-theme-backdrop",V="nao_cached_theme";function Q(t){const e=w(t)?t.toLowerCase():A;if(e===y.NORMAL)return"";switch(e){case y.SNOWFALL:return Array.from({length:72}).map((n,o)=>{const r=((o*1.38+o%5*4.2+o%11*2.1)%99.2).toFixed(1);let i,s,h,l;o%6===0?(i=7+o%3,s=(6.5+o%4*.8).toFixed(1),h=(.75+o%3*.08).toFixed(2),l=o%2===0?"nao-snow-sway-large-r":"nao-snow-sway-large-l"):o%6===2||o%6===4?(i=4+o%3,s=(9+o%5*.9).toFixed(1),h=(.65+o%4*.06).toFixed(2),l=o%2===0?"nao-snow-sway-med-r":"nao-snow-sway-med-l"):(i=2+o%3*.7,s=(12+o%6*1.1).toFixed(1),h=(.45+o%4*.08).toFixed(2),l=o%2===0?"nao-snow-sway-sm-r":"nao-snow-sway-sm-l");const E=-(o*.28%15).toFixed(1);return`<div class="nao-snow-particle ${l}" style="left:${r}%;width:${Number(i).toFixed(1)}px;height:${Number(i).toFixed(1)}px;animation-duration:${s}s;animation-delay:${E}s;opacity:${h};"></div>`}).join("");case y.SUNRISE:return'<div class="nao-sunrise-glow"></div>';case y.RAINFALL:return Array.from({length:24}).map((a,n)=>{const o=(n*4.2+n%4*1.8)%98,r=1.1+n%4*.25,i=n*.15%1.2,s=20+n%4*6;return`<div class="nao-rain-streak" style="left:${o}%;height:${s}px;animation-duration:${r}s;animation-delay:${i}s;"></div>`}).join("");case y.COMIC:return'<div class="nao-comic-halftone"></div>';default:return""}}function Y(){if(typeof document>"u")return;let t=document.getElementById(G);if(t)t.textContent!==k&&(t.textContent=k),document.head&&t.parentNode!==document.head&&document.head.appendChild(t);else{t=document.createElement("style"),t.id=G,t.textContent=k;const e=document.head||document.documentElement;e&&e.appendChild(t)}}function K(t){if(typeof document>"u")return null;const e=w(t)?t.toLowerCase():A;let a=document.getElementById(U);if(e===y.NORMAL)return a&&(a.innerHTML="",a.removeAttribute("data-nao-backdrop-theme")),a;if(a)document.body&&a.parentNode!==document.body&&document.body.appendChild(a);else{a=document.createElement("div"),a.id=U,a.setAttribute("aria-hidden","true");const n=document.body||document.documentElement;n&&n.appendChild(a)}return(a.getAttribute("data-nao-backdrop-theme")!==e||!a.innerHTML)&&(a.innerHTML=Q(e),a.setAttribute("data-nao-backdrop-theme",e)),a}function C(t){if(typeof document>"u")return;const e=w(t)?t.toLowerCase():A;try{sessionStorage.setItem(V,e)}catch{}if(e===y.NORMAL){document.documentElement.removeAttribute("data-nao-theme");const a=document.getElementById(U);a&&(a.innerHTML="",a.setAttribute("data-nao-backdrop-theme",""));return}document.documentElement.setAttribute("data-nao-theme",e),Y(),K(e)}async function J(){var e,a;if(typeof document>"u")return;try{const n=sessionStorage.getItem(V);n&&w(n)&&n!==y.NORMAL&&C(n)}catch{}try{const n=await P.getTheme();C(n)}catch{}const t=async()=>{try{const n=await P.getTheme();n!==y.NORMAL&&C(n)}catch{}};document.readyState==="loading"&&document.addEventListener("DOMContentLoaded",t),typeof MutationObserver<"u"&&document.documentElement&&new MutationObserver(()=>{const o=document.documentElement.getAttribute("data-nao-theme");o&&w(o)&&o!==y.NORMAL&&(Y(),K(o))}).observe(document.documentElement,{childList:!0,subtree:!1}),typeof chrome<"u"&&((e=chrome.storage)!=null&&e.onChanged)&&chrome.storage.onChanged.addListener((n,o)=>{if(o==="local"&&n[f.SELECTED_THEME]){const r=n[f.SELECTED_THEME].newValue;w(r)&&C(r)}}),typeof chrome<"u"&&((a=chrome.runtime)!=null&&a.onMessage)&&chrome.runtime.onMessage.addListener(n=>{(n==null?void 0:n.type)==="THEME_CHANGED"&&w(n.theme)&&C(n.theme)}),window.addEventListener("message",n=>{var o;n.origin===window.location.origin&&((o=n.data)==null?void 0:o.type)==="THEME_CHANGED"&&w(n.data.theme)&&C(n.data.theme)}),window.addEventListener("popstate",async()=>{try{const n=await P.getTheme();C(n)}catch{}})}console.log("[Newton ContentScript] Content script loaded in isolated world."),J();let z=null,O=window.location.href;function S(){const t=window.location.href;if(!R(t))return;const e=j(t);!e||e===z||chrome.runtime.sendMessage({type:"COURSE_HASH_DETECTED",payload:{courseHash:e,url:t,timestamp:new Date().toISOString()}},a=>{!chrome.runtime.lastError&&(a==null?void 0:a.status)==="success"&&(z=e)})}S(),window.addEventListener("popstate",S),window.addEventListener("hashchange",S);const X=new MutationObserver(()=>{window.location.href!==O&&(O=window.location.href,S())});function tt(){document.body?X.observe(document.body,{childList:!0,subtree:!0}):document.addEventListener("DOMContentLoaded",()=>{document.body&&X.observe(document.body,{childList:!0,subtree:!0})})}tt(),setInterval(()=>{window.location.href!==O&&(O=window.location.href,S())},2e3);const at=new Set(Object.values(g));window.addEventListener("message",t=>{if(t.origin!==window.location.origin)return;const e=t.data;if(!e||e.source!=="NEWTON_OBSERVER_V1")return;const{endpointType:a,courseHash:n,data:o,url:r,timestamp:i}=e;at.has(a)&&M(n)&&(!o||typeof o!="object"||(console.log(`[Newton ContentScript] Received ${a} for course ${n}. Forwarding to service worker.`),chrome.runtime.sendMessage({type:"CAPTURED_API_RESPONSE",payload:{endpointType:a,courseHash:n,data:o,url:r,timestamp:i||new Date().toISOString()}},s=>{chrome.runtime.lastError?console.warn("[Newton ContentScript] Error relaying captured data to background:",chrome.runtime.lastError.message):(s==null?void 0:s.status)==="success"&&console.log(`[Newton ContentScript] Service worker confirmed storage of ${a}.`)})))});try{window.postMessage({source:"NEWTON_CONTENT_SCRIPT_READY"},window.location.origin)}catch{}if(window.location.search.includes("autoSync=true")||window.location.hash.includes("auto-sync")){let v=function(){E&&(clearTimeout(E),E=null),$&&clearInterval($)},c=function(){if(E&&(clearTimeout(E),E=null),!e)return;const p=Date.now()-i,u=Math.max(0,r-p),m=Math.min(o,u);E=setTimeout(()=>{if(e){console.warn("[Newton ContentScript] In-tab watchdog reached inactivity limit. Signaling timeout."),v();const d=j(window.location.href);chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_TIMEOUT",payload:{courseHash:d,url:window.location.href}})}},m)},N=function(){const p=[],u=document.querySelectorAll('div[class*="sc-3fcd8b21-0"], div[class*="past-lectures"], div[class*="scroll"], div[class*="Lectures"]');for(const d of u)d.scrollHeight>d.clientHeight&&d.clientHeight>0&&p.push(d);const m=document.querySelectorAll("div, main, section");for(const d of m)if(d.scrollHeight>d.clientHeight&&d.clientHeight>0)try{const b=window.getComputedStyle(d),T=b.overflowY,x=b.overflow;(T==="auto"||T==="scroll"||x==="auto"||x==="scroll")&&(p.includes(d)||p.push(d))}catch{}return p},F=function(p,u){const m=I(u,window.location.origin);!m||m.endpointType!==g.LECTURE_ALL||chrome.runtime.sendMessage({type:"CAPTURED_API_RESPONSE",payload:{endpointType:m.endpointType,courseHash:m.courseHash,data:p,url:u,timestamp:new Date().toISOString()}},()=>{var d;(d=chrome.runtime)!=null&&d.lastError})},_=function(){if(!e||a>=n)return;const p=N();let u=!1;for(const m of p)try{m.scrollTop+m.clientHeight>=m.scrollHeight-4&&m.scrollHeight>m.clientHeight+50&&(m.scrollTop=Math.max(0,m.scrollHeight-m.clientHeight-120)),m.scrollTop=m.scrollHeight,m.dispatchEvent(new Event("scroll",{bubbles:!0,cancelable:!1})),u=!0}catch{}try{const m=document.documentElement.scrollHeight||document.body.scrollHeight;m>window.innerHeight&&(window.scrollTo(0,m),window.dispatchEvent(new Event("scroll",{bubbles:!0,cancelable:!1})),u=!0)}catch{}try{const d=Array.from(document.querySelectorAll("button")).find(b=>{const T=(b.className||"").toLowerCase(),x=(b.textContent||"").trim().toLowerCase();return T.includes("load-more")||T.includes("loadmore")||x.includes("load more")||x.includes("load-more")});d&&!d.disabled&&(d.click(),u=!0)}catch{}u&&a++,h&&Date.now()-s>=3500&&B()};console.log("[Newton ContentScript] Running in autoSync mode for background collection.");const t=window.location.pathname.toLowerCase();(t.includes("/login")||t.includes("/signin"))&&chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_LOGIN_REQUIRED",payload:{url:window.location.href}});let e=!0,a=0;const n=150,o=25e3,r=12e4,i=Date.now();let s=Date.now(),h=null,l=!1,E=null;async function B(){if(!e||l||!h||Date.now()-s<3500)return;const p=I(h,window.location.origin);if(!(!p||p.endpointType!==g.LECTURE_ALL)){l=!0;try{for(;e&&h;){const u=h,m=I(u,window.location.origin);if(!m||m.endpointType!==g.LECTURE_ALL)break;const d=await fetch(u,{method:"GET",credentials:"include",headers:{Accept:"application/json"}});if(d.status===401||d.status===403){chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_LOGIN_REQUIRED",payload:{url:window.location.href}}),e=!1,v();break}if(!d.ok)break;const b=await d.json();if(s=Date.now(),h=(b==null?void 0:b.next)||null,c(),F(b,u),!(b!=null&&b.next)){e=!1,v();break}await new Promise(T=>setTimeout(T,200))}}catch{}finally{l=!1}}}window.addEventListener("message",p=>{if(p.origin!==window.location.origin)return;const u=p.data;if((u==null?void 0:u.source)==="NEWTON_OBSERVER_V1"&&(u==null?void 0:u.endpointType)===g.LECTURE_ALL){const m=u.data;s=Date.now(),m&&m.next!==null&&m.next!==void 0?(e=!0,h=m.next,c(),setTimeout(()=>{_()},400)):m&&m.next===null&&(e=!1,h=null,v())}}),window.addEventListener("DOMContentLoaded",()=>{setTimeout(_,1e3)}),setTimeout(_,2e3);const $=setInterval(()=>{if(!e||a>=n){clearInterval($);return}_()},1500);c()}})();
