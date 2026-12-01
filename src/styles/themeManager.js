/**
 * Newton Attendance Optimiser - Themes Configuration & Manager
 */

export const THEMES = {
  NORMAL: 'normal',
  SNOWFALL: 'snowfall',
  COMIC: 'comic'
};

export const DEFAULT_THEME = THEMES.NORMAL;

export const THEME_CONFIGS = [
  {
    id: THEMES.NORMAL,
    name: 'Normal',
    icon: '🎓',
    tagline: 'Default Newton Portal',
    description: 'Original Newton School appearance with no custom styling, gradients, or animations.',
    palette: {
      bg: '#f8fafc',
      gradient: '#ffffff',
      surface: '#ffffff',
      accent: '#2563eb',
      text: '#0f172a',
      border: '#e2e8f0'
    }
  },
  {
    id: THEMES.SNOWFALL,
    name: 'Snowfall',
    icon: '❄️',
    tagline: 'Clean & Calm Winter',
    description: 'Icy white and light-blue surfaces with cool blue gradients and subtle snowfall particles.',
    palette: {
      bg: '#f0f7ff',
      gradient: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 50%, #f8fafc 100%)',
      surface: '#ffffff',
      accent: '#0284c7',
      text: '#0f172a',
      border: '#bfdbfe'
    }
  },
  {
    id: THEMES.COMIC,
    name: 'Comic Pop Zine',
    icon: '💥',
    tagline: 'Neo-Brutalist Ink',
    description: 'Newsprint halftone dot background with crisp 2px ink borders, hard offset drop-shadows, and comic yellow & cobalt highlights.',
    palette: {
      bg: '#faf6e8',
      gradient: 'linear-gradient(135deg, #faf6e8 0%, #fef08a 55%, #dbeafe 100%)',
      surface: '#ffffff',
      accent: '#2563eb',
      text: '#111827',
      border: '#111827'
    }
  }
];

export function isValidTheme(themeId) {
  return typeof themeId === 'string' && Object.values(THEMES).includes(themeId.toLowerCase());
}

export function getThemeConfig(themeId) {
  const normalized = isValidTheme(themeId) ? themeId.toLowerCase() : DEFAULT_THEME;
  return THEME_CONFIGS.find((t) => t.id === normalized) || THEME_CONFIGS[0];
}
