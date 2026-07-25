/**
 * DriveHub – Racing HUD color tokens
 * Forced dark theme for all platforms (racing HUD aesthetic)
 */

const RACING_PALETTE = {
  text: '#ffffff',
  tint: '#00d4ff',
  background: '#080808',
  foreground: '#ffffff',
  card: '#0f0f0f',
  cardForeground: '#ffffff',
  primary: '#00d4ff',          // electric cyan
  primaryForeground: '#000000',
  secondary: '#141414',
  secondaryForeground: '#cccccc',
  muted: '#1a1a1a',
  mutedForeground: '#555555',
  accent: '#ff2b2b',           // racing red
  accentForeground: '#ffffff',
  destructive: '#ff2b2b',
  destructiveForeground: '#ffffff',
  border: '#1e1e1e',
  input: '#222222',
  // Extra tokens
  warning: '#ffaa00',          // amber / mid-range
  success: '#00ff88',          // lime green
};

const colors = {
  light: RACING_PALETTE,
  dark: RACING_PALETTE,
  radius: 10,
};

export default colors;
