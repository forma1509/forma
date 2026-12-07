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
  howItWorks: {
    badge: string;
    title: string;
    subtitle: string;
    steps: Array<{ step: string; title: string; body: string }>;
  };
  includes: {
    badge: string;
    title: string;
    subtitle: string;
    items: Array<{ title: string; body: string }>;
  };
  templates: {
    badge: string;
    title: string;
    subtitle: string;
    viewAll: string;
    searchPlaceholder: string;
    allTypes: string;
    popularBadge: string;
    newBadge: string;
    previewCta: string;
    customizeCta: string;
    emptyTitle: string;
    emptyBody: string;
    resetFilters: string;
    shopTypes: Record<string, string>;
    detail: {
      backToGallery: string;
      desktopView: string;
      phoneView: string;
      pagesIncluded: string;
      coreFeatures: string;
      startingPrice: string;
      customizeBtn: string;
      demoTabs: {
        home: string;
        shop: string;
        product: string;
        cart: string;
      };
      pageNames: Record<string, string>;
    };
  };
  pricing: {
    badge: string;
    title: string;
    subtitle: string;
    popularTag: string;
    deliveryDays: string;
    choosePackage: string;
    includedLabel: string;
    addonsBadge: string;
    addonsTitle: string;
    addonsSubtitle: string;
    includedText: string;
    groups: Record<string, string>;
  };
  reviews: {
    badge: string;
    title: string;
  };
  faq: {
    badge: string;
    title: string;
    subtitle: string;
  };
  contactStrip: {
    title: string;
    subtitle: string;
    whatsappBtn: string;
    messengerBtn: string;
    callBtn: string;
  };
  finalCta: {
    title: string;
    subtitle: string;
    button: string;
  };
  track: {
    badge: string;
    title: string;
    subtitle: string;
    orderCodeLabel: string;
    orderCodePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    submitBtn: string;
    checking: string;
    notFound: string;
    rateLimited: string;
    resultTitle: string;
    businessLabel: string;
    paymentLabel: string;
    totalLabel: string;
    advanceLabel: string;
    liveSiteLabel: string;
    openSite: string;
    statuses: Record<string, string>;
    paymentStatuses: Record<string, string>;
  };
  contactPage: {
    badge: string;
    hoursLabel: string;
    addressLabel: string;
    phoneLabel: string;
    emailLabel: string;
    formTitle: string;
    nameLabel: string;
    phoneInputLabel: string;
    businessLabel: string;
    messageLabel: string;
    sendBtn: string;
    sentSuccess: string;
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
    days: string;
  };
}
