import { Platform } from 'react-native';

const web = Platform.OS === 'web';

// "Jaggery & Roast" — a warm, high-contrast system. Ink on ghee-paper is the
// editorial core; jaggery is the one signature accent; marigold/sindoor are
// sparing festive pops; espresso carries the immersive dark sections. The named
// tones (ink, paper, jaggery, …) are the vocabulary components should reach for;
// the legacy keys (primary, secondary, accent, …) are mapped onto them so the
// rest of the site re-skins without edits.
export const colors = {
  primary: '#C06A1A',        // Jaggery caramel — the signature accent
  secondary: '#E8791B',      // Marigold — festive pop (the Chhath sun)
  accent: '#1F6F5C',         // River teal — the single cool note among the warms
  background: '#FBF6EC',     // Ghee paper — the default ground
  surface: '#FFFFFF',        // Card surface
  white: '#FFFFFF',
  black: '#000000',

  // Named brand tones — prefer these in new components.
  ink: '#241A12',            // Warm near-black: headlines, body, dark buttons
  paper: '#FBF6EC',          // Ghee paper ground
  jaggery: '#C06A1A',        // Signature accent
  marigold: '#E8791B',       // Festive pop
  sindoor: '#C0392B',        // Deep festive red (seasonal only)
  espresso: '#2A1A10',       // Dark immersive bands
  khoa: '#F3E9D7',           // Alt panel / soft cards
  line: '#E6DCC9',           // Hairline on paper

  text: {
    primary: '#241A12',      // Ink
    secondary: '#6B5D4F',    // Warm dim — readable muted copy
    light: '#8A7B6B',        // Lighter warm — captions
    white: '#FFFFFF',        // On dark/photo
  },

  whatsapp: '#15803D',       // WhatsApp green — the little "live" dot, accents
  success: '#1F6F5C',
  warning: '#E8791B',
  error: '#C0392B',
  info: '#1F6F5C',

  // Kept for any remaining consumers; the redesign avoids gradients.
  gradient: {
    primary: ['#C06A1A', '#E8791B'],
    secondary: ['#FBF6EC', '#F3E9D7'],
    hero: ['rgba(36, 26, 18, 0)', 'rgba(36, 26, 18, 0)'],
  },
};

// Display: Clash Display (Fontshare) — confident, modern, from an Indian
// foundry. Body: General Sans (Fontshare). Mono: IBM Plex Mono — the
// "honest label" voice for ingredients and specs. Dev: Tiro Devanagari Hindi —
// real Devanagari word-marks (थेकुआ, छठ) as heritage accents. Playfair/Poppins
// remain as graceful fallbacks until the webfonts load.
export const fonts = {
  heading: web ? "'Clash Display', 'Playfair Display', Georgia, serif" : 'serif',
  body: web ? "'General Sans', 'Poppins', system-ui, sans-serif" : 'System',
  button: web ? "'General Sans', 'Poppins', system-ui, sans-serif" : 'System',
  mono: web ? "'IBM Plex Mono', ui-monospace, 'Courier New', monospace" : 'monospace',
  dev: web ? "'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif" : 'serif',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  // Larger rhythm for the redesign's generous section padding.
  huge: 72,
  giant: 104,
};

// Width thresholds used by useBreakpoint(). A screen is a phone below
// `tablet`, a tablet below `desktop`, and a desktop at or above it.
export const breakpoints = {
  tablet: 768,
  desktop: 1024,
};

// Minimum touch target, per WCAG 2.5.5 / platform HIG guidance.
export const minTouchTarget = 44;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#241A12',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#241A12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    shadowColor: '#241A12',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 5,
  },
};

// Display headings lean on Clash Display at a confident scale with tight
// tracking. Body stays General Sans at a comfortable reading size. The `mono`
// and `eyebrow` styles are the "honest label" voice.
export const typography = {
  hero: {
    fontSize: 60,
    fontWeight: '600' as const,
    fontFamily: fonts.heading,
    color: colors.text.primary,
    lineHeight: 62,
    letterSpacing: -1,
  },
  h1: {
    fontSize: 44,
    fontWeight: '600' as const,
    fontFamily: fonts.heading,
    color: colors.text.primary,
    lineHeight: 48,
    letterSpacing: -0.8,
  },
  h2: {
    fontSize: 34,
    fontWeight: '600' as const,
    fontFamily: fonts.heading,
    color: colors.text.primary,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  h3: {
    fontSize: 24,
    fontWeight: '500' as const,
    fontFamily: fonts.heading,
    color: colors.text.primary,
    lineHeight: 30,
    letterSpacing: -0.2,
  },
  h4: {
    fontSize: 20,
    fontWeight: '500' as const,
    fontFamily: fonts.heading,
    color: colors.text.primary,
    lineHeight: 26,
  },
  body: {
    fontSize: 17,
    fontFamily: fonts.body,
    color: colors.text.primary,
    lineHeight: 27,
  },
  bodySmall: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.text.secondary,
    lineHeight: 21,
  },
  button: {
    fontSize: 16,
    fontWeight: '600' as const,
    fontFamily: fonts.button,
    color: colors.white,
  },
  caption: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: colors.text.light,
    lineHeight: 16,
  },
  lead: {
    fontSize: 19,
    fontFamily: fonts.body,
    color: colors.text.secondary,
    lineHeight: 29,
    fontWeight: '400' as const,
  },
  // The "honest label" voice — uppercase, tracked, monospace. For eyebrows,
  // ingredient specs and stamps.
  eyebrow: {
    fontSize: 13,
    fontFamily: fonts.mono,
    color: colors.jaggery,
    letterSpacing: 2,
    textTransform: 'uppercase' as const,
  },
};
