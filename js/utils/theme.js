/**
 * Theme Management Utility
 * Handles dark/light mode toggle and persistence
 */

const THEME_KEY = 'adaptivelearn_theme';
const THEMES = {
  DARK: 'dark',
  LIGHT: 'light'
};

class ThemeManager {
  constructor() {
    this.currentTheme = this.loadTheme();
    this.init();
  }

  init() {
    // Apply saved theme or default to dark
    this.applyTheme(this.currentTheme);
    
    // Listen for system theme changes (optional)
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        // Only auto-switch if user hasn't set a preference
        if (!localStorage.getItem(THEME_KEY)) {
          this.setTheme(e.matches ? THEMES.DARK : THEMES.LIGHT);
        }
      });
    }
  }

  loadTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved && Object.values(THEMES).includes(saved)) {
      return saved;
    }
    
    // Default to dark theme
    return THEMES.DARK;
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    this.currentTheme = theme;
    
    // Dispatch custom event for components to react
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
  }

  setTheme(theme) {
    if (!Object.values(THEMES).includes(theme)) {
      console.error('Invalid theme:', theme);
      return;
    }

    this.applyTheme(theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  toggleTheme() {
    const newTheme = this.currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
    this.setTheme(newTheme);
    return newTheme;
  }

  getTheme() {
    return this.currentTheme;
  }

  isDark() {
    return this.currentTheme === THEMES.DARK;
  }

  isLight() {
    return this.currentTheme === THEMES.LIGHT;
  }
}

// Create singleton instance
const themeManager = new ThemeManager();

export default themeManager;
export { THEMES };
