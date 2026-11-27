# Newton Attendance Optimiser

A modern, high-precision Chrome Extension designed to track, calculate, and optimise attendance on the **Newton School** student portal (`https://my.newtonschool.co/*`).

---

## Features

- **Authoritative & Filtered Attendance Tracking**:
  - Displays authoritative attendance metrics from Newton School.
  - Dynamically recalculates overall attendance percentage, attended, and eligible lecture counts when custom subject filters are applied.
  - Recalculates safe-to-miss and must-attend recovery classes according to the student's target percentage.
- **Subject-Wise Attendance Breakdown**:
  - Independent tracking for all cohorts and subjects (including strict separation of *Infinity* and *Ramanujan* tracks).
  - Detailed subject view with conducted, attended, missed, and exempted/waived lecture counts.
  - Safe bunk margin and recovery roadmap calculated per subject.
- **Buffer Slot Exclusion**:
  - Automatically filters out buffer and review slots to ensure only legitimate academic lectures impact attendance.
- **Weather-Inspired Portal Theming**:
  - Four visual themes: **Snowfall** (with 72 multi-tier animated snowflakes), **Sunrise**, **Rainfall**, and **Aurora**.
  - Default **Normal** theme preserves Newton School's original layout and appearance.
  - Real-time portal-wide styling via native design token overrides and CSS variables without breaking SPA hydration or layout.
- **Automated Background Lecture Collection**:
  - Robust background coordinator that synchronizes lecture history without interfering with active student browsing.

---

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Chrome Extension Architecture**: Manifest V3 (Service Worker, Main World In-Page Observer, Isolated World Content Script, Popup UI)
- **Styling**: Native CSS Tokens & Variables, Hardware-Accelerated Keyframe Animations

---

## Installation & Setup

### 1. Prerequisites
- Node.js (>= 18.x)
- npm

### 2. Install Dependencies
```bash
npm install
```

### 3. Build the Extension
```bash
npm run build
```
This compiles the popup, background service worker, isolated content script, and in-page observer into the `dist/` directory.

### 4. Load into Chrome
1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the `dist/` folder inside this repository.
5. Open [Newton School](https://my.newtonschool.co/dashboard) and start tracking your attendance!

---

## Testing

Run the automated test suite:
```bash
npm test
```
The project includes a comprehensive suite of 107 automated unit and integration tests covering:
- Attendance calculations, safe-to-miss formulas, and must-attend recovery.
- Subject-wise filtering, cohort isolation, and waived lecture handling.
- Background coordinator, lock acquisition, timeouts, and pagination.
- Weather theme manager, storage persistence, and CSS token overrides.

---

## License

MIT License.
