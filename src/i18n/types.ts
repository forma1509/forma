export type Locale = "bn" | "en";

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
  };
  nav: {
    templates: string;
    pricing: string;
    howItWorks: string;
    trackOrder: string;
    startNow: string;
    chooseTemplate: string;
    menuOpen: string;
    menuClose: string;
    languageLabel: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustLine: string;
  };
  foundation: {
    phaseTag: string;
    heading: string;
    subtext: string;
    cards: Array<{ title: string; body: string }>;
  };
  footer: {
    tagline: string;
    linksTitle: string;
    legalTitle: string;
    contactTitle: string;
    paymentsTitle: string;
    about: string;
    contact: string;
    terms: string;
    privacy: string;
    refund: string;
    admin: string;
    copyright: string;
  };
  chat: {
    whatsapp: string;
    messenger: string;
  };
  common: {
    loading: string;
    close: string;
    currencySymbol: string;
    startingFrom: string;
  };
}
