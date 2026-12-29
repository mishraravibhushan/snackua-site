import { Platform } from 'react-native';

const web = Platform.OS === 'web';

// "Jaggery & Roast" — a warm, high-contrast system. Ink on ghee-paper is the
// editorial core; jaggery is the one signature accent; marigold/sindoor are
// sparing festive pops; espresso carries the immersive dark sections. The named
// tones (ink, paper, jaggery, …) are the vocabulary components should reach for;
// the legacy keys (primary, secondary, accent, …) are mapped onto them so the
// rest of the site re-skins without edits.
export const colors = {
  primary: '#8A5E31',        // Bronze — the single restrained warm accent (AA on ivory)
  secondary: '#C2A063',      // Antique gold — fine highlights, small accents
  accent: '#5E4A2E',         // Deep bronze — quiet tertiary
  background: '#FAF6EE',     // Warm ivory — the default ground
  surface: '#FFFFFF',        // Card surface
  white: '#FFFFFF',
  black: '#000000',

  // Named brand tones — prefer these in new components.
  ink: '#241A12',            // Warm near-black: headlines, body, dark buttons
  paper: '#FAF6EE',          // Warm ivory ground
  jaggery: '#8A5E31',        // Bronze — signature accent (AA on ivory)
  marigold: '#C2A063',       // Antique gold — fine accents
  sindoor: '#8C4A33',        // Muted terracotta (sparing)
  espresso: '#211710',       // Dark immersive bands
  khoa: '#F1E9D9',           // Alt panel / soft cards
  line: '#E8DFCE',           // Hairline on paper

  text: {
    primary: '#241A12',      // Ink
    secondary: '#6E6153',    // Warm dim — readable muted copy
    light: '#9A8B78',        // Lighter warm — captions
    white: '#FFFFFF',        // On dark/photo
  },

  whatsapp: '#15803D',       // WhatsApp green — the little "live" dot
  success: '#4A6B55',        // Muted green — confirmations
  warning: '#C2A063',
  error: '#8C4A33',
  info: '#5E4A2E',

  // Kept for any remaining consumers; the redesign avoids gradients.
  gradient: {
    primary: ['#8A5E31', '#C2A063'],
    secondary: ['#FAF6EE', '#F1E9D9'],
    hero: ['rgba(36, 26, 18, 0)', 'rgba(36, 26, 18, 0)'],
  },
};

// Display: Fraunces — a high-contrast, optically-sized serif with an
// understated editorial-luxury character; the premium voice of the brand.
// Body & labels: General Sans, a clean neutral grotesque. The `mono` key is
// kept for compatibility but now points at the sans, so the tracked-uppercase
// "label" voice reads refined rather than technical. Playfair/Poppins remain as
// graceful fallbacks until the webfonts load.
export const fonts = {
  heading: web ? "'Fraunces', 'Playfair Display', Georgia, serif" : 'serif',
  body: web ? "'General Sans', 'Poppins', system-ui, sans-serif" : 'System',
  button: web ? "'General Sans', 'Poppins', system-ui, sans-serif" : 'System',
  mono: web ? "'General Sans', 'Poppins', system-ui, sans-serif" : 'System',
  dev: web ? "'Fraunces', Georgia, serif" : 'serif',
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

// Display headings lean on Fraunces at a confident scale with restrained
// tracking. Body stays General Sans at a comfortable reading size. The `mono`
// and `eyebrow` styles are the finely tracked uppercase "label" voice.
export const typography = {
  hero: {
    fontSize: 60,
    fontWeight: '600' as const,
    fontFamily: fonts.heading,
    color: colors.text.primary,
    lineHeight: 62,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 44,
    fontWeight: '600' as const,
    fontFamily: fonts.heading,
    color: colors.text.primary,
    lineHeight: 48,
    letterSpacing: -0.4,
  },
  h2: {
    fontSize: 34,
    fontWeight: '600' as const,
    fontFamily: fonts.heading,
    color: colors.text.primary,
    lineHeight: 40,
    letterSpacing: -0.3,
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
  // The "label" voice — uppercase, finely tracked sans. For eyebrows,
  // ingredient specs and small captions.
  eyebrow: {
    fontSize: 12,
    fontFamily: fonts.mono,
    color: colors.jaggery,
    letterSpacing: 2.5,
    textTransform: 'uppercase' as const,
  },
};
