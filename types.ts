
export enum Frequency {
  MONTHLY = 'Monthly',
  YEARLY = 'Yearly',
  WEEKLY = 'Weekly',
}

export enum UsageStatus {
  USED_OFTEN = 'Used Often',
  USED_RARELY = 'Used Rarely',
  UNUSED = 'Unused',
}

export enum Category {
  ENTERTAINMENT = 'Entertainment',
  SOFTWARE = 'Software',
  UTILITIES = 'Utilities',
  FITNESS = 'Fitness',
  OTHER = 'Other',
}

export const CURRENCY_MAP: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  INR: '₹',
  CAD: 'C$',
  AUD: 'A$',
};

export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency: string;
  frequency: Frequency;
  nextDueDate: string; // ISO Date string
  category: Category;
  usageStatus: UsageStatus;
  logoUrl?: string;
}

export interface SmartExtractResult {
  name: string;
  price: number;
  frequency: string;
  category: string;
  dueDateCandidate?: string;
}
