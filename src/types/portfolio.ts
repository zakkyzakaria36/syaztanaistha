export type WorkCategory = "Portrait" | "Fashion" | "Beauty" | "Editorial" | "Casual";

export type PhotoCredit = {
  photographer?: string;
  photographer_url?: string;
  mua?: string;
  mua_url?: string;
  stylist?: string;
  stylist_url?: string;
};

export type PortfolioImage = {
  id: string;
  title: string;
  category: WorkCategory;
  alt: string;
  src: string;
  storagePath?: string;
  aspectRatio: number;
  credit?: PhotoCredit;
  published?: boolean;
  sortOrder?: number;
};

export type ServiceItem = {
  number: string;
  title: string;
  description: string;
};

export type ProcessStep = {
  step: string;
  title: string;
  description: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type Inquiry = {
  id?: string;
  name: string;
  contact: string;
  brand?: string;
  project_type?: string;
  estimated_date?: string;
  message: string;
  status?: "new" | "contacted" | "completed";
  created_at?: string;
};

export type SiteContent = {
  name: string;
  stageName: string;
  role: string;
  label: string;
  greeting: string;
  tagline: string;
  intro: string;
  aboutTitle: string;
  aboutBio: string[];
  stats: {
    height?: string | null;
    location?: string | null;
    availability?: string | null;
  };
  marqueeKeywords: string[];
  categories: string[];
  services: ServiceItem[];
  processSteps: ProcessStep[];
  faqs: FaqItem[];
  contact: {
    whatsappNumber: string;
    whatsappMessage: string;
    email: string;
    instagramHandle: string;
    tiktokHandle: string;
    compCardPath?: string;
  };
  footerNote: string;
};
