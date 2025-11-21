
export enum SubscriptionStatus {
  ACTIVE = 'Active',
  PAST_DUE = 'Past Due',
  CANCELED = 'Canceled',
  TRIAL = 'Trial'
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: string[];
}

export type HistoryEventType = 'signup' | 'upgrade' | 'downgrade' | 'renewal' | 'cancellation' | 'payment_failure' | 'payment_success' | 'status_change' | 'manual_update';

export interface SubscriptionHistoryItem {
  id: string;
  date: string;
  type: HistoryEventType;
  description: string;
  amount?: number;
}

export interface Subscriber {
  id: string;
  name: string;
  email: string;
  planId: string;
  productName: string;
  interval: 'monthly' | 'yearly';
  status: SubscriptionStatus;
  joinDate: string;
  lastPaymentDate: string;
  nextPaymentDate: string;
  mrr: number;
  currency: 'USD' | 'INR';
  history?: SubscriptionHistoryItem[];
}

export type UserRole = 'admin' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  provider: 'email' | 'google' | 'github';
  role: UserRole;
  createdAt: string;
}

export interface MetricData {
  name: string;
  value: number;
  change?: number; // percentage
}

export interface RevenueData {
  date: string;
  revenue: number;
  churn: number;
}

export interface WidgetDef {
    id: string;
    type: 'stat' | 'chart' | 'insight';
    colSpan: 1 | 2 | 3;
    label: string;
}

export interface DunningSettings {
    maxRetries: number;
    retryInterval: number; // days
    smartRetries: boolean;
}

export interface BillingRules {
    gracePeriodDays: number;
    billingAnchor: 'anniversary' | 'first_of_month';
    prorationBehavior: 'create_prorations' | 'none';
}

export interface AppSettings {
    id: string;
    apiKey: string;
    webhookUrl: string;
    currencies: { usd: boolean; inr: boolean; eur: boolean };
    dashboardLayout?: string[]; // Array of Widget IDs
    dunning?: DunningSettings;
    billingRules?: BillingRules;
}