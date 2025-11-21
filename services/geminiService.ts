import { GoogleGenAI } from "@google/genai";
import { Subscriber, SubscriptionStatus, RevenueData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

let IS_TEST_MODE = false;

export const setTestMode = (enabled: boolean) => {
  IS_TEST_MODE = enabled;
  console.log(`[System] Test Mode ${enabled ? 'ENABLED' : 'DISABLED'}`);
};

export const generateBusinessInsights = async (
  revenueData: RevenueData[],
  totalMrr: number,
  churnRate: number,
  currency: string = 'USD'
): Promise<string> => {
  if (IS_TEST_MODE) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return `[TEST MODE] Analysis complete. Revenue trend is positive with a stable churn rate of ${churnRate}%. Recommendation: Focus on upsizing Enterprise plans.`;
  }

  try {
    const prompt = `
      You are a senior SaaS financial analyst. Analyze the following data and provide a concise, 3-sentence strategic insight for the business owner. Focus on trends and actionable advice.
      
      Currency: ${currency}
      Current MRR: ${totalMrr}
      Churn Rate: ${churnRate}%
      Last 3 Months Data: ${JSON.stringify(revenueData.slice(-3))}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "AI analysis unavailable. Please check API configuration.";
  }
};

export const generateDunningEmail = async (subscriber: Subscriber): Promise<string> => {
  if (IS_TEST_MODE) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return `[TEST MODE] Subject: Action Required: Payment Failed for ${subscriber.planId}\n\nHi ${subscriber.name},\n\nWe attempted to process your payment of ${subscriber.currency} ${subscriber.mrr} but it was declined. Please update your billing info to avoid service interruption.`;
  }

  try {
    const prompt = `
      Write a polite but firm dunning email to a customer whose payment has failed.
      Customer Name: ${subscriber.name}
      Plan: ${subscriber.planId}
      Amount Due: ${subscriber.currency} ${subscriber.mrr}
      
      The tone should be empathetic, assuming it was a mistake, but clear that service interruption may occur. Keep it under 150 words. Format as plain text subject and body.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate email draft.";
  } catch (error) {
    console.error("Gemini Email Error:", error);
    return "Error generating draft.";
  }
};

export const analyzeChurnRisk = async (subscribers: Subscriber[]): Promise<string> => {
    if (IS_TEST_MODE) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return "[TEST MODE] High Risk Cohort: 2 customers. Suggested Action: Offer a 10% discount for annual renewal.";
    }

    try {
        const pastDueCount = subscribers.filter(s => s.status === SubscriptionStatus.PAST_DUE).length;
        const canceledCount = subscribers.filter(s => s.status === SubscriptionStatus.CANCELED).length;
        
        const prompt = `
            Analyze the following subscriber cohort stats:
            Total Subscribers: ${subscribers.length}
            Past Due: ${pastDueCount}
            Canceled: ${canceledCount}

            Provide a short risk assessment paragraph suggesting one retention strategy.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });

        return response.text || "Risk analysis unavailable.";
    } catch (error) {
        console.error("Gemini Risk Error", error);
        return "Error analyzing risk.";
    }
}