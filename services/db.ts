
import { Subscriber, Plan, User, SubscriptionStatus, SubscriptionHistoryItem, AppSettings } from '../types';

const DB_NAME = 'SubPulseDB';
const DB_VERSION = 2;

// Initial Seed Data
const SEED_SUBSCRIBERS: Subscriber[] = [
  { 
    id: '1', 
    name: 'Alice Freeman', 
    email: 'alice@example.com', 
    planId: 'Pro Plan', 
    productName: 'SubPulse Core', 
    interval: 'monthly', 
    status: SubscriptionStatus.ACTIVE, 
    joinDate: '2023-01-15', 
    lastPaymentDate: '2023-10-15', 
    nextPaymentDate: '2023-11-15', 
    mrr: 49, 
    currency: 'USD',
    history: [
        { id: 'h1', date: '2023-01-15', type: 'signup', description: 'Started trial for Pro Plan' },
        { id: 'h2', date: '2023-01-29', type: 'renewal', description: 'Trial ended, first payment successful', amount: 49 },
        { id: 'h3', date: '2023-02-28', type: 'renewal', description: 'Monthly renewal payment', amount: 49 },
    ]
  },
  { 
    id: '2', 
    name: 'Bob Smith', 
    email: 'bob@techcorp.com', 
    planId: 'Enterprise', 
    productName: 'SubPulse Analytics', 
    interval: 'yearly', 
    status: SubscriptionStatus.PAST_DUE, 
    joinDate: '2023-03-10', 
    lastPaymentDate: '2023-09-10', 
    nextPaymentDate: '2023-10-10', 
    mrr: 299, 
    currency: 'USD',
    history: [
        { id: 'h1', date: '2023-03-10', type: 'signup', description: 'Purchased Enterprise Annual Plan', amount: 3588 },
        { id: 'h2', date: '2023-10-10', type: 'payment_failure', description: 'Recurring payment failed: Card Expired' },
    ]
  },
  { 
    id: '3', 
    name: 'Rajesh Kumar', 
    email: 'rajesh@tech-india.io', 
    planId: 'Pro Plan', 
    productName: 'SubPulse Core', 
    interval: 'monthly', 
    status: SubscriptionStatus.ACTIVE, 
    joinDate: '2023-06-22', 
    lastPaymentDate: '2023-10-22', 
    nextPaymentDate: '2023-11-22', 
    mrr: 4100, 
    currency: 'INR',
    history: [
        { id: 'h1', date: '2023-06-22', type: 'signup', description: 'Signed up for Pro Plan' },
    ]
  },
  { 
    id: '4', 
    name: 'Diana Prince', 
    email: 'diana@amazon.inc', 
    planId: 'Pro Plan', 
    productName: 'SubPulse Core', 
    interval: 'yearly', 
    status: SubscriptionStatus.CANCELED, 
    joinDate: '2022-11-05', 
    lastPaymentDate: '2023-08-05', 
    nextPaymentDate: '-', 
    mrr: 49, 
    currency: 'USD',
    history: [
        { id: 'h1', date: '2022-11-05', type: 'signup', description: 'Initial Signup' },
        { id: 'h2', date: '2023-09-15', type: 'cancellation', description: 'User canceled subscription manually' },
    ]
  },
  { 
    id: '5', 
    name: 'Priya Sharma', 
    email: 'priya@creative-design.in', 
    planId: 'Basic', 
    productName: 'SubPulse Lite', 
    interval: 'monthly', 
    status: SubscriptionStatus.ACTIVE, 
    joinDate: '2023-09-01', 
    lastPaymentDate: '2023-10-01', 
    nextPaymentDate: '2023-11-01', 
    mrr: 1599, 
    currency: 'INR',
    history: [
        { id: 'h1', date: '2023-09-01', type: 'signup', description: 'Signed up for Basic Plan' },
        { id: 'h2', date: '2023-10-01', type: 'upgrade', description: 'Added extra storage module', amount: 200 },
    ]
  },
  { 
    id: '6', 
    name: 'Michael Chang', 
    email: 'mike@startups.co', 
    planId: 'Enterprise', 
    productName: 'SubPulse Analytics', 
    interval: 'yearly', 
    status: SubscriptionStatus.ACTIVE, 
    joinDate: '2023-08-15', 
    lastPaymentDate: '2023-10-15', 
    nextPaymentDate: '2023-11-15', 
    mrr: 2990, 
    currency: 'USD',
    history: [
        { id: 'h1', date: '2023-08-15', type: 'signup', description: 'Enterprise Contract Signed' },
    ]
  },
];

const SEED_PLANS: Plan[] = [
  {
    id: 'basic',
    name: 'Starter',
    price: 19,
    currency: 'USD',
    interval: 'monthly',
    features: ['Up to 5 Projects', 'Basic Analytics', 'Community Support', 'Email Integration']
  },
  {
    id: 'pro',
    name: 'Professional',
    price: 49,
    currency: 'USD',
    interval: 'monthly',
    features: ['Unlimited Projects', 'Advanced Analytics', 'Priority Support', 'API Access', 'Custom Domain']
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 299,
    currency: 'USD',
    interval: 'monthly',
    features: ['Unlimited Everything', 'Dedicated Manager', 'SSO', 'Custom Integrations', 'SLA 99.9%']
  }
];

const DEFAULT_LAYOUT = ['ai_insights', 'stat_mrr', 'stat_active', 'stat_churn', 'chart_revenue'];

class DatabaseService {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => {
        console.error("Database error:", event);
        reject("Database error");
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Subscribers Store
        if (!db.objectStoreNames.contains('subscribers')) {
          const store = db.createObjectStore('subscribers', { keyPath: 'id' });
          store.createIndex('email', 'email', { unique: true });
          SEED_SUBSCRIBERS.forEach(sub => store.add(sub));
        }

        // Plans Store
        if (!db.objectStoreNames.contains('plans')) {
          const store = db.createObjectStore('plans', { keyPath: 'id' });
          SEED_PLANS.forEach(plan => store.add(plan));
        }

        // Users Store (for Auth)
        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'email' });
        }

        // Settings Store (New in v2)
        if (!db.objectStoreNames.contains('settings')) {
            db.createObjectStore('settings', { keyPath: 'id' });
        }
      };
    });
  }

  // --- Generic Helpers ---

  private getStore(storeName: string, mode: IDBTransactionMode): IDBObjectStore {
    if (!this.db) throw new Error("Database not initialized");
    const transaction = this.db.transaction([storeName], mode);
    return transaction.objectStore(storeName);
  }

  private async getAll<T>(storeName: string): Promise<T[]> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName, 'readonly');
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result as T[]);
      request.onerror = () => reject(request.error);
    });
  }

  private async add<T>(storeName: string, item: T): Promise<T> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName, 'readwrite');
      const request = store.add(item);
      request.onsuccess = () => resolve(item);
      request.onerror = () => reject(request.error);
    });
  }
  
  private async update<T>(storeName: string, item: T): Promise<T> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName, 'readwrite');
      const request = store.put(item);
      request.onsuccess = () => resolve(item);
      request.onerror = () => reject(request.error);
    });
  }

  private async delete(storeName: string, id: string): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName, 'readwrite');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- Specific API ---

  // Subscribers
  async getSubscribers(): Promise<Subscriber[]> {
    return this.getAll<Subscriber>('subscribers');
  }

  async addSubscriber(subscriber: Subscriber): Promise<Subscriber> {
    return this.add<Subscriber>('subscribers', subscriber);
  }

  async updateSubscriber(subscriber: Subscriber): Promise<Subscriber> {
    return this.update<Subscriber>('subscribers', subscriber);
  }

  async deleteSubscriber(id: string): Promise<void> {
    return this.delete('subscribers', id);
  }

  // Plans
  async getPlans(): Promise<Plan[]> {
    return this.getAll<Plan>('plans');
  }

  async addPlan(plan: Plan): Promise<Plan> {
    return this.add<Plan>('plans', plan);
  }

  async updatePlan(plan: Plan): Promise<Plan> {
    return this.update<Plan>('plans', plan);
  }

  async deletePlan(id: string): Promise<void> {
    return this.delete('plans', id);
  }

  // Users
  async getUser(email: string): Promise<User | undefined> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
        const store = this.getStore('users', 'readonly');
        const request = store.get(email);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
  }

  async saveUser(user: User): Promise<User> {
      if (!this.db) await this.init();
      const existing = await this.getUser(user.email);
      if (existing) {
          // Merge existing data with new data, preserving ID and Role unless explicitly overwritten
          const merged: User = { 
              ...existing, 
              ...user,
              // Ensure role is preserved if the incoming user object doesn't strictly define it (though our TS types say it should)
              role: user.role || existing.role || 'viewer'
          };
          return this.update('users', merged);
      }
      return this.add('users', user);
  }

  // Settings
  async getSettings(): Promise<AppSettings | undefined> {
      if (!this.db) await this.init();
      return new Promise((resolve, reject) => {
          const store = this.getStore('settings', 'readonly');
          const request = store.get('billing_config');
          request.onsuccess = () => {
              let settings = request.result;
              
              // Default structure if missing
              if (!settings) {
                  settings = {
                      id: 'billing_config',
                      apiKey: '',
                      webhookUrl: '',
                      currencies: { usd: true, inr: false, eur: false },
                      dashboardLayout: DEFAULT_LAYOUT,
                      dunning: { maxRetries: 4, retryInterval: 3, smartRetries: true },
                      billingRules: { gracePeriodDays: 7, billingAnchor: 'anniversary', prorationBehavior: 'create_prorations' }
                  };
              }

              // Backward compatibility updates
              if (!settings.dashboardLayout) settings.dashboardLayout = DEFAULT_LAYOUT;
              if (!settings.dunning) settings.dunning = { maxRetries: 4, retryInterval: 3, smartRetries: true };
              if (!settings.billingRules) settings.billingRules = { gracePeriodDays: 7, billingAnchor: 'anniversary', prorationBehavior: 'create_prorations' };

              // Auto-save upgrades
              if (request.result !== settings) {
                  this.update('settings', settings);
              }
              
              resolve(settings);
          };
          request.onerror = () => reject(request.error);
      });
  }

  async saveSettings(settings: Partial<AppSettings>): Promise<void> {
      const current = await this.getSettings() || {} as AppSettings;
      const data = { 
          ...current,
          ...settings, 
          id: 'billing_config',
      } as AppSettings;
      await this.update('settings', data);
  }
}

export const db = new DatabaseService();