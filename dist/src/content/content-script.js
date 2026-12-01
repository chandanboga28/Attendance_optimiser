(function(){"use strict";const q=["newtonschool.co","my.newtonschool.co"];function R(t){try{if(!t||typeof t!="string")return!1;const a=new URL(t);return q.some(e=>a.hostname===e||a.hostname.endsWith(`.${e}`))}catch{return!1}}function M(t){return!t||typeof t!="string"?!1:/^[a-zA-Z0-9_-]{4,64}$/.test(t.trim())}function G(t){try{if(!t||typeof t!="string"||!R(t))return null;const e=new URL(t).pathname.match(/\/course\/([a-zA-Z0-9_-]+)/);if(e&&e[1]){const o=e[1].trim();if(M(o))return o}return null}catch{return null}}const g={SELF_PERFORMANCE:"self_performance",LECTURE_ALL:"lecture_all",CALENDAR_ENTITY_ALL:"calendar_entity_all",LEARNING_COURSE_ALL:"learning_course_all"},X=[{type:g.SELF_PERFORMANCE,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/self_performance\/?$/},{type:g.LECTURE_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/lecture\/all\/?$/},{type:g.CALENDAR_ENTITY_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/calendar_entity\/all\/?$/},{type:g.LEARNING_COURSE_ALL,regex:/^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/learning_course\/all\/?$/}];function I(t,a="https://my.newtonschool.co"){if(!t||typeof t!="string")return null;try{const e=new URL(t,a);if(e.hostname&&!R(e.href))return null;const o=e.pathname;for(const n of X){const r=o.match(n.regex);if(r&&r[1]){const d=r[1].trim();if(M(d))return{endpointType:n.type,courseHash:d,pathname:o}}}return null}catch{return null}}const H=`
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

/* Theme 2: Comic Pop Zine - Newsprint halftone, 2px ink borders, hard offset drop-shadows */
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
  .nao-comic-halftone {
    animation: none !important;
    transition: none !important;
  }
}
`,E={NORMAL:"normal",SNOWFALL:"snowfall",COMIC:"comic"},A=E.NORMAL;function w(t){return typeof t=="string"&&Object.values(E).includes(t.toLowerCase())}const f={COURSE_HASH:"courseHash",COURSE_HASH_UPDATED_AT:"courseHashUpdatedAt",LAST_DETECTED_URL:"lastDetectedUrl",ACTIVE_COLLECTION_SESSION:"active_collection_session",SELECTED_THEME:"selected_theme"};function D(t){return`course_data_${t}`}function P(t){return`subject_preferences_${t}`}const x=new Map;function V(t,a){if(!t)return a();const o=(x.get(t)||Promise.resolve()).then(()=>a(),()=>a()),n=o.finally(()=>{x.get(t)===n&&x.delete(t)});return x.set(t,n),o}const k={async getCourseContext(){return new Promise(t=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){t({courseHash:null,courseHashUpdatedAt:null,lastDetectedUrl:null});return}chrome.storage.local.get([f.COURSE_HASH,f.COURSE_HASH_UPDATED_AT,f.LAST_DETECTED_URL],e=>{if(chrome.runtime.lastError){t({courseHash:null,courseHashUpdatedAt:null,lastDetectedUrl:null});return}t({courseHash:e[f.COURSE_HASH]||null,courseHashUpdatedAt:e[f.COURSE_HASH_UPDATED_AT]||null,lastDetectedUrl:e[f.LAST_DETECTED_URL]||null})})})},async setCourseContext(t,a,e=new Date().toISOString()){return new Promise((o,n)=>{var d;if(typeof chrome>"u"||!((d=chrome.storage)!=null&&d.local)){o(!1);return}const r={[f.COURSE_HASH]:t,[f.LAST_DETECTED_URL]:a,[f.COURSE_HASH_UPDATED_AT]:e};chrome.storage.local.set(r,()=>{chrome.runtime.lastError?n(chrome.runtime.lastError):o(!0)})})},async getCourseAttendanceData(t){return new Promise(a=>{var o;if(!t||typeof chrome>"u"||!((o=chrome.storage)!=null&&o.local)){a(null);return}const e=D(t);chrome.storage.local.get([e],n=>{const r=n[e]||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},collectionMetadata:{lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1},lastCapturedAt:null};r.collectionMetadata||(r.collectionMetadata={lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1}),a(r)})})},async saveCapturedEndpoint(t,a,e,o=new Date().toISOString()){return V(t,async()=>{const n=await this.getCourseAttendanceData(t)||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},lastCapturedAt:null};switch(a){case g.SELF_PERFORMANCE:{n.selfPerformance={total_lectures:e.total_lectures,total_lectures_attended:e.total_lectures_attended,updatedAt:o},n.diagnostics.selfPerformanceCaptured=!0;break}case g.LECTURE_ALL:{const d=Array.isArray(e.results)?e.results:[],m=typeof e.count=="number"?e.count:n.lectures.count||d.length,h=new Map;for(const c of n.lectures.records||[])c&&c.hash&&h.set(c.hash,c);const l=c=>typeof c=="boolean"?c:null;for(const c of d)if(c&&c.hash){const N=l(c.attended!==void 0?c.attended:c.is_attended),F=l(c.attendance_waived),B=l(c.watched);let _=null;typeof c.course=="object"&&c.course!==null?_={hash:c.course.hash||null,short_display_name:c.course.short_display_name||null,title:c.course.title||null}:typeof c.course=="string"&&c.course?_={hash:c.course,short_display_name:null,title:null}:_={hash:t,short_display_name:null,title:null},h.set(c.hash,{hash:c.hash,title:c.title||null,start_timestamp:c.start_timestamp||null,end_timestamp:c.end_timestamp||null,attended:N,attendance_waived:F,watched:B,is_attended:N,attendance_status:c.attendance_status||null,course:_})}const y=Array.from(h.values()),v=m>0?y.length>=m:!1;n.lectures={records:y,count:m,next:e.next||null,previous:e.previous||null,isComplete:v,updatedAt:o},n.diagnostics.lectureAllCaptured=!0;break}case g.CALENDAR_ENTITY_ALL:{const d=Array.isArray(e)?e:[],m=new Map;for(const l of n.calendar.records||[])l&&l.hash&&m.set(l.hash,l);for(const l of d)l&&l.hash&&m.set(l.hash,{hash:l.hash,title:l.title,start_timestamp:l.start_timestamp,end_timestamp:l.end_timestamp,type:l.type});const h=Array.from(m.values());n.calendar={records:h,count:h.length,updatedAt:o},n.diagnostics.calendarCaptured=!0;break}case g.LEARNING_COURSE_ALL:{const d=Array.isArray(e)?e:[],m=new Map;for(const l of n.learningCourse.records||[])l&&l.hash&&m.set(l.hash,l);for(const l of d)l&&l.hash&&m.set(l.hash,{hash:l.hash,title:l.title,short_display_name:l.short_display_name});const h=Array.from(m.values());n.learningCourse={records:h,count:h.length,updatedAt:o},n.diagnostics.learningCourseCaptured=!0;break}}n.lastCapturedAt=o;const r=D(t);return new Promise((d,m)=>{chrome.storage.local.set({[r]:n},()=>{chrome.runtime.lastError?m(chrome.runtime.lastError):d(n)})})})},async saveCollectionMetadata(t,a){return V(t,async()=>{const e=await this.getCourseAttendanceData(t)||{courseHash:t,selfPerformance:null,lectures:{records:[],count:0,next:null,previous:null,isComplete:!1,updatedAt:null},calendar:{records:[],count:0,updatedAt:null},learningCourse:{records:[],count:0,updatedAt:null},diagnostics:{selfPerformanceCaptured:!1,lectureAllCaptured:!1,calendarCaptured:!1,learningCourseCaptured:!1},collectionMetadata:{lastSuccessfulSyncAt:null,cooldownUntil:null,lastAttemptAt:null,status:"idle",failureCount:0,lastFailureReason:null,syncedSelfPerformanceTotal:null,isCatalogComplete:!1},lastCapturedAt:null};e.collectionMetadata={...e.collectionMetadata||{},...a};const o=D(t);return new Promise((n,r)=>{var d;if(typeof chrome>"u"||!((d=chrome.storage)!=null&&d.local)){n(e);return}chrome.storage.local.set({[o]:e},()=>{var m;(m=chrome.runtime)!=null&&m.lastError?r(chrome.runtime.lastError):n(e)})})})},async getActiveSession(){return new Promise(t=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){t(null);return}chrome.storage.local.get([f.ACTIVE_COLLECTION_SESSION],e=>{var o;(o=chrome.runtime)!=null&&o.lastError?t(null):t(e[f.ACTIVE_COLLECTION_SESSION]||null)})})},async setActiveSession(t){return new Promise(a=>{var e;if(typeof chrome>"u"||!((e=chrome.storage)!=null&&e.local)){a();return}chrome.storage.local.set({[f.ACTIVE_COLLECTION_SESSION]:t},()=>{a()})})},async clearActiveSession(){return new Promise(t=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){t();return}chrome.storage.local.remove([f.ACTIVE_COLLECTION_SESSION],()=>{t()})})},async getSubjectPreferences(t){return new Promise(a=>{var o;if(!t||typeof chrome>"u"||!((o=chrome.storage)!=null&&o.local)){a(null);return}const e=P(t);chrome.storage.local.get([e],n=>{var r;if((r=chrome.runtime)!=null&&r.lastError){a(null);return}a(n[e]||null)})})},async saveSubjectPreferences(t,a){return new Promise((e,o)=>{var d;if(!t||typeof chrome>"u"||!((d=chrome.storage)!=null&&d.local)){e({courseHash:t,preferences:a,updatedAt:new Date().toISOString()});return}const n=P(t),r={courseHash:t,preferences:a&&typeof a=="object"?a:{},updatedAt:new Date().toISOString()};chrome.storage.local.set({[n]:r},()=>{var m;(m=chrome.runtime)!=null&&m.lastError?o(chrome.runtime.lastError):e(r)})})},async resetSubjectPreferences(t){return new Promise((a,e)=>{var n;if(!t||typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){a(!0);return}const o=P(t);chrome.storage.local.remove([o],()=>{var r;(r=chrome.runtime)!=null&&r.lastError?e(chrome.runtime.lastError):a(!0)})})},async resolveSubjectPreferences(t,a=[]){const e=await this.getSubjectPreferences(t),o={},n=e!=null&&e.preferences&&typeof e.preferences=="object"?e.preferences:{};for(const r of a)typeof n[r]=="boolean"?o[r]=n[r]:o[r]=!0;return o},async getTheme(){return new Promise(t=>{var a;if(typeof chrome>"u"||!((a=chrome.storage)!=null&&a.local)){t(A);return}chrome.storage.local.get([f.SELECTED_THEME],e=>{var n;if((n=chrome.runtime)!=null&&n.lastError){t(A);return}const o=e[f.SELECTED_THEME];t(w(o)?o.toLowerCase():A)})})},async setTheme(t){const a=w(t)?t.toLowerCase():A;return new Promise((e,o)=>{var n;if(typeof chrome>"u"||!((n=chrome.storage)!=null&&n.local)){e(a);return}chrome.storage.local.set({[f.SELECTED_THEME]:a},()=>{var r;(r=chrome.runtime)!=null&&r.lastError?o(chrome.runtime.lastError):e(a)})})}},W="nao-theme-styles",U="nao-theme-backdrop",$="nao_cached_theme";function Q(t){const a=w(t)?t.toLowerCase():A;if(a===E.NORMAL)return"";switch(a){case E.SNOWFALL:return Array.from({length:72}).map((o,n)=>{const r=((n*1.38+n%5*4.2+n%11*2.1)%99.2).toFixed(1);let d,m,h,l;n%6===0?(d=7+n%3,m=(6.5+n%4*.8).toFixed(1),h=(.75+n%3*.08).toFixed(2),l=n%2===0?"nao-snow-sway-large-r":"nao-snow-sway-large-l"):n%6===2||n%6===4?(d=4+n%3,m=(9+n%5*.9).toFixed(1),h=(.65+n%4*.06).toFixed(2),l=n%2===0?"nao-snow-sway-med-r":"nao-snow-sway-med-l"):(d=2+n%3*.7,m=(12+n%6*1.1).toFixed(1),h=(.45+n%4*.08).toFixed(2),l=n%2===0?"nao-snow-sway-sm-r":"nao-snow-sway-sm-l");const y=-(n*.28%15).toFixed(1);return`<div class="nao-snow-particle ${l}" style="left:${r}%;width:${Number(d).toFixed(1)}px;height:${Number(d).toFixed(1)}px;animation-duration:${m}s;animation-delay:${y}s;opacity:${h};"></div>`}).join("");case E.COMIC:return'<div class="nao-comic-halftone"></div>';default:return""}}function Y(){if(typeof document>"u")return;let t=document.getElementById(W);if(t)t.textContent!==H&&(t.textContent=H),document.head&&t.parentNode!==document.head&&document.head.appendChild(t);else{t=document.createElement("style"),t.id=W,t.textContent=H;const a=document.head||document.documentElement;a&&a.appendChild(t)}}function K(t){if(typeof document>"u")return null;const a=w(t)?t.toLowerCase():A;let e=document.getElementById(U);if(a===E.NORMAL)return e&&(e.innerHTML="",e.removeAttribute("data-nao-backdrop-theme")),e;if(e)document.body&&e.parentNode!==document.body&&document.body.appendChild(e);else{e=document.createElement("div"),e.id=U,e.setAttribute("aria-hidden","true");const o=document.body||document.documentElement;o&&o.appendChild(e)}return(e.getAttribute("data-nao-backdrop-theme")!==a||!e.innerHTML)&&(e.innerHTML=Q(a),e.setAttribute("data-nao-backdrop-theme",a)),e}function C(t){if(typeof document>"u")return;const a=w(t)?t.toLowerCase():A;try{sessionStorage.setItem($,a)}catch{}if(a===E.NORMAL){document.documentElement.removeAttribute("data-nao-theme");const e=document.getElementById(U);e&&(e.innerHTML="",e.setAttribute("data-nao-backdrop-theme",""));return}document.documentElement.setAttribute("data-nao-theme",a),Y(),K(a)}async function J(){var a,e;if(typeof document>"u")return;try{const o=sessionStorage.getItem($);o&&w(o)&&o!==E.NORMAL&&C(o)}catch{}try{const o=await k.getTheme();C(o)}catch{}const t=async()=>{try{const o=await k.getTheme();o!==E.NORMAL&&C(o)}catch{}};document.readyState==="loading"&&document.addEventListener("DOMContentLoaded",t),typeof MutationObserver<"u"&&document.documentElement&&new MutationObserver(()=>{const n=document.documentElement.getAttribute("data-nao-theme");n&&w(n)&&n!==E.NORMAL&&(Y(),K(n))}).observe(document.documentElement,{childList:!0,subtree:!1}),typeof chrome<"u"&&((a=chrome.storage)!=null&&a.onChanged)&&chrome.storage.onChanged.addListener((o,n)=>{if(n==="local"&&o[f.SELECTED_THEME]){const r=o[f.SELECTED_THEME].newValue;w(r)&&C(r)}}),typeof chrome<"u"&&((e=chrome.runtime)!=null&&e.onMessage)&&chrome.runtime.onMessage.addListener(o=>{(o==null?void 0:o.type)==="THEME_CHANGED"&&w(o.theme)&&C(o.theme)}),window.addEventListener("message",o=>{var n;o.origin===window.location.origin&&((n=o.data)==null?void 0:n.type)==="THEME_CHANGED"&&w(o.data.theme)&&C(o.data.theme)}),window.addEventListener("popstate",async()=>{try{const o=await k.getTheme();C(o)}catch{}})}console.log("[Newton ContentScript] Content script loaded in isolated world."),J();let z=null,O=window.location.href;function S(){const t=window.location.href;if(!R(t))return;const a=G(t);!a||a===z||chrome.runtime.sendMessage({type:"COURSE_HASH_DETECTED",payload:{courseHash:a,url:t,timestamp:new Date().toISOString()}},e=>{!chrome.runtime.lastError&&(e==null?void 0:e.status)==="success"&&(z=a)})}S(),window.addEventListener("popstate",S),window.addEventListener("hashchange",S);const Z=new MutationObserver(()=>{window.location.href!==O&&(O=window.location.href,S())});function tt(){document.body?Z.observe(document.body,{childList:!0,subtree:!0}):document.addEventListener("DOMContentLoaded",()=>{document.body&&Z.observe(document.body,{childList:!0,subtree:!0})})}tt(),setInterval(()=>{window.location.href!==O&&(O=window.location.href,S())},2e3);const et=new Set(Object.values(g));window.addEventListener("message",t=>{if(t.origin!==window.location.origin)return;const a=t.data;if(!a||a.source!=="NEWTON_OBSERVER_V1")return;const{endpointType:e,courseHash:o,data:n,url:r,timestamp:d}=a;et.has(e)&&M(o)&&(!n||typeof n!="object"||(console.log(`[Newton ContentScript] Received ${e} for course ${o}. Forwarding to service worker.`),chrome.runtime.sendMessage({type:"CAPTURED_API_RESPONSE",payload:{endpointType:e,courseHash:o,data:n,url:r,timestamp:d||new Date().toISOString()}},m=>{chrome.runtime.lastError?console.warn("[Newton ContentScript] Error relaying captured data to background:",chrome.runtime.lastError.message):(m==null?void 0:m.status)==="success"&&console.log(`[Newton ContentScript] Service worker confirmed storage of ${e}.`)})))});try{window.postMessage({source:"NEWTON_CONTENT_SCRIPT_READY"},window.location.origin)}catch{}if(window.location.search.includes("autoSync=true")||window.location.hash.includes("auto-sync")){let v=function(){y&&(clearTimeout(y),y=null),j&&clearInterval(j)},c=function(){if(y&&(clearTimeout(y),y=null),!a)return;const p=Date.now()-d,u=Math.max(0,r-p),s=Math.min(n,u);y=setTimeout(()=>{if(a){console.warn("[Newton ContentScript] In-tab watchdog reached inactivity limit. Signaling timeout."),v();const i=G(window.location.href);chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_TIMEOUT",payload:{courseHash:i,url:window.location.href}})}},s)},N=function(){const p=[],u=document.querySelectorAll('div[class*="sc-3fcd8b21-0"], div[class*="past-lectures"], div[class*="scroll"], div[class*="Lectures"]');for(const i of u)i.scrollHeight>i.clientHeight&&i.clientHeight>0&&p.push(i);const s=document.querySelectorAll("div, main, section");for(const i of s)if(i.scrollHeight>i.clientHeight&&i.clientHeight>0)try{const b=window.getComputedStyle(i),T=b.overflowY,L=b.overflow;(T==="auto"||T==="scroll"||L==="auto"||L==="scroll")&&(p.includes(i)||p.push(i))}catch{}return p},F=function(p,u){const s=I(u,window.location.origin);!s||s.endpointType!==g.LECTURE_ALL||chrome.runtime.sendMessage({type:"CAPTURED_API_RESPONSE",payload:{endpointType:s.endpointType,courseHash:s.courseHash,data:p,url:u,timestamp:new Date().toISOString()}},()=>{var i;(i=chrome.runtime)!=null&&i.lastError})},_=function(){if(!a||e>=o)return;const p=N();let u=!1;for(const s of p)try{s.scrollTop+s.clientHeight>=s.scrollHeight-4&&s.scrollHeight>s.clientHeight+50&&(s.scrollTop=Math.max(0,s.scrollHeight-s.clientHeight-120)),s.scrollTop=s.scrollHeight,s.dispatchEvent(new Event("scroll",{bubbles:!0,cancelable:!1})),u=!0}catch{}try{const s=document.documentElement.scrollHeight||document.body.scrollHeight;s>window.innerHeight&&(window.scrollTo(0,s),window.dispatchEvent(new Event("scroll",{bubbles:!0,cancelable:!1})),u=!0)}catch{}try{const i=Array.from(document.querySelectorAll("button")).find(b=>{const T=(b.className||"").toLowerCase(),L=(b.textContent||"").trim().toLowerCase();return T.includes("load-more")||T.includes("loadmore")||L.includes("load more")||L.includes("load-more")});i&&!i.disabled&&(i.click(),u=!0)}catch{}u&&e++,h&&Date.now()-m>=3500&&B()};console.log("[Newton ContentScript] Running in autoSync mode for background collection.");const t=window.location.pathname.toLowerCase();(t.includes("/login")||t.includes("/signin"))&&chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_LOGIN_REQUIRED",payload:{url:window.location.href}});let a=!0,e=0;const o=150,n=25e3,r=12e4,d=Date.now();let m=Date.now(),h=null,l=!1,y=null;async function B(){if(!a||l||!h||Date.now()-m<3500)return;const p=I(h,window.location.origin);if(!(!p||p.endpointType!==g.LECTURE_ALL)){l=!0;try{for(;a&&h;){const u=h,s=I(u,window.location.origin);if(!s||s.endpointType!==g.LECTURE_ALL)break;const i=await fetch(u,{method:"GET",credentials:"include",headers:{Accept:"application/json"}});if(i.status===401||i.status===403){chrome.runtime.sendMessage({type:"BACKGROUND_COLLECTION_LOGIN_REQUIRED",payload:{url:window.location.href}}),a=!1,v();break}if(!i.ok)break;const b=await i.json();if(m=Date.now(),h=(b==null?void 0:b.next)||null,c(),F(b,u),!(b!=null&&b.next)){a=!1,v();break}await new Promise(T=>setTimeout(T,200))}}catch{}finally{l=!1}}}window.addEventListener("message",p=>{if(p.origin!==window.location.origin)return;const u=p.data;if((u==null?void 0:u.source)==="NEWTON_OBSERVER_V1"&&(u==null?void 0:u.endpointType)===g.LECTURE_ALL){const s=u.data;m=Date.now(),s&&s.next!==null&&s.next!==void 0?(a=!0,h=s.next,c(),setTimeout(()=>{_()},400)):s&&s.next===null&&(a=!1,h=null,v())}}),window.addEventListener("DOMContentLoaded",()=>{setTimeout(_,1e3)}),setTimeout(_,2e3);const j=setInterval(()=>{if(!a||e>=o){clearInterval(j);return}_()},1500);c()}})();
