
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Check, Globe, RefreshCw, Key, AlertTriangle, Lock, Clock, CalendarClock, Repeat, Zap } from 'lucide-react';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { DunningSettings, BillingRules } from '../types';

const BillingIntegration: React.FC = () => {
  const { user } = useAuth();
  const [apiKey, setApiKey] = useState('sk_live_****************24x7');
  const [webhookUrl, setWebhookUrl] = useState('https://api.subpulse.ai/webhooks/stripe');
  const [isSaved, setIsSaved] = useState(false);
  const [currencies, setCurrencies] = useState({ usd: true, inr: false, eur: false });
  
  // New Settings States
  const [dunning, setDunning] = useState<DunningSettings>({ maxRetries: 4, retryInterval: 3, smartRetries: true });
  const [billingRules, setBillingRules] = useState<BillingRules>({ gracePeriodDays: 7, billingAnchor: 'anniversary', prorationBehavior: 'create_prorations' });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
      const loadSettings = async () => {
          try {
              const settings = await db.getSettings();
              if (settings) {
                  setApiKey(settings.apiKey);
                  setWebhookUrl(settings.webhookUrl);
                  setCurrencies(settings.currencies);
                  if (settings.dunning) setDunning(settings.dunning);
                  if (settings.billingRules) setBillingRules(settings.billingRules);
              }
          } catch (e) {
              console.error("Failed to load settings", e);
          } finally {
              setIsLoading(false);
          }
      }
      loadSettings();
  }, []);

  const handleSave = async () => {
    await db.saveSettings({
        apiKey,
        webhookUrl,
        currencies,
        dunning,
        billingRules
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  if (isLoading) return <div className="p-10 text-center text-slate-400">Loading configurations...</div>;

  if (user?.role !== 'admin') {
      return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fade-in">
              <div className="bg-slate-100 p-6 rounded-full mb-6 text-slate-400">
                  <Lock className="w-12 h-12" />
              </div>
              <h1 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h1>
              <p className="text-slate-500 max-w-md">
                  You do not have permission to view sensitive billing configurations. Please contact your workspace administrator.
              </p>
          </div>
      );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-12 animate-fade-in">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Billing Integration</h1>
        <p className="text-slate-500 mt-2 font-medium max-w-2xl">
            Connect your payment infrastructure to enable real-time subscription tracking, automatic dunning, and revenue analytics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Active Provider Card */}
        <div className="bg-white p-8 rounded-3xl border-2 border-indigo-600 shadow-xl shadow-indigo-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          
          <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 bg-[#635BFF] rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-indigo-300/50">
                    S
                </div>
                <div className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold flex items-center border border-emerald-100">
                    <ShieldCheck className="w-3 h-3 mr-1.5" />
                    Active
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-slate-900">Stripe Payments</h3>
              <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                Primary billing engine handling global payments, tax compliance, and subscription lifecycles.
              </p>

              <div className="mt-8 flex items-center justify-between pt-6 border-t border-slate-100">
                 <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Last Sync: 2 mins ago</div>
                 <button className="text-indigo-600 hover:text-indigo-700 text-sm font-bold flex items-center bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors">
                    <RefreshCw className="w-3.5 h-3.5 mr-2" />
                    Sync Data
                 </button>
              </div>
          </div>
        </div>

        {/* PayPal Placeholder */}
        <div className="bg-slate-50 p-8 rounded-3xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-center hover:bg-white hover:border-slate-400 transition-all cursor-pointer group">
           <div className="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-[#003087] font-bold text-2xl mb-4 group-hover:shadow-md transition-shadow">
             P
           </div>
           <h3 className="font-bold text-slate-900">Connect PayPal</h3>
           <p className="text-sm text-slate-500 mt-2 max-w-[250px]">
               Offer alternative payment methods for international customers.
           </p>
           <button className="mt-6 text-slate-600 font-bold text-sm hover:text-indigo-600">Configure &rarr;</button>
        </div>
      </div>

      {/* Configuration Form */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-slate-800 flex items-center">
              <Key className="w-4 h-4 mr-2 text-slate-400" />
              API Configuration
          </h3>
        </div>
        
        <div className="p-8 space-y-8">
          {/* API Key */}
          <div className="group">
            <label className="block text-sm font-bold text-slate-700 mb-3">
              Live Secret Key
            </label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                  <input 
                    type="password" 
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-800 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 focus:bg-white transition-all focus:outline-none"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-xs text-slate-400 font-medium bg-slate-100 px-2 py-1 rounded">Secret</span>
                  </div>
              </div>
              <button className="px-5 py-3 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 text-slate-600 text-sm font-bold transition-colors shadow-sm">
                Reveal
              </button>
            </div>
            <div className="flex items-center mt-3 text-amber-600 bg-amber-50 p-2 rounded-lg w-fit text-xs font-medium">
                <AlertTriangle className="w-3 h-3 mr-1.5" />
                Grants full write access. Do not share.
            </div>
          </div>

          {/* Webhook */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">
              Webhook Endpoint
            </label>
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    value={webhookUrl}
                    readOnly
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 font-mono"
                  />
              </div>
              <button className="px-5 py-3 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl text-sm font-bold transition-colors">
                Copy URL
              </button>
            </div>
            <p className="text-sm text-slate-500 mt-3 font-medium">
              Listen for <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 text-xs">customer.subscription.updated</code> events.
            </p>
          </div>

          <div className="h-px bg-slate-100 w-full my-4"></div>

          {/* Currency Config */}
          <div>
             <label className="block text-sm font-bold text-slate-700 mb-4">
               Active Currencies
             </label>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    { id: 'usd', label: 'USD', symbol: '$', color: 'bg-green-100 text-green-700' },
                    { id: 'inr', label: 'INR', symbol: '₹', color: 'bg-orange-100 text-orange-700' },
                    { id: 'eur', label: 'EUR', symbol: '€', color: 'bg-blue-100 text-blue-700' }
                ].map((curr) => (
                    <label key={curr.id} className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${
                        currencies[curr.id as keyof typeof currencies] 
                        ? 'bg-indigo-50/50 border-indigo-200 ring-2 ring-indigo-500/20' 
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}>
                    <input 
                        type="checkbox" 
                        checked={currencies[curr.id as keyof typeof currencies]} 
                        onChange={() => setCurrencies({...currencies, [curr.id]: !currencies[curr.id as keyof typeof currencies]})}
                        className="h-5 w-5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                    />
                    <span className="ml-3 text-sm font-bold text-slate-700 flex items-center">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2 ${curr.color}`}>
                            {curr.symbol}
                        </span>
                        {curr.label}
                    </span>
                    </label>
                ))}
             </div>
          </div>
        </div>
      </div>

      {/* Payment Logic & Recovery Section */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800 flex items-center">
                <CalendarClock className="w-4 h-4 mr-2 text-slate-400" />
                Payment Logic & Recovery
            </h3>
          </div>

          <div className="p-8 space-y-8">
              {/* Dunning / Smart Retries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <Repeat className="w-4 h-4 text-indigo-500" />
                          Dunning / Smart Retries
                      </label>
                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                          <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600 font-medium">Max Retry Attempts</span>
                                <input 
                                    type="number" 
                                    min={1} max={10}
                                    className="w-20 p-2 text-center bg-white border border-slate-200 rounded-lg font-bold text-sm"
                                    value={dunning.maxRetries}
                                    onChange={(e) => setDunning({...dunning, maxRetries: parseInt(e.target.value)})}
                                />
                          </div>
                          <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600 font-medium">Retry Interval (Days)</span>
                                <input 
                                    type="number" 
                                    min={1} max={14}
                                    className="w-20 p-2 text-center bg-white border border-slate-200 rounded-lg font-bold text-sm"
                                    value={dunning.retryInterval}
                                    onChange={(e) => setDunning({...dunning, retryInterval: parseInt(e.target.value)})}
                                />
                          </div>
                          <div className="flex items-center pt-2 mt-2 border-t border-slate-200">
                              <input 
                                id="smartRetries"
                                type="checkbox" 
                                className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                                checked={dunning.smartRetries}
                                onChange={(e) => setDunning({...dunning, smartRetries: e.target.checked})}
                              />
                              <label htmlFor="smartRetries" className="ml-3 flex flex-col cursor-pointer">
                                  <span className="text-sm font-bold text-slate-700 flex items-center gap-1">
                                      Use AI Smart Retries <Zap className="w-3 h-3 text-amber-500" />
                                  </span>
                                  <span className="text-xs text-slate-400">Optimize retry times based on card type and history.</span>
                              </label>
                          </div>
                      </div>
                  </div>

                  {/* Billing Cycle Rules */}
                  <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-indigo-500" />
                          Billing Cycle Rules
                      </label>
                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                          <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600 font-medium">Grace Period (Days)</span>
                                <input 
                                    type="number" 
                                    min={0} max={30}
                                    className="w-20 p-2 text-center bg-white border border-slate-200 rounded-lg font-bold text-sm"
                                    value={billingRules.gracePeriodDays}
                                    onChange={(e) => setBillingRules({...billingRules, gracePeriodDays: parseInt(e.target.value)})}
                                />
                          </div>
                          
                          <div className="space-y-2">
                              <span className="text-sm text-slate-600 font-medium">Billing Anchor</span>
                              <div className="flex gap-2">
                                  <button 
                                    onClick={() => setBillingRules({...billingRules, billingAnchor: 'anniversary'})}
                                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold border transition-colors ${
                                        billingRules.billingAnchor === 'anniversary' 
                                        ? 'bg-indigo-100 text-indigo-700 border-indigo-200' 
                                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                      Signup Anniversary
                                  </button>
                                  <button 
                                    onClick={() => setBillingRules({...billingRules, billingAnchor: 'first_of_month'})}
                                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold border transition-colors ${
                                        billingRules.billingAnchor === 'first_of_month' 
                                        ? 'bg-indigo-100 text-indigo-700 border-indigo-200' 
                                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                      1st of Month
                                  </button>
                              </div>
                          </div>

                          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                              <span>Prorations enabled</span>
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 rounded font-bold uppercase text-[10px]">Active</span>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
          
          {/* Footer Actions */}
          <div className="px-8 py-6 border-t border-slate-100 bg-slate-50/50 flex justify-end">
            <button 
                onClick={handleSave}
                className={`flex items-center px-8 py-3 rounded-xl text-sm font-bold shadow-lg transition-all transform active:scale-95 ${
                isSaved 
                    ? 'bg-emerald-500 text-white shadow-emerald-200' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                }`}
            >
                {isSaved ? (
                <>
                    <Check className="w-4 h-4 mr-2" /> Changes Saved
                </>
                ) : (
                'Save Configuration'
                )}
            </button>
          </div>
      </div>
    </div>
  );
};

export default BillingIntegration;