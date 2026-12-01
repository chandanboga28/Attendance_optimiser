(function(){"use strict";const X=["newtonschool.co","my.newtonschool.co"];function R(t){try{if(!t||typeof t!="string")return!1;const a=new URL(t);return X.some(e=>a.hostname===e||a.hostname.endsWith(`.${e}`))}catch{return!1}}function M(t){return!t||typeof t!="string"?!1:/^[a-zA-Z0-9_-]{4,64}$/.test(t.trim())}function $(t){try{if(!t||typeof t!="string"||!R(t))return null;const e=new URL(t).pathname.match(/\/course\/([a-zA-Z0-9_-]+)/);if(e&&e[1]){const n=e[1].trim();if(M(n))return n}return null}catch{return null}}const g={SELF_PERFORMANCE:"self_performance",LECTURE_ALL:"lecture_all",CALENDAR_ENTITY_ALL:"calendar_entity_all",LEARNING_COURSE_ALL:"learning_course_all"},Z=[{type:g.SELF_PERFORMANCE,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/self_performance\/?$/},{type:g.LECTURE_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/lecture\/all\/?$/},{type:g.CALENDAR_ENTITY_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/calendar_entity\/all\/?$/},{type:g.LEARNING_COURSE_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/learning_course\/all\/?$/}];function I(t,a="https://my.newtonschool.co"){if(!t||typeof t!="string")return null;try{const e=new URL(t,a);if(e.hostname&&!R(e.href))return null;const n=e.pathname;for(const o of Z){const r=n.match(o.regex);if(r&&r[1]){const c=r[1].trim();if(M(c))return{endpointType:o.type,courseHash:c,pathname:n}}}return null}catch{return null}}const q=`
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
`,y={NORMAL:"normal",SNOWFALL:"snowfall",SUNRISE:"sunrise",RAINFALL:"rainfall",AURORA:"aurora"},_=y.NORMAL;function w(t){return typeof t=="string"&&Object.values(y).includes(t.toLowerCase())}const f={COURSE_HASH:"courseHash",COURSE_HASH_UPDATED_AT:"courseHashUpdatedAt",LAST_DETECTED_URL:"lastDetectedUrl",ACTIVE_COLLECTION_SESSION:"active_collection_session",SELECTED_THEME:"selected_theme"};function D(t){return`course_data_${t}`}function k(t){return`subject_preferences_${t}`}const x=new Map;function j(t,a){if(!t)return a();const n=(x.get(t)||Promise.resolve()).then(()=>a(),()=>a()),o=n.finally(()=>{x.get(t)===o&&x.delete(t)});return x.set(t,o),n}const H={async getCourseContext(){return new Promise(t=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){t({courseHash:null,courseHashUpdatedAt:null,lastDetectedUrl:null});return}chrome.storage.local.get([f.COURSE_HASH,f.COURSE_HASH_UPDATED_AT,f.LAST_DETECTED_URL],e=>{if(chrome.runtime.lastError){t({courseHash:null,courseHashUpdatedAt:null,lastDetectedUrl:null});return}t({courseHash:e[f.COURSE_HASH]||null,courseHashUpdatedAt:e[f.COURSE_HASH_UPDATED_AT]||null,lastDetectedUrl:e[f.LAST_DETECTED_URL]||null})})})},async setCourseContext(t,a,e=new Date().toISOString()){return new Promise((n,o)=>{var c;if(typeof chrome>"u"||!((c=chrome.storage)!=null&&c.local)){n(!1);return}const r={[f.COURSE_HASH]:t,[f.LAST_DETECTED_URL]:a,[f.COURSE_HASH_UPDATED_AT]:e};chrome.storage.local.set(r,()=>{chrome.runtime.lastError?o(chrome.runtime.lastError):n(!0)})})},async getCourseAttendanceData(t){return new Promise(a=>{var n;if(!t||typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){a(null);return}const e=D(t);chrome.storage.local.get([e],o=>{const r=o[e]||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},collectionMetadata:{lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1},lastCapturedAt:null};r.collectionMetadata||(r.collectionMetadata={lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1}),a(r)})})},async saveCapturedEndpoint(t,a,e,n=new Date().toISOString()){return j(t,async()=>{const o=await this.getCourseAttendanceData(t)||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},lastCapturedAt:null};switch(a){case g.SELF_PERFORMANCE:{o.selfPerformance={total_lectures:e.total_lectures,total_lectures_attended:e.total_lectures_attended,updatedAt:n},o.diagnostics.selfPerformanceCaptured=!0;break}case g.LECTURE_ALL:{const c=Array.isArray(e.results)?e.results:[],s=typeof e.count=="number"?e.count:o.lectures.count||c.length,u=new Map;for(const d of o.lectures.records||[])d&&d.hash&&u.set(d.hash,d);const l=d=>typeof d=="boolean"?d:null;for(const d of c)if(d&&d.hash){const N=l(d.attended!==void 0?d.attended:d.is_attended),U=l(d.attendance_waived),F=l(d.watched);let A=null;typeof d.course=="object"&&d.course!==null?A={hash:d.course.hash||null,short_display_name:d.course.short_display_name||null,title:d.course.title||null}:typeof d.course=="string"&&d.course?A={hash:d.course,short_display_name:null,title:null}:A={hash:t,short_display_name:null,title:null},u.set(d.hash,{hash:d.hash,title:d.title||null,start_timestamp:d.start_timestamp||null,end_timestamp:d.end_timestamp||null,attended:N,attendance_waived:U,watched:F,is_attended:N,attendance_status:d.attendance_status||null,course:A})}const E=Array.from(u.values()),S=s>0?E.length>=s:!1;o.lectures={records:E,count:s,next:e.next||null,previous:e.previous||null,isComplete:S,updatedAt:n},o.diagnostics.lectureAllCaptured=!0;break}case g.CALENDAR_ENTITY_ALL:{const c=Array.isArray(e)?e:[],s=new Map;for(const l of o.calendar.records||[])l&&l.hash&&s.set(l.hash,l);for(const l of c)l&&l.hash&&s.set(l.hash,{hash:l.hash,title:l.title,start_timestamp:l.start_timestamp,end_timestamp:l.end_timestamp,type:l.type});const u=Array.from(s.values());o.calendar={records:u,count:u.length,updatedAt:n},o.diagnostics.calendarCaptured=!0;break}case g.LEARNING_COURSE_ALL:{const c=Array.isArray(e)?e:[],s=new Map;for(const l of o.learningCourse.records||[])l&&l.hash&&s.set(l.hash,l);for(const l of c)l&&l.hash&&s.set(l.hash,{hash:l.hash,title:l.title,short_display_name:l.short_display_name});const u=Array.from(s.values());o.learningCourse={records:u,count:u.length,updatedAt:n},o.diagnostics.learningCourseCaptured=!0;break}}o.lastCapturedAt=n;const r=D(t);return new Promise((c,s)=>{chrome.storage.local.set({[r]:o},()=>{chrome.runtime.lastError?s(chrome.runtime.lastError):c(o)})})})},async saveCollectionMetadata(t,a){return j(t,async()=>{const e=await this.getCourseAttendanceData(t)||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},collectionMetadata:{lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1},lastCapturedAt:null};e.collectionMetadata={...e.collectionMetadata||{},...a};const n=D(t);return new Promise((o,r)=>{var c;if(typeof chrome>"u"||!((c=chrome.storage)!=null&&c.local)){o(e);return}chrome.storage.local.set({[n]:e},()=>{var s;(s=chrome.runtime)!=null&&s.lastError?r(chrome.runtime.lastError):o(e)})})})},async getActiveSession(){return new Promise(t=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){t(null);return}chrome.storage.local.get([f.ACTIVE_COLLECTION_SESSION],e=>{var n;(n=chrome.runtime)!=null&&n.lastError?t(null):t(e[f.ACTIVE_COLLECTION_SESSION]||null)})})},async setActiveSession(t){return new Promise(a=>{var e;if(typeof chrome>"u"||!((e=chrome.storage)!=null&&e.local)){a();return}chrome.storage.local.set({[f.ACTIVE_COLLECTION_SESSION]:t},()=>{a()})})},async clearActiveSession(){return new Promise(t=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){t();return}chrome.storage.local.remove([f.ACTIVE_COLLECTION_SESSION],()=>{t()})})},async getSubjectPreferences(t){return new Promise(a=>{var n;if(!t||typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){a(null);return}const e=k(t);chrome.storage.local.get([e],o=>{var r;if((r=chrome.runtime)!=null&&r.lastError){a(null);return}a(o[e]||null)})})},async saveSubjectPreferences(t,a){return new Promise((e,n)=>{var c;if(!t||typeof chrome>"u"||!((c=chrome.storage)!=null&&c.local)){e({courseHash:t,preferences:a,updatedAt:new Date().toISOString()});return}const o=k(t),r={courseHash:t,preferences:a&&typeof a=="object"?a:{},updatedAt:new Date().toISOString()};chrome.storage.local.set({[o]:r},()=>{var s;(s=chrome.runtime)!=null&&s.lastError?n(chrome.runtime.lastError):e(r)})})},async resetSubjectPreferences(t){return new Promise((a,e)=>{var o;if(!t||typeof chrome>"u"||!((o=chrome.storage)!=null&&o.local)){a(!0);return}const n=k(t);chrome.storage.local.remove([n],()=>{var r;(r=chrome.runtime)!=null&&r.lastError?e(chrome.runtime.lastError):a(!0)})})},async resolveSubjectPreferences(t,a=[]){const e=await this.getSubjectPreferences(t),n={},o=e!=null&&e.preferences&&typeof e.preferences=="object"?e.preferences:{};for(const r of a)typeof o[r]=="boolean"?n[r]=o[r]:n[r]=!0;return n},async getTheme(){return new Promise(t=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){t(_);return}chrome.storage.local.get([f.SELECTED_THEME],e=>{var o;if((o=chrome.runtime)!=null&&o.lastError){t(_);return}const n=e[f.SELECTED_THEME];t(w(n)?n.toLowerCase():_)})})},async setTheme(t){const a=w(t)?t.toLowerCase():_;return new Promise((e,n)=>{var o;if(typeof chrome>"u"||!((o=chrome.storage)!=null&&o.local)){e(a);return}chrome.storage.local.set({[f.SELECTED_THEME]:a},()=>{var r;(r=chrome.runtime)!=null&&r.lastError?n(chrome.runtime.lastError):e(a)})})}},W="nao-theme-styles",P="nao-theme-backdrop",G="nao_cached_theme";function Q(t){const a=w(t)?t.toLowerCase():_;if(a===y.NORMAL)return"";switch(a){case y.SNOWFALL:return Array.from({length:72}).map((n,o)=>{const r=((o*1.38+o%5*4.2+o%11*2.1)%99.2).toFixed(1);let c,s,u,l;o%6===0?(c=7+o%3,s=(6.5+o%4*.8).toFixed(1),u=(.75+o%3*.08).toFixed(2),l=o%2===0?"nao-snow-sway-large-r":"nao-snow-sway-large-l"):o%6===2||o%6===4?(c=4+o%3,s=(9+o%5*.9).toFixed(1),u=(.65+o%4*.06).toFixed(2),l=o%2===0?"nao-snow-sway-med-r":"nao-snow-sway-med-l"):(c=2+o%3*.7,s=(12+o%6*1.1).toFixed(1),u=(.45+o%4*.08).toFixed(2),l=o%2===0?"nao-snow-sway-sm-r":"nao-snow-sway-sm-l");const E=-(o*.28%15).toFixed(1);return`<div class="nao-snow-particle ${l}" style="left:${r}%;width:${Number(c).toFixed(1)}px;height:${Number(c).toFixed(1)}px;animation-duration:${s}s;animation-delay:${E}s;opacity:${u};"></div>`}).join("");case y.SUNRISE:return'<div class="nao-sunrise-glow"></div>';case y.RAINFALL:return Array.from({length:24}).map((e,n)=>{const o=(n*4.2+n%4*1.8)%98,r=1.1+n%4*.25,c=n*.15%1.2,s=20+n%4*6;return`<div class="nao-rain-streak" style="left:${o}%;height:${s}px;animation-duration:${r}s;animation-delay:${c}s;"></div>`}).join("");case y.AURORA:return'<div class="nao-aurora-glow"></div>';default:return""}}function V(){if(typeof document>"u")return;let t=document.getElementById(W);if(t)document.head&&t.parentNode!==document.head&&document.head.appendChild(t);else{t=document.createElement("style"),t.id=W,t.textContent=q;const a=document.head||document.documentElement;a&&a.appendChild(t)}}function Y(t){if(typeof document>"u")return null;const a=w(t)?t.toLowerCase():_;let e=document.getElementById(P);if(a===y.NORMAL)return e&&(e.innerHTML=""),e;if(e)document.body&&e.parentNode!==document.body&&document.body.appendChild(e);else{e=document.createElement("div"),e.id=P,e.setAttribute("aria-hidden","true");const n=document.body||document.documentElement;n&&n.appendChild(e)}return e.innerHTML=Q(a),e}function C(t){if(typeof document>"u")return;const a=w(t)?t.toLowerCase():_;try{sessionStorage.setItem(G,a)}catch{}if(a===y.NORMAL){document.documentElement.removeAttribute("data-nao-theme");const e=document.getElementById(P);e&&(e.innerHTML="");return}document.documentElement.setAttribute("data-nao-theme",a),V(),Y(a)}async function J(){var a,e;if(typeof document>"u")return;try{const n=sessionStorage.getItem(G);n&&w(n)&&n!==y.NORMAL&&C(n)}catch{}try{const n=await H.getTheme();C(n)}catch{}const t=async()=>{try{const n=await H.getTheme();n!==y.NORMAL&&C(n)}catch{}};document.readyState==="loading"&&document.addEventListener("DOMContentLoaded",t),typeof MutationObserver<"u"&&document.documentElement&&new MutationObserver(()=>{const o=document.documentElement.getAttribute("data-nao-theme");o&&w(o)&&o!==y.NORMAL&&(V(),Y(o))}).observe(document.documentElement,{childList:!0,subtree:!1}),typeof chrome<"u"&&((a=chrome.storage)!=null&&a.onChanged)&&chrome.storage.onChanged.addListener((n,o)=>{if(o==="local"&&n[f.SELECTED_THEME]){const r=n[f.SELECTED_THEME].newValue;w(r)&&C(r)}}),typeof chrome<"u"&&((e=chrome.runtime)!=null&&e.onMessage)&&chrome.runtime.onMessage.addListener(n=>{(n==null?void 0:n.type)==="THEME_CHANGED"&&w(n.theme)&&C(n.theme)}),window.addEventListener("message",n=>{var o;n.origin===window.location.origin&&((o=n.data)==null?void 0:o.type)==="THEME_CHANGED"&&w(n.data.theme)&&C(n.data.theme)}),window.addEventListener("popstate",async()=>{try{const n=await H.getTheme();C(n)}catch{}})}console.log("[Newton ContentScript] Content script loaded in isolated world."),J();let K=null,O=window.location.href;function v(){const t=window.location.href;if(!R(t))return;const a=$(t);!a||a===K||chrome.runtime.sendMessage({type:"COURSE_HASH_DETECTED",payload:{courseHash:a,url:t,timestamp:new Date().toISOString()}},e=>{!chrome.runtime.lastError&&(e==null?void 0:e.status)==="success"&&(K=a)})}v(),window.addEventListener("popstate",v),window.addEventListener("hashchange",v);const z=new MutationObserver(()=>{window.location.href!==O&&(O=window.location.href,v())});function tt(){document.body?z.observe(document.body,{childList:!0,subtree:!0}):document.addEventListener("DOMContentLoaded",()=>{document.body&&z.observe(document.body,{childList:!0,subtree:!0})})}tt(),setInterval(()=>{window.location.href!==O&&(O=window.location.href,v())},2e3);const et=new Set(Object.values(g));window.addEventListener("message",t=>{if(t.origin!==window.location.origin)return;const a=t.data;if(!a||a.source!=="NEWTON_OBSERVER_V1")return;const{endpointType:e,courseHash:n,data:o,url:r,timestamp:c}=a;et.has(e)&&M(n)&&(!o||typeof o!="object"||(console.log(`[Newton ContentScript] Received ${e} for course ${n}. Forwarding to service worker.`),chrome.runtime.sendMessage({type:"CAPTURED_API_RESPONSE",payload:{endpointType:e,courseHash:n,data:o,url:r,timestamp:c||new Date().toISOString()}},s=>{chrome.runtime.lastError?console.warn("[Newton ContentScript] Error relaying captured data to background:",chrome.runtime.lastError.message):(s==null?void 0:s.status)==="success"&&console.log(`[Newton ContentScript] Service worker confirmed storage of ${e}.`)})))});try{window.postMessage({source:"NEWTON_CONTENT_SCRIPT_READY"},window.location.origin)}catch{}if(window.location.search.includes("autoSync=true")||window.location.hash.includes("auto-sync")){let S=function(){E&&(clearTimeout(E),E=null),B&&clearInterval(B)},d=function(){if(E&&(clearTimeout(E),E=null),!a)return;const p=Date.now()-c,h=Math.max(0,r-p),i=Math.min(o,h);E=setTimeout(()=>{if(a){console.warn("[Newton ContentScript] In-tab watchdog reached inactivity limit. Signaling timeout."),S();const m=$(window.location.href);chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_TIMEOUT",payload:{courseHash:m,url:window.location.href}})}},i)},N=function(){const p=[],h=document.querySelectorAll('div[class*="sc-3fcd8b21-0"], div[class*="past-lectures"], div[class*="scroll"], div[class*="Lectures"]');for(const m of h)m.scrollHeight>m.clientHeight&&m.clientHeight>0&&p.push(m);const i=document.querySelectorAll("div, main, section");for(const m of i)if(m.scrollHeight>m.clientHeight&&m.clientHeight>0)try{const b=window.getComputedStyle(m),T=b.overflowY,L=b.overflow;(T==="auto"||T==="scroll"||L==="auto"||L==="scroll")&&(p.includes(m)||p.push(m))}catch{}return p},U=function(p,h){const i=I(h,window.location.origin);!i||i.endpointType!==g.LECTURE_ALL||chrome.runtime.sendMessage({type:"CAPTURED_API_RESPONSE",payload:{endpointType:i.endpointType,courseHash:i.courseHash,data:p,url:h,timestamp:new Date().toISOString()}},()=>{var m;(m=chrome.runtime)!=null&&m.lastError})},A=function(){if(!a||e>=n)return;const p=N();let h=!1;for(const i of p)try{i.scrollTop+i.clientHeight>=i.scrollHeight-4&&i.scrollHeight>i.clientHeight+50&&(i.scrollTop=Math.max(0,i.scrollHeight-i.clientHeight-120)),i.scrollTop=i.scrollHeight,i.dispatchEvent(new Event("scroll",{bubbles:!0,cancelable:!1})),h=!0}catch{}try{const i=document.documentElement.scrollHeight||document.body.scrollHeight;i>window.innerHeight&&(window.scrollTo(0,i),window.dispatchEvent(new Event("scroll",{bubbles:!0,cancelable:!1})),h=!0)}catch{}try{const m=Array.from(document.querySelectorAll("button")).find(b=>{const T=(b.className||"").toLowerCase(),L=(b.textContent||"").trim().toLowerCase();return T.includes("load-more")||T.includes("loadmore")||L.includes("load more")||L.includes("load-more")});m&&!m.disabled&&(m.click(),h=!0)}catch{}h&&e++,u&&Date.now()-s>=3500&&F()};console.log("[Newton ContentScript] Running in autoSync mode for background collection.");const t=window.location.pathname.toLowerCase();(t.includes("/login")||t.includes("/signin"))&&chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_LOGIN_REQUIRED",payload:{url:window.location.href}});let a=!0,e=0;const n=150,o=25e3,r=12e4,c=Date.now();let s=Date.now(),u=null,l=!1,E=null;async function F(){if(!a||l||!u||Date.now()-s<3500)return;const p=I(u,window.location.origin);if(!(!p||p.endpointType!==g.LECTURE_ALL)){l=!0;try{for(;a&&u;){const h=u,i=I(h,window.location.origin);if(!i||i.endpointType!==g.LECTURE_ALL)break;const m=await fetch(h,{method:"GET",credentials:"include",headers:{Accept:"application/json"}});if(m.status===401||m.status===403){chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_LOGIN_REQUIRED",payload:{url:window.location.href}}),a=!1,S();break}if(!m.ok)break;const b=await m.json();if(s=Date.now(),u=(b==null?void 0:b.next)||null,d(),U(b,h),!(b!=null&&b.next)){a=!1,S();break}await new Promise(T=>setTimeout(T,200))}}catch{}finally{l=!1}}}window.addEventListener("message",p=>{if(p.origin!==window.location.origin)return;const h=p.data;if((h==null?void 0:h.source)==="NEWTON_OBSERVER_V1"&&(h==null?void 0:h.endpointType)===g.LECTURE_ALL){const i=h.data;s=Date.now(),i&&i.next!==null&&i.next!==void 0?(a=!0,u=i.next,d(),setTimeout(()=>{A()},400)):i&&i.next===null&&(a=!1,u=null,S())}}),window.addEventListener("DOMContentLoaded",()=>{setTimeout(A,1e3)}),setTimeout(A,2e3);const B=setInterval(()=>{if(!a||e>=n){clearInterval(B);return}A()},1500);d()}})();
