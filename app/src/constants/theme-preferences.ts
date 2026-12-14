export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const

export type ThemePreference = (typeof THEME_PREFERENCES)[number]

export type ColorScheme = Exclude<ThemePreference, 'system'>

export const BROWSER_CHROME_COLOR_BY_SCHEME: Record<ColorScheme, string> = { dark: '#262626', light: '#f6f6f6' }
