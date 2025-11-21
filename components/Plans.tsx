import React, { useState, useEffect } from 'react';
import { Plan } from '../types';
import { Check, Edit2, Plus, Star, X, Save, CreditCard, Loader2, Trash2, Lock } from 'lucide-react';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';

const EXCHANGE_RATE_INR = 83.5;

const Plans: React.FC = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  
  const isAdmin = user?.role === 'admin';

  // Modal & Edit State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Plan>>({
      name: '',
      price: 0,
      currency: 'USD',
      interval: 'monthly',
      features: []
  });
  const [featuresText, setFeaturesText] = useState('');

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const data = await db.getPlans();
        setPlans(data);
      } catch (error) {
        console.error("Error fetching plans", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const formatPrice = (price: number) => {
      if (currency === 'INR') {
          const inrPrice = Math.round((price * EXCHANGE_RATE_INR) / 100) * 100 - 1; 
          return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(inrPrice);
      }
      return `$${price}`;
  };

  const openAddModal = () => {
      if (!isAdmin) return;
      setIsEditMode(false);
      setEditingId(null);
      setFormData({ name: '', price: 0, currency: 'USD', interval: 'monthly', features: [] });
      setFeaturesText('');
      setIsModalOpen(true);
  };

  const openEditModal = (plan: Plan) => {
      if (!isAdmin) return;
      setIsEditMode(true);
      setEditingId(plan.id);
      setFormData({ ...plan });
      setFeaturesText(plan.features.join('\n'));
      setIsModalOpen(true);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
      if (!isAdmin) return;
      e.stopPropagation(); // Prevent triggering edit
      if (window.confirm("Are you sure you want to delete this plan?")) {
          await db.deletePlan(id);
          setPlans(plans.filter(p => p.id !== id));
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isAdmin) return;
      const planData: Plan = {
          id: isEditMode && editingId ? editingId : Math.random().toString(36).substr(2, 9),
          name: formData.name || 'New Plan',
          price: Number(formData.price) || 0,
          currency: formData.currency || 'USD',
          interval: formData.interval as 'monthly' | 'yearly',
          features: featuresText.split('\n').filter(f => f.trim() !== '')
      };
      
      if (isEditMode) {
          await db.updatePlan(planData);
          setPlans(plans.map(p => p.id === planData.id ? planData : p));
      } else {
          await db.addPlan(planData);
          setPlans([...plans, planData]);
      }

      setIsModalOpen(false);
  };

  if (loading) {
      return <div className="h-96 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Plans & Pricing</h1>
          <p className="text-slate-500 mt-1 font-medium">Configure revenue models and product tiers</p>
        </div>
        
        <div className="flex items-center gap-4">
             {/* Currency Toggle */}
            <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm flex items-center">
                <button 
                    onClick={() => setCurrency('USD')}
                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${currency === 'USD' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                >
                    USD
                </button>
                <button 
                    onClick={() => setCurrency('INR')}
                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${currency === 'INR' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                >
                    INR
                </button>
            </div>
            {isAdmin ? (
                <button 
                    onClick={openAddModal}
                    className="flex items-center px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors text-sm font-bold shadow-lg shadow-indigo-200"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Plan
                </button>
            ) : (
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl text-slate-500 text-xs font-bold">
                    <Lock className="w-3 h-3" /> Read Only
                </div>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {plans.map((plan) => {
          const isPopular = plan.name.toLowerCase().includes('pro') || plan.name.toLowerCase().includes('enterprise');
          return (
            <div 
                key={plan.id} 
                className={`relative bg-white rounded-3xl transition-all duration-300 flex flex-col ${
                    isPopular 
                    ? 'shadow-2xl shadow-indigo-500/10 border-2 border-indigo-600 scale-105 z-10' 
                    : 'shadow-soft border border-slate-100 hover:shadow-xl hover:-translate-y-1'
                }`}
            >
              {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg">
                      Most Popular
                  </div>
              )}

              {/* Management Controls - Admin Only */}
              {isAdmin && (
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 hover:opacity-100 transition-opacity group-hover:opacity-100">
                    <button onClick={(e) => handleDelete(plan.id, e)} className="p-2 bg-white text-slate-400 hover:text-rose-500 rounded-lg shadow-sm border border-slate-100 transition-colors">
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
              )}
              
              <div className="p-8 border-b border-slate-50">
                <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                <div className="flex items-baseline">
                  <span className="text-4xl font-extrabold text-slate-900 tracking-tight">{formatPrice(plan.price)}</span>
                  <span className="text-slate-400 font-medium ml-2">/{plan.interval}</span>
                </div>
                <p className="text-sm text-slate-500 mt-4 font-medium">
                    Perfect for growing businesses needing more power.
                </p>
              </div>
              
              <div className="p-8 flex-1 bg-slate-50/50">
                <ul className="space-y-4">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start text-sm text-slate-700 font-medium">
                      <div className={`p-1 rounded-full mr-3 shrink-0 ${isPopular ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'}`}>
                        <Check className="w-3 h-3" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-8 pt-0 bg-slate-50/50 rounded-b-3xl">
                {isAdmin ? (
                    <button 
                        onClick={() => openEditModal(plan)}
                        className={`w-full py-3.5 rounded-xl text-sm font-bold transition-all shadow-sm flex items-center justify-center gap-2 ${
                        isPopular 
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200' 
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}>
                    <Edit2 className="w-4 h-4" /> Edit Configuration
                    </button>
                ) : (
                    <button disabled className="w-full py-3.5 rounded-xl text-sm font-bold bg-slate-100 text-slate-400 cursor-not-allowed flex items-center justify-center gap-2">
                        <Lock className="w-3 h-3" /> Admin Only
                    </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create/Edit Plan Modal */}
      {isModalOpen && isAdmin && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center z-[60] p-4 transition-all">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg flex flex-col animate-scale-in">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                            <CreditCard className="w-5 h-5" />
                        </div>
                        {isEditMode ? 'Edit Plan' : 'Create New Plan'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Plan Name</label>
                        <input required type="text" className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none" 
                            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Ultimate Tier" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Price</label>
                            <input required type="number" className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none" 
                                value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} placeholder="99" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Currency</label>
                             <div className="flex bg-slate-50 rounded-lg border border-slate-200 p-1">
                                <button type="button" onClick={() => setFormData({...formData, currency: 'USD'})} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${formData.currency === 'USD' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>USD</button>
                                <button type="button" onClick={() => setFormData({...formData, currency: 'INR'})} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${formData.currency === 'INR' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>INR</button>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Billing Interval</label>
                        <select className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none"
                            value={formData.interval} onChange={e => setFormData({...formData, interval: e.target.value as 'monthly' | 'yearly'})}>
                            <option value="monthly">Monthly</option>
                            <option value="yearly">Yearly</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Features (One per line)</label>
                        <textarea 
                            className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none resize-none h-24"
                            value={featuresText} 
                            onChange={e => setFeaturesText(e.target.value)} 
                            placeholder="Unlimited Users&#10;24/7 Support&#10;Advanced Security"
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                        <button type="submit" className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-transform active:scale-95 flex items-center gap-2">
                            <Save className="w-4 h-4" /> {isEditMode ? 'Update' : 'Save'} Plan
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default Plans;