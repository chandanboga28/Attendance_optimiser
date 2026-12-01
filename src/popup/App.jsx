import React, { useState, useEffect, useCallback } from 'react';
import { storageService } from '../services/storageService';
import {
  attendanceCalculator,
  COMPLETENESS_STATUS,
  SUBJECT_ATTENDANCE_STATUS,
  formatLectureDate
} from '../utils/attendanceCalculator';
import {
  THEMES,
  DEFAULT_THEME,
  THEME_CONFIGS,
  isValidTheme,
  getThemeConfig
} from '../styles/themeManager';
import { NEWTON_THEME_CSS } from '../styles/themeStyles';
import { generateBackdropContent, THEME_STYLE_ID, THEME_BACKDROP_ID } from '../content/themeInjector';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'settings' | 'subject_details'
  const [selectedSubjectHash, setSelectedSubjectHash] = useState(null);
  const [courseContext, setCourseContext] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [targetPercentage, setTargetPercentage] = useState(75);
  const [loading, setLoading] = useState(true);
  const [subjectPreferences, setSubjectPreferences] = useState({});
  const [draftPreferences, setDraftPreferences] = useState({});
  const [saveFeedback, setSaveFeedback] = useState(null);
  const [currentTheme, setCurrentTheme] = useState(DEFAULT_THEME);
  const [themeFeedback, setThemeFeedback] = useState(null);
  const [syncTriggering, setSyncTriggering] = useState(false);

  const loadCourseState = useCallback(async ({ showSpinner = false } = {}) => {
    if (showSpinner) setLoading(true);
    try {
      const theme = await storageService.getTheme();
      setCurrentTheme(theme);
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-nao-theme', theme);
      }

      const ctx = await storageService.getCourseContext();
      setCourseContext(ctx);
      if (ctx?.courseHash) {
        const data = await storageService.getCourseAttendanceData(ctx.courseHash);
        setCourseData(data);

        const discovered = attendanceCalculator.getDiscoveredSubjects(
          data?.lectures,
          data?.learningCourse
        );
        const hashes = discovered.map((s) => s.subjectHash);
        const resolved = await storageService.resolveSubjectPreferences(ctx.courseHash, hashes);
        setSubjectPreferences(resolved);
        setDraftPreferences(resolved);
        return { ctx, data };
      }
      return { ctx, data: null };
    } catch (err) {
      console.error('[Newton Popup] Error loading course data:', err);
      return null;
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  const triggerManualSync = useCallback((courseHash) => {
    if (!courseHash || typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) return;
    setSyncTriggering(true);
    chrome.runtime.sendMessage(
      { type: 'TRIGGER_BACKGROUND_COLLECTION', payload: { courseHash } },
      () => {
        if (chrome.runtime?.lastError) {
          /* ignore */
        }
        setTimeout(() => {
          setSyncTriggering(false);
          loadCourseState({ showSpinner: false });
        }, 800);
      }
    );
  }, [loadCourseState]);

  const refreshData = useCallback(async () => {
    const result = await loadCourseState({ showSpinner: true });
    const hash = result?.ctx?.courseHash;
    const lecturesData = result?.data?.lectures;
    const status = result?.data?.collectionMetadata?.status;
    if (hash && lecturesData && !lecturesData.isComplete && status !== 'running') {
      triggerManualSync(hash);
    }
  }, [loadCourseState, triggerManualSync]);

  useEffect(() => {
    let isMounted = true;
    loadCourseState({ showSpinner: true }).then((result) => {
      if (!isMounted) return;
      const hash = result?.ctx?.courseHash;
      const data = result?.data;
      // Nudge background collection automatically if popup opens onto incomplete data
      if (
        hash &&
        data?.lectures &&
        !data.lectures.isComplete &&
        data.collectionMetadata?.status !== 'running' &&
        data.collectionMetadata?.status !== 'login_required' &&
        typeof chrome !== 'undefined' &&
        chrome.runtime?.sendMessage
      ) {
        chrome.runtime.sendMessage(
          { type: 'ENSURE_BACKGROUND_COLLECTION', payload: { courseHash: hash } },
          () => {
            if (chrome.runtime?.lastError) {
              /* ignore */
            }
          }
        );
      }
    });

    // Live-update popup whenever background collection stores new batches or finishes
    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      const onStorageChanged = (changes, areaName) => {
        if (areaName !== 'local') return;
        const hasRelevantChange = Object.keys(changes).some(
          (k) => k === 'courseHash' || k.startsWith('course_data_')
        );
        if (hasRelevantChange && isMounted) {
          loadCourseState({ showSpinner: false });
        }
      };
      chrome.storage.onChanged.addListener(onStorageChanged);
      return () => {
        isMounted = false;
        chrome.storage.onChanged.removeListener(onStorageChanged);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [loadCourseState]);

  const d = courseData?.diagnostics;
  const lectures = courseData?.lectures;
  const perf = courseData?.selfPerformance;
  const calendar = courseData?.calendar;
  const learningCourse = courseData?.learningCourse;

  // Discovered subjects
  const discoveredSubjects = attendanceCalculator.getDiscoveredSubjects(lectures, learningCourse);
  const discoveredHashes = discoveredSubjects.map((s) => s.subjectHash);

  // Selected hashes according to active preferences
  const selectedSubjectHashes = discoveredHashes.filter((h) => subjectPreferences[h] !== false);
  const allSubjectsSelected =
    discoveredHashes.length > 0 && selectedSubjectHashes.length === discoveredHashes.length;
  const noSubjectsSelected =
    discoveredHashes.length > 0 && selectedSubjectHashes.length === 0;
  const isFiltered =
    discoveredHashes.length > 0 && !allSubjectsSelected && !noSubjectsSelected;

  // Run Calculations
  const overallMetrics = attendanceCalculator.calculateOverallAttendance(
    perf,
    targetPercentage
  );

  const filteredMetrics = attendanceCalculator.calculateFilteredOverallAttendance(
    lectures,
    selectedSubjectHashes,
    targetPercentage
  );

  const subjectMetrics = attendanceCalculator.calculateSubjectWiseAttendance(
    lectures,
    learningCourse,
    targetPercentage,
    selectedSubjectHashes
  );

  const singleSubjectDetails = selectedSubjectHash
    ? attendanceCalculator.calculateSingleSubjectAttendance(
        lectures,
        learningCourse,
        selectedSubjectHash,
        targetPercentage
      )
    : null;

  const handleOpenSubjectDetails = (hash) => {
    setSelectedSubjectHash(hash);
    setCurrentView('subject_details');
  };

  const handleBackFromSubjectDetails = () => {
    setCurrentView('dashboard');
  };

  // Settings handlers
  const handleOpenSettings = () => {
    setDraftPreferences({ ...subjectPreferences });
    setSaveFeedback(null);
    setCurrentView('settings');
  };

  const handleToggleSubject = async (hash) => {
    const currentVal = draftPreferences[hash] !== false;
    const nextVal = !currentVal;
    const updated = {
      ...draftPreferences,
      [hash]: nextVal
    };
    setDraftPreferences(updated);
    setSubjectPreferences(updated);
    if (courseContext?.courseHash) {
      await storageService.saveSubjectPreferences(courseContext.courseHash, updated);
    }
  };

  const handleSelectAll = async () => {
    const next = {};
    for (const s of discoveredSubjects) {
      next[s.subjectHash] = true;
    }
    setDraftPreferences(next);
    setSubjectPreferences(next);
    if (courseContext?.courseHash) {
      await storageService.saveSubjectPreferences(courseContext.courseHash, next);
    }
  };

  const handleDeselectAll = async () => {
    const next = {};
    for (const s of discoveredSubjects) {
      next[s.subjectHash] = false;
    }
    setDraftPreferences(next);
    setSubjectPreferences(next);
    if (courseContext?.courseHash) {
      await storageService.saveSubjectPreferences(courseContext.courseHash, next);
    }
  };

  const handleResetToDefault = async () => {
    const next = {};
    for (const s of discoveredSubjects) {
      next[s.subjectHash] = true;
    }
    setDraftPreferences(next);
    setSubjectPreferences(next);
    if (courseContext?.courseHash) {
      await storageService.resetSubjectPreferences(courseContext.courseHash);
      setSaveFeedback('Reset to default (all subjects selected).');
    }
  };

  const handleSavePreferences = async () => {
    setSubjectPreferences({ ...draftPreferences });
    if (courseContext?.courseHash) {
      await storageService.saveSubjectPreferences(courseContext.courseHash, draftPreferences);
    }
    setSaveFeedback('✓ Preferences saved successfully!');
    setTimeout(() => {
      setCurrentView('dashboard');
      setSaveFeedback(null);
    }, 400);
  };

  const handleBackToDashboard = async () => {
    setSubjectPreferences({ ...draftPreferences });
    if (courseContext?.courseHash) {
      await storageService.saveSubjectPreferences(courseContext.courseHash, draftPreferences);
    }
    setCurrentView('dashboard');
  };

  const broadcastThemeChange = (newTheme) => {
    if (typeof chrome === 'undefined') return;

    const backdropHtml = generateBackdropContent(newTheme);

    // 1. Notify background service worker to relay
    if (chrome.runtime?.sendMessage) {
      try {
        chrome.runtime.sendMessage({ type: 'THEME_CHANGED', theme: newTheme }, () => {
          if (chrome.runtime?.lastError) { /* ignore */ }
        });
      } catch {}
    }

    // 2. Query ALL Newton tabs and push theme directly (message + full scripting injection)
    if (chrome.tabs?.query) {
      const applyToTabs = (tabs) => {
        const seenIds = new Set();
        for (const tab of tabs || []) {
          if (!tab?.id || seenIds.has(tab.id)) continue;
          seenIds.add(tab.id);

          const isNewton = tab.url ? tab.url.includes('newtonschool.co') : false;

          // A. Send runtime message to active content script
          try {
            chrome.tabs.sendMessage(tab.id, { type: 'THEME_CHANGED', theme: newTheme }, () => {
              if (chrome.runtime?.lastError) { /* ignore non-Newton or invalidated tab */ }
            });
          } catch {}

          // B. Direct full CSS + backdrop + attribute injection via chrome.scripting.
          // Ensures instant theme application even on tabs open before extension reload.
          if (chrome.scripting?.executeScript && isNewton) {
            try {
              chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: (themeName, cssText, backdropMarkup, styleId, backdropId) => {
                  if (typeof document === 'undefined') return;

                  try {
                    sessionStorage.setItem('nao_cached_theme', themeName);
                  } catch {}

                  if (themeName === 'normal') {
                    document.documentElement.removeAttribute('data-nao-theme');
                    const b = document.getElementById(backdropId);
                    if (b) {
                      b.innerHTML = '';
                      b.removeAttribute('data-nao-backdrop-theme');
                    }
                    return;
                  }

                  let styleEl = document.getElementById(styleId);
                  if (!styleEl) {
                    styleEl = document.createElement('style');
                    styleEl.id = styleId;
                    (document.head || document.documentElement).appendChild(styleEl);
                  }
                  if (styleEl.textContent !== cssText) {
                    styleEl.textContent = cssText;
                  }

                  let backdropEl = document.getElementById(backdropId);
                  if (!backdropEl) {
                    backdropEl = document.createElement('div');
                    backdropEl.id = backdropId;
                    backdropEl.setAttribute('aria-hidden', 'true');
                    (document.body || document.documentElement).appendChild(backdropEl);
                  } else if (document.body && backdropEl.parentNode !== document.body) {
                    document.body.appendChild(backdropEl);
                  }

                  if (backdropEl.getAttribute('data-nao-backdrop-theme') !== themeName || backdropEl.innerHTML !== backdropMarkup) {
                    backdropEl.innerHTML = backdropMarkup;
                    backdropEl.setAttribute('data-nao-backdrop-theme', themeName);
                  }

                  document.documentElement.setAttribute('data-nao-theme', themeName);
                },
                args: [newTheme, NEWTON_THEME_CSS, backdropHtml, THEME_STYLE_ID, THEME_BACKDROP_ID]
              }).catch(() => {});
            } catch {}
          }
        }
      };

      chrome.tabs.query({ url: ['https://*.newtonschool.co/*', 'https://newtonschool.co/*', 'http://*.newtonschool.co/*'] }, (newtonTabs) => {
        if (chrome.runtime?.lastError || !newtonTabs?.length) {
          chrome.tabs.query({}, applyToTabs);
        } else {
          applyToTabs(newtonTabs);
        }
      });
    }
  };

  const handleSwitchTheme = async (themeId) => {
    if (!isValidTheme(themeId)) return;
    const newTheme = await storageService.setTheme(themeId);
    setCurrentTheme(newTheme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-nao-theme', newTheme);
    }
    broadcastThemeChange(newTheme);
    const config = getThemeConfig(newTheme);
    setThemeFeedback(`Applied ${config.name} theme!`);
    setTimeout(() => setThemeFeedback(null), 2200);
  };

  const handleResetTheme = async () => {
    const newTheme = await storageService.setTheme(DEFAULT_THEME);
    setCurrentTheme(newTheme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-nao-theme', newTheme);
    }
    broadcastThemeChange(newTheme);
    setThemeFeedback('Reset to default Normal theme.');
    setTimeout(() => setThemeFeedback(null), 2200);
  };

  return (
    <div className="popup-container">
      {/* Top Header */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '8px'
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 2px 0', fontSize: '15px', color: '#0f172a' }}>
            Newton Attendance Optimiser
          </h2>
          <span style={{ fontSize: '11px', color: '#64748b' }}>
            Active Course: <strong style={{ color: '#0f172a' }}>{courseContext?.courseHash || 'None'}</strong>
          </span>
        </div>
        <button
          onClick={
            currentView === 'settings'
              ? handleBackToDashboard
              : currentView === 'subject_details'
              ? handleBackFromSubjectDetails
              : handleOpenSettings
          }
          title={
            currentView === 'settings' || currentView === 'subject_details'
              ? 'Back to Dashboard'
              : 'Settings'
          }
          style={{
            background:
              currentView === 'settings' || currentView === 'subject_details' ? '#eff6ff' : '#ffffff',
            border: '1px solid',
            borderColor:
              currentView === 'settings' || currentView === 'subject_details' ? '#2563eb' : '#cbd5e1',
            borderRadius: '6px',
            padding: '5px 8px',
            cursor: 'pointer',
            color:
              currentView === 'settings' || currentView === 'subject_details' ? '#1d4ed8' : '#475569',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontWeight: '500'
          }}
        >
          {currentView === 'settings'
            ? '← Dashboard'
            : currentView === 'subject_details'
            ? '← Dashboard'
            : '⚙️ Settings'}
        </button>
      </header>

      {/* Settings View */}
      {currentView === 'settings' ? (
        <section
          style={{
            background: '#ffffff',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            padding: '12px',
            marginTop: '8px'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px'
            }}
          >
            <h3 style={{ margin: 0, fontSize: '14px', color: '#0f172a', fontWeight: '600' }}>
              Settings
            </h3>
            <button
              onClick={handleBackToDashboard}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: '500',
                padding: '2px 4px'
              }}
            >
              ← Back to Dashboard
            </button>
          </div>

          {/* Dedicated Appearance Section */}
          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <h4 style={{ margin: 0, fontSize: '12px', color: '#334155', fontWeight: '600' }}>
                Appearance & Portal Themes
              </h4>
              <button
                onClick={handleResetTheme}
                title="Reset to default Normal theme"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '10px',
                  padding: '2px 4px',
                  textDecoration: 'underline'
                }}
              >
                Reset Theme
              </button>
            </div>
            <p style={{ margin: '0 0 10px 0', fontSize: '11px', color: '#64748b', lineHeight: '1.4' }}>
              Choose a visual theme for the Newton student portal and extension. Normal preserves Newton's original unstyled appearance.
            </p>

            {/* Visual Preview Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '8px',
                marginBottom: '6px'
              }}
            >
              {THEME_CONFIGS.map((t) => {
                const isSelected = currentTheme === t.id;
                const isNormal = t.id === 'normal';
                return (
                  <div
                    key={t.id}
                    onClick={() => handleSwitchTheme(t.id)}
                    style={{
                      gridColumn: isNormal ? '1 / -1' : 'auto',
                      border: isSelected ? `2px solid ${t.palette.accent}` : '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '8px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#f8fafc' : '#ffffff',
                      boxShadow: isSelected ? '0 2px 8px rgba(0, 0, 0, 0.08)' : 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {/* Theme Header with Icon & Active Badge */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{ fontSize: '14px' }}>{t.icon}</span>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#0f172a' }}>{t.name}</span>
                      </div>
                      {isSelected && (
                        <span
                          style={{
                            fontSize: '9px',
                            fontWeight: '700',
                            padding: '1px 5px',
                            borderRadius: '10px',
                            backgroundColor: t.palette.accent,
                            color: '#ffffff'
                          }}
                        >
                          ACTIVE
                        </span>
                      )}
                    </div>

                    {/* Palette Swatch Bar */}
                    <div
                      style={{
                        display: 'flex',
                        height: '14px',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        border: '1px solid #e2e8f0'
                      }}
                    >
                      <div style={{ flex: 1.5, background: t.palette.gradient }} title="Background Gradient" />
                      <div style={{ flex: 1, backgroundColor: t.palette.surface }} title="Card Surface" />
                      <div style={{ flex: 1, backgroundColor: t.palette.accent }} title="Accent Color" />
                      <div style={{ flex: 0.8, backgroundColor: t.palette.text }} title="Text Color" />
                    </div>

                    {/* Tagline */}
                    <span style={{ fontSize: '10px', color: '#64748b', lineHeight: '1.2' }}>
                      {t.tagline}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Theme Feedback Notice */}
            {themeFeedback && (
              <div
                style={{
                  marginTop: '6px',
                  padding: '5px 8px',
                  borderRadius: '4px',
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#166534',
                  fontSize: '11px',
                  fontWeight: '500'
                }}
              >
                ✓ {themeFeedback}
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '8px', marginBottom: '8px' }}>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#334155', fontWeight: '600' }}>
              Subjects to Track
            </h4>
            <p style={{ margin: '0 0 8px 0', fontSize: '11px', color: '#64748b', lineHeight: '1.4' }}>
              Choose which subjects appear in your tracker and calculations. Unselected subjects will be hidden from the dashboard.
            </p>

            {/* Quick Action Buttons */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={handleSelectAll}
                style={{
                  padding: '3px 8px',
                  fontSize: '11px',
                  borderRadius: '4px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#334155',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Select All
              </button>
              <button
                onClick={handleDeselectAll}
                style={{
                  padding: '3px 8px',
                  fontSize: '11px',
                  borderRadius: '4px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#334155',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Deselect All
              </button>
              <button
                onClick={handleResetToDefault}
                style={{
                  padding: '3px 8px',
                  fontSize: '11px',
                  borderRadius: '4px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Reset to Default
              </button>
            </div>

            {/* Subject Selection Counter */}
            <div style={{ fontSize: '11px', color: '#475569', marginBottom: '6px', fontWeight: '500' }}>
              Selected: {discoveredHashes.filter((h) => draftPreferences[h] !== false).length} of{' '}
              {discoveredSubjects.length} subjects
            </div>

            {/* Discovered Subject List */}
            {discoveredSubjects.length === 0 ? (
              <div style={{ padding: '14px', textAlign: 'center', fontSize: '11px', color: '#94a3b8' }}>
                No subjects discovered yet. Open your Newton course page to detect subjects.
              </div>
            ) : (
              <div
                style={{
                  maxHeight: '220px',
                  overflowY: 'auto',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '4px 6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
              >
                {discoveredSubjects.map((sub) => {
                  const isChecked = draftPreferences[sub.subjectHash] !== false;
                  return (
                    <label
                      key={sub.subjectHash}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 6px',
                        cursor: 'pointer',
                        borderRadius: '4px',
                        backgroundColor: isChecked ? '#f8fafc' : '#ffffff',
                        borderBottom: '1px solid #f1f5f9'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleSubject(sub.subjectHash)}
                        style={{ cursor: 'pointer' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: isChecked ? '600' : '400',
                            color: isChecked ? '#0f172a' : '#64748b',
                            display: 'block',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                          title={sub.shortDisplayName}
                        >
                          {sub.shortDisplayName}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Save Feedback Notice */}
          {saveFeedback && (
            <div
              style={{
                marginTop: '8px',
                padding: '6px 10px',
                borderRadius: '4px',
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#166534',
                fontSize: '11px',
                fontWeight: '500'
              }}
            >
              {saveFeedback}
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            <button
              onClick={handleSavePreferences}
              style={{
                flex: 1,
                padding: '7px 12px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Save Preferences
            </button>
            <button
              onClick={handleBackToDashboard}
              style={{
                padding: '7px 12px',
                backgroundColor: '#ffffff',
                color: '#475569',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Back
            </button>
          </div>
        </section>
      ) : currentView === 'subject_details' && singleSubjectDetails ? (
        /* Subject Details View */
        <section
          style={{
            background: '#ffffff',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            padding: '12px',
            marginTop: '8px'
          }}
        >
          {/* Navigation Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px'
            }}
          >
            <button
              onClick={handleBackFromSubjectDetails}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: '600',
                padding: '2px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              ← Back to Dashboard
            </button>
            <span style={{ fontSize: '11px', color: '#64748b' }}>
              Target: <strong style={{ color: '#0f172a' }}>{targetPercentage}%</strong>
            </span>
          </div>

          {/* Subject Overview Card */}
          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '8px', marginBottom: '10px' }}>
            <h3
              style={{
                margin: '0 0 4px 0',
                fontSize: '13px',
                color: '#0f172a',
                fontWeight: '700',
                lineHeight: '1.3'
              }}
            >
              {singleSubjectDetails.subjectTitle}
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>
                {singleSubjectDetails.shortDisplayName}
                {singleSubjectDetails.isProvisional && (
                  <span
                    style={{
                      fontSize: '9px',
                      color: '#d97706',
                      marginLeft: '6px',
                      fontWeight: '700',
                      backgroundColor: '#fef3c7',
                      padding: '1px 5px',
                      borderRadius: '4px'
                    }}
                  >
                    PROVISIONAL
                  </span>
                )}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: '700',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  backgroundColor:
                    singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.ON_TRACK
                      ? '#dcfce7'
                      : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.AT_RISK
                      ? '#fef3c7'
                      : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.BELOW_TARGET
                      ? '#fee2e2'
                      : '#f1f5f9',
                  color:
                    singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.ON_TRACK
                      ? '#15803d'
                      : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.AT_RISK
                      ? '#b45309'
                      : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.BELOW_TARGET
                      ? '#b91c1c'
                      : '#64748b',
                  border: '1px solid',
                  borderColor:
                    singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.ON_TRACK
                      ? '#bbf7d0'
                      : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.AT_RISK
                      ? '#fde68a'
                      : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.BELOW_TARGET
                      ? '#fecaca'
                      : '#e2e8f0'
                }}
              >
                {singleSubjectDetails.statusLabel}
              </span>
            </div>

            {/* Attendance Percentage & Progress Bar */}
            <div style={{ marginTop: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '4px'
                }}
              >
                <span
                  style={{
                    fontSize: '22px',
                    fontWeight: '800',
                    color:
                      singleSubjectDetails.attendancePercentage === null
                        ? '#64748b'
                        : singleSubjectDetails.isMeetingTarget
                        ? '#16a34a'
                        : '#dc2626'
                  }}
                >
                  {singleSubjectDetails.attendancePercentage !== null
                    ? `${singleSubjectDetails.attendancePercentage}%`
                    : 'N/A'}
                </span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>
                  Target: {targetPercentage}%
                </span>
              </div>

              {/* Progress Bar Container */}
              <div
                style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: '#e2e8f0',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, singleSubjectDetails.attendancePercentage || 0)
                    )}%`,
                    height: '100%',
                    backgroundColor:
                      singleSubjectDetails.attendancePercentage === null
                        ? '#94a3b8'
                        : singleSubjectDetails.isMeetingTarget
                        ? '#16a34a'
                        : '#dc2626',
                    borderRadius: '4px',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>
            </div>

            {/* Attendance Breakdown Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '6px',
                marginTop: '10px'
              }}
            >
              <div
                style={{
                  background: '#f8fafc',
                  padding: '6px',
                  borderRadius: '6px',
                  textAlign: 'center',
                  border: '1px solid #f1f5f9'
                }}
              >
                <div style={{ fontSize: '9px', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}>
                  Eligible
                </div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>
                  {singleSubjectDetails.eligibleLectures}
                </div>
              </div>
              <div
                style={{
                  background: '#f0fdf4',
                  padding: '6px',
                  borderRadius: '6px',
                  textAlign: 'center',
                  border: '1px solid #dcfce7'
                }}
              >
                <div style={{ fontSize: '9px', color: '#166534', textTransform: 'uppercase', fontWeight: '600' }}>
                  Attended
                </div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#16a34a' }}>
                  {singleSubjectDetails.attendedLectures}
                </div>
              </div>
              <div
                style={{
                  background: '#fef2f2',
                  padding: '6px',
                  borderRadius: '6px',
                  textAlign: 'center',
                  border: '1px solid #fee2e2'
                }}
              >
                <div style={{ fontSize: '9px', color: '#991b1b', textTransform: 'uppercase', fontWeight: '600' }}>
                  Missed
                </div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#dc2626' }}>
                  {singleSubjectDetails.missedLectures}
                </div>
              </div>
            </div>

            {/* Waived & Unknown details */}
            {(singleSubjectDetails.exemptedLectures > 0 || singleSubjectDetails.unknownLectures > 0) && (
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '6px',
                  fontSize: '10px',
                  color: '#64748b'
                }}
              >
                {singleSubjectDetails.exemptedLectures > 0 && (
                  <span>• <strong>{singleSubjectDetails.exemptedLectures}</strong> waived</span>
                )}
                {singleSubjectDetails.unknownLectures > 0 && (
                  <span>• <strong>{singleSubjectDetails.unknownLectures}</strong> unknown</span>
                )}
              </div>
            )}
          </div>

          {/* Attendance Insights Banner */}
          <div
            style={{
              padding: '8px 10px',
              borderRadius: '6px',
              backgroundColor:
                singleSubjectDetails.eligibleLectures === 0
                  ? '#f8fafc'
                  : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.ON_TRACK
                  ? '#f0fdf4'
                  : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.AT_RISK
                  ? '#fffbeb'
                  : '#fef2f2',
              border: '1px solid',
              borderColor:
                singleSubjectDetails.eligibleLectures === 0
                  ? '#e2e8f0'
                  : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.ON_TRACK
                  ? '#bbf7d0'
                  : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.AT_RISK
                  ? '#fde68a'
                  : '#fecaca',
              marginBottom: '10px'
            }}
          >
            {singleSubjectDetails.eligibleLectures === 0 ? (
              <span style={{ fontSize: '11px', color: '#475569', fontWeight: '500' }}>
                ℹ No conducted classes eligible for attendance calculation yet.
              </span>
            ) : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.ON_TRACK ? (
              <span style={{ fontSize: '11px', color: '#166534', fontWeight: '600' }}>
                🎉 Safe to miss next <strong>{singleSubjectDetails.safeBunkMargin}</strong> {singleSubjectDetails.safeBunkMargin === 1 ? 'class' : 'classes'} in this subject while staying ≥ {targetPercentage}%
              </span>
            ) : singleSubjectDetails.status === SUBJECT_ATTENDANCE_STATUS.AT_RISK ? (
              <span style={{ fontSize: '11px', color: '#92400e', fontWeight: '600' }}>
                ⚠️ At Risk: Safe to miss <strong>0</strong> classes. Missing the next class will drop attendance below {targetPercentage}%.
              </span>
            ) : singleSubjectDetails.mustAttend?.possible ? (
              <span style={{ fontSize: '11px', color: '#991b1b', fontWeight: '600' }}>
                ⚠️ Must attend next <strong>{singleSubjectDetails.mustAttend.requiredClasses}</strong> consecutive {singleSubjectDetails.mustAttend.requiredClasses === 1 ? 'class' : 'classes'} in this subject to reach {targetPercentage}%
              </span>
            ) : (
              <span style={{ fontSize: '11px', color: '#991b1b', fontWeight: '500' }}>
                ❌ {singleSubjectDetails.mustAttend?.explanation || 'Target is mathematically unreachable.'}
              </span>
            )}
          </div>

          {/* Individual Lecture History */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '6px'
              }}
            >
              <h4 style={{ margin: 0, fontSize: '12px', color: '#0f172a', fontWeight: '700' }}>
                Lecture History ({singleSubjectDetails.lectures.length})
              </h4>
              <span style={{ fontSize: '10px', color: '#64748b' }}>Newest first</span>
            </div>

            {singleSubjectDetails.lectures.length === 0 ? (
              <div
                style={{
                  padding: '16px',
                  textAlign: 'center',
                  color: '#94a3b8',
                  fontSize: '11px',
                  background: '#f8fafc',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0'
                }}
              >
                No lectures recorded for this subject yet.
              </div>
            ) : (
              <div
                style={{
                  maxHeight: '220px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  paddingRight: '2px'
                }}
              >
                {singleSubjectDetails.lectures.map((lec) => (
                  <div
                    key={lec.hash}
                    style={{
                      background: '#ffffff',
                      borderRadius: '6px',
                      padding: '7px 9px',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '11px',
                          fontWeight: '600',
                          color: '#1e293b',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                        title={lec.title || 'Untitled Lecture'}
                      >
                        {lec.title || 'Untitled Lecture'}
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                        {formatLectureDate(lec.date)}
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: '600',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        flexShrink: 0,
                        backgroundColor:
                          lec.status === 'attended'
                            ? '#dcfce7'
                            : lec.status === 'missed'
                            ? '#fee2e2'
                            : lec.status === 'waived'
                            ? '#f1f5f9'
                            : '#fef3c7',
                        color:
                          lec.status === 'attended'
                            ? '#15803d'
                            : lec.status === 'missed'
                            ? '#b91c1c'
                            : lec.status === 'waived'
                            ? '#475569'
                            : '#b45309',
                        border: '1px solid',
                        borderColor:
                          lec.status === 'attended'
                            ? '#bbf7d0'
                            : lec.status === 'missed'
                            ? '#fecaca'
                            : lec.status === 'waived'
                            ? '#cbd5e1'
                            : '#fde68a'
                      }}
                    >
                      {lec.status === 'attended'
                        ? 'Attended'
                        : lec.status === 'missed'
                        ? 'Missed'
                        : lec.status === 'waived'
                        ? 'Waived'
                        : 'Unknown'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : (
        /* Dashboard View */
        <>
          {/* Target Setting Bar */}
          <section
            style={{
              background: '#ffffff',
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              marginTop: '8px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: '#334155', fontWeight: '500' }}>
                Target: <strong>{targetPercentage}%</strong>
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {[75, 80, 85, 90].map((val) => (
                  <button
                    key={val}
                    onClick={() => setTargetPercentage(val)}
                    style={{
                      padding: '2px 6px',
                      fontSize: '11px',
                      borderRadius: '4px',
                      border: '1px solid',
                      borderColor: targetPercentage === val ? '#2563eb' : '#cbd5e1',
                      backgroundColor: targetPercentage === val ? '#eff6ff' : '#ffffff',
                      color: targetPercentage === val ? '#1d4ed8' : '#64748b',
                      fontWeight: targetPercentage === val ? '600' : '400',
                      cursor: 'pointer'
                    }}
                  >
                    {val}%
                  </button>
                ))}
                <button
                  onClick={refreshData}
                  title="Refresh attendance data"
                  style={{
                    marginLeft: '4px',
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  ↻
                </button>
              </div>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              value={targetPercentage}
              onChange={(e) => setTargetPercentage(Number(e.target.value))}
              style={{ width: '100%', marginTop: '6px' }}
            />
          </section>

          {/* Overall Attendance Card: Authoritative OR Filtered OR Empty State */}
          {noSubjectsSelected ? (
            /* Empty State: No subjects selected */
            <section
              style={{
                background: '#ffffff',
                padding: '14px 12px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                marginTop: '8px',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                Selected Subjects Attendance
              </div>
              <p style={{ margin: '6px 0 10px 0', fontSize: '11px', color: '#64748b', lineHeight: '1.4' }}>
                No subjects are selected for tracking. Select subjects in Settings to calculate your attendance.
              </p>
              <button
                onClick={handleOpenSettings}
                style={{
                  padding: '5px 12px',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ⚙️ Choose Subjects
              </button>
            </section>
          ) : isFiltered ? (
            /* Filtered Overall Attendance: Some subjects selected */
            <section
              style={{
                background: '#ffffff',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                marginTop: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: '#1e293b' }}>
                    Selected Subjects Attendance
                  </span>
                  <span
                    style={{
                      marginLeft: '6px',
                      fontSize: '9px',
                      fontWeight: '600',
                      padding: '2px 5px',
                      borderRadius: '4px',
                      backgroundColor: '#eff6ff',
                      color: '#1d4ed8'
                    }}
                  >
                    FILTERED ({selectedSubjectHashes.length}/{discoveredHashes.length})
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '18px',
                    fontWeight: '700',
                    color:
                      filteredMetrics.attendancePercentage === null
                        ? '#64748b'
                        : filteredMetrics.isMeetingTarget
                        ? '#16a34a'
                        : '#dc2626'
                  }}
                >
                  {filteredMetrics.attendancePercentage !== null
                    ? `${filteredMetrics.attendancePercentage}%`
                    : 'N/A'}
                </span>
              </div>

              <p style={{ margin: '4px 0 8px 0', fontSize: '11px', color: '#64748b' }}>
                Attended <strong>{filteredMetrics.attendedLectures}</strong> of{' '}
                <strong>{filteredMetrics.totalLectures}</strong> conducted lectures ({filteredMetrics.missedLectures} missed)
                {filteredMetrics.exemptedLectures > 0
                  ? ` • ${filteredMetrics.exemptedLectures} waived`
                  : ''}
                {filteredMetrics.unknownLectures > 0
                  ? ` • ${filteredMetrics.unknownLectures} unknown`
                  : ''}
              </p>

              {/* Optimization / Recommendation for Selected Subjects */}
              {filteredMetrics.totalLectures > 0 && (
                <div
                  style={{
                    padding: '8px 10px',
                    borderRadius: '6px',
                    backgroundColor: filteredMetrics.isMeetingTarget ? '#f0fdf4' : '#fef2f2',
                    border: '1px solid',
                    borderColor: filteredMetrics.isMeetingTarget ? '#bbf7d0' : '#fecaca'
                  }}
                >
                  {filteredMetrics.isMeetingTarget ? (
                    <span style={{ fontSize: '12px', color: '#166534', fontWeight: '500' }}>
                      🎉 Safe to miss next <strong>{filteredMetrics.safeBunkMargin}</strong> classes in selected subjects while staying ≥ {targetPercentage}%
                    </span>
                  ) : filteredMetrics.mustAttend.possible ? (
                    <span style={{ fontSize: '12px', color: '#991b1b', fontWeight: '500' }}>
                      ⚠️ Must attend next <strong>{filteredMetrics.mustAttend.requiredClasses}</strong> consecutive classes in selected subjects to reach {targetPercentage}%
                    </span>
                  ) : (
                    <span style={{ fontSize: '11px', color: '#991b1b', fontWeight: '500' }}>
                      ❌ {filteredMetrics.mustAttend.explanation}
                    </span>
                  )}
                </div>
              )}

              <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8', marginTop: '6px' }}>
                Calculated from {filteredMetrics.selectedSubjectCount} selected subjects ({filteredMetrics.totalLectures} conducted lectures{filteredMetrics.totalRecords ? `, ${filteredMetrics.totalRecords} total records` : ''}). Not authoritative overall.
              </span>
            </section>
          ) : overallMetrics.completenessStatus === COMPLETENESS_STATUS.INVALID_DATA ? (
            /* Authoritative Overall: Inconsistent Data */
            <section
              style={{
                background: '#fef2f2',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '1px solid #fecaca',
                marginTop: '8px',
                color: '#991b1b',
                fontSize: '11px'
              }}
            >
              <strong>Data Inconsistency Detected:</strong> {overallMetrics.message}
            </section>
          ) : overallMetrics.isAuthoritative ? (
            /* Authoritative Overall: All subjects tracked */
            <section
              style={{
                background: '#ffffff',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                marginTop: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#1e293b' }}>
                  Overall Attendance
                </span>
                <span
                  style={{
                    fontSize: '18px',
                    fontWeight: '700',
                    color: overallMetrics.isMeetingTarget ? '#16a34a' : '#dc2626'
                  }}
                >
                  {overallMetrics.attendancePercentage}%
                </span>
              </div>

              <p style={{ margin: '4px 0 8px 0', fontSize: '11px', color: '#64748b' }}>
                Attended <strong>{overallMetrics.attendedLectures}</strong> of{' '}
                <strong>{overallMetrics.totalLectures}</strong> conducted lectures ({overallMetrics.missedLectures} missed)
              </p>

              <div
                style={{
                  padding: '8px 10px',
                  borderRadius: '6px',
                  backgroundColor: overallMetrics.isMeetingTarget ? '#f0fdf4' : '#fef2f2',
                  border: '1px solid',
                  borderColor: overallMetrics.isMeetingTarget ? '#bbf7d0' : '#fecaca'
                }}
              >
                {overallMetrics.isMeetingTarget ? (
                  <span style={{ fontSize: '12px', color: '#166534', fontWeight: '500' }}>
                    🎉 Safe to miss next <strong>{overallMetrics.safeBunkMargin}</strong> classes while staying ≥ {targetPercentage}%
                  </span>
                ) : overallMetrics.mustAttend.possible ? (
                  <span style={{ fontSize: '12px', color: '#991b1b', fontWeight: '500' }}>
                    ⚠️ Must attend next <strong>{overallMetrics.mustAttend.requiredClasses}</strong> consecutive classes to reach {targetPercentage}%
                  </span>
                ) : (
                  <span style={{ fontSize: '11px', color: '#991b1b', fontWeight: '500' }}>
                    ❌ {overallMetrics.mustAttend.explanation}
                  </span>
                )}
              </div>
              <span style={{ display: 'block', fontSize: '10px', color: '#94a3b8', marginTop: '6px' }}>
                Authoritative source: self_performance
              </span>
            </section>
          ) : (
            <div style={{ padding: '8px', textAlign: 'center', fontSize: '11px', color: '#94a3b8' }}>
              Waiting for overall performance data...
            </div>
          )}

          {/* Subject-Wise Attendance Breakdown */}
          <section
            style={{
              background: '#ffffff',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              marginTop: '8px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#1e293b' }}>
                Subject-Wise Breakdown
                {isFiltered && (
                  <span style={{ fontSize: '10px', color: '#64748b', fontWeight: '400', marginLeft: '6px' }}>
                    ({subjectMetrics.subjects.length} selected)
                  </span>
                )}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: '600',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  backgroundColor:
                    subjectMetrics.completenessStatus === COMPLETENESS_STATUS.COMPLETE
                      ? '#dcfce7'
                      : subjectMetrics.subjects.length > 0
                      ? '#fef3c7'
                      : '#f1f5f9',
                  color:
                    subjectMetrics.completenessStatus === COMPLETENESS_STATUS.COMPLETE
                      ? '#15803d'
                      : subjectMetrics.subjects.length > 0
                      ? '#b45309'
                      : '#64748b'
                }}
              >
                {subjectMetrics.completenessStatus === COMPLETENESS_STATUS.COMPLETE
                  ? 'COMPLETE'
                  : subjectMetrics.subjects.length > 0
                  ? 'PROVISIONAL'
                  : 'PARTIAL DATA'}
              </span>
            </div>

            {noSubjectsSelected ? (
              <div style={{ marginTop: '8px', textAlign: 'center', padding: '10px 0' }}>
                <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>
                  No subjects selected to display.
                </p>
                <button
                  onClick={handleOpenSettings}
                  style={{
                    marginTop: '6px',
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '500'
                  }}
                >
                  Configure tracked subjects →
                </button>
              </div>
            ) : subjectMetrics.subjects.length === 0 ? (
              <div style={{ marginTop: '6px' }}>
                <p style={{ margin: 0, fontSize: '11px', color: '#d97706' }}>
                  ℹ Loaded {subjectMetrics.totalRecordsLoaded} of {subjectMetrics.totalRecordsExpected} lecture records.
                </p>
                <p style={{ margin: '4px 0 0 0', fontSize: '10px', color: '#64748b' }}>
                  Subject breakdown is strictly held until all lecture pages are loaded to avoid misleading statistics.
                </p>
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  {courseData?.collectionMetadata?.status === 'running' || syncTriggering ? (
                    <span style={{ fontSize: '10.5px', color: '#2563eb', fontWeight: '500' }}>
                      🔄 Syncing remaining lectures in background...
                    </span>
                  ) : courseData?.collectionMetadata?.status === 'login_required' ? (
                    <span style={{ fontSize: '10.5px', color: '#dc2626', fontWeight: '500' }}>
                      ⚠️ Please log in to Newton School to complete sync.
                    </span>
                  ) : (
                    <>
                      <span style={{ fontSize: '10px', color: courseData?.collectionMetadata?.status === 'failed' ? '#dc2626' : '#64748b' }}>
                        {courseData?.collectionMetadata?.status === 'failed'
                          ? `Sync interrupted (${courseData?.collectionMetadata?.lastFailureReason || 'stalled'}).`
                          : 'Waiting to load remaining pages.'}
                      </span>
                      <button
                        onClick={() => triggerManualSync(courseContext?.courseHash)}
                        style={{
                          padding: '4px 10px',
                          fontSize: '10.5px',
                          fontWeight: '600',
                          borderRadius: '5px',
                          border: '1px solid #2563eb',
                          backgroundColor: '#eff6ff',
                          color: '#1d4ed8',
                          cursor: 'pointer',
                          flexShrink: 0
                        }}
                      >
                        ↻ {courseData?.collectionMetadata?.status === 'failed' ? 'Retry Sync' : 'Sync Now'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div>
                {subjectMetrics.completenessStatus === COMPLETENESS_STATUS.PARTIAL_DATA && (
                  <div
                    style={{
                      background: '#fffbeb',
                      border: '1px solid #fef3c7',
                      borderRadius: '4px',
                      padding: '6px 8px',
                      marginTop: '6px',
                      marginBottom: '6px'
                    }}
                  >
                    <p style={{ margin: 0, fontSize: '10.5px', color: '#92400e' }}>
                      ℹ Stored records have unconfirmed attendance. Subject percentages are provisional. Revisit the Lectures page and scroll through to refresh with verified data.
                    </p>
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
                  {subjectMetrics.subjects.map((sub) => (
                    <div
                      key={sub.subjectHash}
                      onClick={() => handleOpenSubjectDetails(sub.subjectHash)}
                      role="button"
                      tabIndex={0}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        borderBottom: '1px solid #f1f5f9',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <div>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#1e293b' }}>
                          {sub.shortDisplayName}
                          {sub.isProvisional && (
                            <span style={{ fontSize: '9px', color: '#d97706', marginLeft: '4px' }}>
                              (provisional)
                            </span>
                          )}
                        </span>
                        <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block' }}>
                          {sub.eligibleLectures > 0
                            ? `${sub.attendedLectures}/${sub.eligibleLectures} attended`
                            : `${sub.totalLectures} lectures (all waived)`}
                          {sub.exemptedLectures > 0 && sub.eligibleLectures > 0
                            ? ` • ${sub.exemptedLectures} waived`
                            : ''}
                          {sub.unknownLectures > 0 ? ` • ${sub.unknownLectures} unknown` : ''}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            fontSize: '12px',
                            fontWeight: '600',
                            color:
                              sub.attendancePercentage === null
                                ? '#64748b'
                                : sub.isProvisional
                                ? '#d97706'
                                : sub.isMeetingTarget
                                ? '#16a34a'
                                : '#dc2626'
                          }}
                        >
                          {sub.attendancePercentage !== null ? `${sub.attendancePercentage}%` : 'N/A'}
                        </span>
                        <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '500' }}>›</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Raw Diagnostic Counters */}
          <footer style={{ marginTop: '8px', padding: '0 4px' }}>
            {courseData?.collectionMetadata?.status === 'running' && (
              <div style={{ fontSize: '10px', color: '#2563eb', marginBottom: '4px' }}>
                🔄 Syncing complete lecture history in background...
              </div>
            )}
            {courseData?.collectionMetadata?.status === 'login_required' && (
              <div style={{ fontSize: '10px', color: '#dc2626', marginBottom: '4px' }}>
                ⚠️ Login required on Newton portal to complete sync.
              </div>
            )}
            {courseData?.collectionMetadata?.status === 'failed' && subjectMetrics.subjects.length > 0 && (
              <div style={{ fontSize: '10px', color: '#dc2626', marginBottom: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>⚠️ Sync failed: {courseData.collectionMetadata.lastFailureReason || 'Unknown error'}</span>
                <button
                  onClick={() => triggerManualSync(courseContext?.courseHash)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    cursor: 'pointer',
                    fontSize: '10px',
                    fontWeight: '600',
                    textDecoration: 'underline',
                    padding: 0
                  }}
                >
                  Retry
                </button>
              </div>
            )}
            <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block' }}>
              Endpoints: self_performance ({d?.selfPerformanceCaptured ? '✓' : '✗'}), lectures ({d?.lectureAllCaptured ? `${lectures?.records?.length || 0}/${lectures?.count || 0}` : '✗'}), calendar ({calendar?.count || 0}), subjects ({learningCourse?.count || 0})
            </span>
          </footer>
        </>
      )}
    </div>
  );
}
