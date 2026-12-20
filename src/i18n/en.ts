/**
 * English source dictionary. Keys are grouped by surface; other locales
 * provide partial overrides and fall back to English for missing keys.
 */
export const en = {
  nav: {
    home: 'Home',
    calculator: 'Calculator',
    features: 'Features',
    about: 'About',
    dashboard: 'Dashboard',
    progress: 'Progress',
    profile: 'Profile',
    getStarted: 'Get Started',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    primary: 'Primary',
  },
  hero: {
    eyebrow: 'Nutrition intelligence',
    title: 'Understand Your Body. Optimize Your Nutrition.',
    subtitle:
      'Calculate your daily calories, discover your ideal macros, and build a nutrition strategy designed around your fitness goals.',
    primaryCta: 'Calculate My Needs',
    secondaryCta: 'Explore Features',
    note: 'Free · Private · No account required',
  },
  footer: {
    disclaimer:
      'NutriFlow provides educational estimates based on established equations. It is not medical advice, diagnosis or treatment. Consult a qualified healthcare professional or registered dietitian before making significant dietary changes, especially if you are pregnant, have a medical condition or take medication.',
    privacy: 'Your data never leaves this device. All calculations run locally in your browser.',
    rights: 'Built for people who train with intent.',
  },
  common: {
    back: 'Back',
    continue: 'Continue',
    calculate: 'Calculate',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    recalculate: 'Edit & recalculate',
  },
} as const

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> }
export type Dictionary = Widen<typeof en>
