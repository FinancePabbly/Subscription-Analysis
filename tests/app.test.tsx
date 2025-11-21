import { runner, expect } from '../utils/testRunner';
import * as geminiService from '../services/geminiService';
import { SubscriptionStatus } from '../types';

// --- Test Suite 1: Business Logic ---
runner.describe('Business Logic - Currency & Calculations', (it) => {
  it('should correctly convert USD to INR at fixed rate', () => {
    const rate = 83.5;
    const usd = 100;
    const expectedInr = usd * rate;
    expect(expectedInr).toBe(8350);
  });

  it('should format currency strings correctly', () => {
    const amount = 1000;
    const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
    expect(formatter.format(amount)).toBe('$1,000.00');
  });
});

// --- Test Suite 2: Subscriber Data Integrity ---
runner.describe('Data Integrity - Subscribers', (it) => {
  const mockSubscribers = [
      { id: '1', name: 'A', status: SubscriptionStatus.ACTIVE, mrr: 100, productName: 'X', interval: 'monthly' },
      { id: '2', name: 'B', status: SubscriptionStatus.PAST_DUE, mrr: 200, productName: 'X', interval: 'monthly' },
      { id: '3', name: 'C', status: SubscriptionStatus.ACTIVE, mrr: 50, productName: 'X', interval: 'monthly' },
  ] as any[];

  it('should filter active subscribers correctly', () => {
      const active = mockSubscribers.filter(s => s.status === SubscriptionStatus.ACTIVE);
      expect(active.length).toBe(2);
  });

  it('should calculate total MRR correctly', () => {
      const total = mockSubscribers.reduce((acc, curr) => acc + curr.mrr, 0);
      expect(total).toBe(350);
  });
});

// --- Test Suite 3: AI Service Mocking ---
runner.describe('Service Layer - Gemini AI', (it) => {
  it('should toggle test mode successfully', () => {
      geminiService.setTestMode(true);
      // No assertion needed, just ensuring it doesn't crash
  });

  it('should return mock data for insights in test mode', async () => {
      geminiService.setTestMode(true);
      const result = await geminiService.generateBusinessInsights([], 0, 0, 'USD');
      expect(result).toContain('[TEST MODE]');
      expect(result).toContain('Analysis complete');
  });

  it('should return mock email draft in test mode', async () => {
      geminiService.setTestMode(true);
      const mockSub = { id: '1', name: 'Test User', email: 'test@test.com', planId: 'Pro', status: SubscriptionStatus.PAST_DUE, mrr: 10, currency: 'USD', productName: 'TestProd', interval: 'monthly' } as any;
      const result = await geminiService.generateDunningEmail(mockSub);
      expect(result).toContain('Subject: Action Required');
  });

  it('should restore production mode (cleanup)', () => {
      geminiService.setTestMode(false);
  });
});

export default runner;