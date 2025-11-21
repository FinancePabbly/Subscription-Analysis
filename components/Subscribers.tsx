
import React, { useState, useMemo, useEffect } from 'react';
import { Subscriber, SubscriptionStatus, SubscriptionHistoryItem } from '../types';
import { MoreHorizontal, Mail, AlertCircle, CheckCircle, XCircle, Search, Filter, Sparkles, ArrowRight, User, Calendar, Box, Tag, Layers, X, Plus, Save, DollarSign, Loader2, Trash2, Edit2, Lock, Clock, TrendingUp, TrendingDown, CreditCard } from 'lucide-react';
import { generateDunningEmail, analyzeChurnRisk } from '../services/geminiService';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';

const Subscribers: React.FC = () => {
  const { user } = useAuth();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubscriber, setSelectedSubscriber] = useState<Subscriber | null>(null);
  const [emailDraft, setEmailDraft] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [riskAnalysis, setRiskAnalysis] = useState<string>('');
  
  const isAdmin = user?.role === 'admin';

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // History Modal State
  const [historySubscriber, setHistorySubscriber] = useState<Subscriber | null>(null);
  
  const [formData, setFormData] = useState<Partial<Subscriber>>({
    name: '',
    email: '',
    productName: '',
    planId: '',
    interval: 'monthly',
    status: SubscriptionStatus.ACTIVE,
    mrr: 0,
    currency: 'USD',
    joinDate: new Date().toISOString().split('T')[0]
  });

  // Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [timeFilter, setTimeFilter] = useState('all');
  const [planTypeFilter, setPlanTypeFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [planNameFilter, setPlanNameFilter] = useState('all');

  // Load data from DB
  useEffect(() => {
    const fetchData = async () => {
        try {
            const data = await db.getSubscribers();
            setSubscribers(data);
        } catch (e) {
            console.error("Failed to fetch subscribers", e);
        } finally {
            setLoading(false);
        }
    };
    fetchData();
  }, []);

  // Unique values for dropdowns
  const uniqueProducts = Array.from(new Set(subscribers.map(s => s.productName)));
  const uniquePlans = Array.from(new Set(subscribers.map(s => s.planId)));

  const filteredSubscribers = useMemo(() => {
    return subscribers.filter(sub => {
      // Text Search
      const matchesSearch = sub.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            sub.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Product Filter
      const matchesProduct = productFilter === 'all' || sub.productName === productFilter;

      // Plan Name Filter
      const matchesPlanName = planNameFilter === 'all' || sub.planId === planNameFilter;

      // Plan Type Filter
      const matchesPlanType = planTypeFilter === 'all' || sub.interval === planTypeFilter;

      // Time Period Filter (Join Date)
      let matchesTime = true;
      if (timeFilter !== 'all') {
        const joinDate = new Date(sub.joinDate);
        const now = new Date();
        if (timeFilter === 'last-30-days') {
           const thirtyDaysAgo = new Date();
           thirtyDaysAgo.setDate(now.getDate() - 30);
           matchesTime = joinDate >= thirtyDaysAgo;
        } else if (timeFilter === 'last-90-days') {
           const ninetyDaysAgo = new Date();
           ninetyDaysAgo.setDate(now.getDate() - 90);
           matchesTime = joinDate >= ninetyDaysAgo;
        } else if (timeFilter === 'this-year') {
           matchesTime = joinDate.getFullYear() === now.getFullYear();
        }
      }

      return matchesSearch && matchesProduct && matchesPlanName && matchesPlanType && matchesTime;
    });
  }, [subscribers, searchTerm, productFilter, planNameFilter, planTypeFilter, timeFilter]);

  const handleGenerateEmail = async (subscriber: Subscriber) => {
    if (!isAdmin) return;
    setSelectedSubscriber(subscriber);
    setIsGenerating(true);
    setEmailDraft('AI is analyzing payment history and drafting a personalized email...');
    const draft = await generateDunningEmail(subscriber);
    setEmailDraft(draft);
    setIsGenerating(false);
  };

  const handleAnalyzeRisk = async () => {
      if (!isAdmin) return;
      setIsGenerating(true);
      const analysis = await analyzeChurnRisk(filteredSubscribers);
      setRiskAnalysis(analysis);
      setIsGenerating(false);
  }

  const openAddModal = () => {
    if (!isAdmin) return;
    setIsEditMode(false);
    setEditingId(null);
    setFormData({
        name: '',
        email: '',
        productName: '',
        planId: '',
        interval: 'monthly',
        status: SubscriptionStatus.ACTIVE,
        mrr: 0,
        currency: 'USD',
        joinDate: new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const openEditModal = (sub: Subscriber) => {
    if (!isAdmin) return;
    setIsEditMode(true);
    setEditingId(sub.id);
    setFormData({ ...sub });
    setIsModalOpen(true);
  };

  const openHistoryModal = (sub: Subscriber) => {
      setHistorySubscriber(sub);
  };

  const handleDelete = async (id: string) => {
      if (!isAdmin) return;
      if (window.confirm("Are you sure you want to delete this subscriber? This cannot be undone.")) {
          await db.deleteSubscriber(id);
          setSubscribers(subscribers.filter(s => s.id !== id));
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isAdmin) return;
      
      const existingSub = isEditMode ? subscribers.find(s => s.id === editingId) : null;
      const now = new Date().toISOString().split('T')[0];

      const subData: Subscriber = {
          id: isEditMode && editingId ? editingId : Math.random().toString(36).substr(2, 9),
          name: formData.name || 'Unknown',
          email: formData.email || 'unknown@example.com',
          productName: formData.productName || 'Default Product',
          planId: formData.planId || 'Basic',
          interval: formData.interval as 'monthly' | 'yearly',
          status: formData.status as SubscriptionStatus,
          mrr: Number(formData.mrr) || 0,
          currency: formData.currency as 'USD' | 'INR',
          joinDate: formData.joinDate || now,
          lastPaymentDate: formData.lastPaymentDate || '-',
          nextPaymentDate: formData.nextPaymentDate || '-',
          history: existingSub?.history || []
      };

      // Auto-generate history if editing
      if (isEditMode && existingSub) {
          const newHistory: SubscriptionHistoryItem[] = [...(subData.history || [])];
          
          if (existingSub.planId !== subData.planId) {
              const type = subData.mrr > existingSub.mrr ? 'upgrade' : 'downgrade';
              newHistory.push({
                  id: Math.random().toString(36).substr(2, 9),
                  date: now,
                  type: type,
                  description: `Changed plan from ${existingSub.planId} to ${subData.planId}`,
                  amount: subData.mrr
              });
          }
          
          if (existingSub.status !== subData.status) {
              newHistory.push({
                  id: Math.random().toString(36).substr(2, 9),
                  date: now,
                  type: 'status_change',
                  description: `Status changed from ${existingSub.status} to ${subData.status}`
              });
          }

          if (existingSub.mrr !== subData.mrr && existingSub.planId === subData.planId) {
               newHistory.push({
                  id: Math.random().toString(36).substr(2, 9),
                  date: now,
                  type: 'manual_update',
                  description: `MRR adjusted manually from ${existingSub.mrr} to ${subData.mrr}`,
                  amount: subData.mrr
              });
          }

          subData.history = newHistory;
          await db.updateSubscriber(subData);
          setSubscribers(subscribers.map(s => s.id === subData.id ? subData : s));
      } else {
          // New Subscriber History
          subData.history = [{
              id: Math.random().toString(36).substr(2, 9),
              date: subData.joinDate,
              type: 'signup',
              description: `Signed up for ${subData.planId}`,
              amount: subData.mrr
          }];
          await db.addSubscriber(subData);
          setSubscribers([subData, ...subscribers]);
      }
      
      setIsModalOpen(false);
  };

  const getStatusStyles = (status: SubscriptionStatus) => {
    switch (status) {
      case SubscriptionStatus.ACTIVE: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case SubscriptionStatus.PAST_DUE: return 'bg-rose-100 text-rose-700 border-rose-200';
      case SubscriptionStatus.CANCELED: return 'bg-slate-100 text-slate-600 border-slate-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
      return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
          style: 'currency',
          currency: currency,
      }).format(amount);
  }

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const clearFilters = () => {
      setTimeFilter('all');
      setPlanTypeFilter('all');
      setProductFilter('all');
      setPlanNameFilter('all');
      setSearchTerm('');
  };

  const activeFilterCount = [
      timeFilter !== 'all', 
      planTypeFilter !== 'all', 
      productFilter !== 'all', 
      planNameFilter !== 'all'
  ].filter(Boolean).length;

  // Helper for History Icon
  const getHistoryIcon = (type: string) => {
      switch(type) {
          case 'signup': return <User className="w-4 h-4 text-indigo-600" />;
          case 'upgrade': return <TrendingUp className="w-4 h-4 text-emerald-600" />;
          case 'downgrade': return <TrendingDown className="w-4 h-4 text-orange-600" />;
          case 'payment_failure': return <AlertCircle className="w-4 h-4 text-rose-600" />;
          case 'cancellation': return <XCircle className="w-4 h-4 text-rose-600" />;
          case 'renewal': return <CheckCircle className="w-4 h-4 text-emerald-600" />;
          default: return <Clock className="w-4 h-4 text-slate-600" />;
      }
  }

  if (loading) {
      return <div className="h-96 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Subscriber Base</h1>
           <p className="text-slate-500 mt-1 font-medium">Manage relationships and monitor payment health</p>
        </div>
        <div className="flex gap-3">
            {isAdmin ? (
                <>
                    <button 
                        onClick={handleAnalyzeRisk}
                        className="px-5 py-2.5 bg-white border border-slate-200 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-50 transition-all shadow-sm hover:shadow-md flex items-center gap-2"
                    >
                        <Sparkles className="w-4 h-4" />
                        Analyze Risk
                    </button>
                    <button 
                        onClick={openAddModal}
                        className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Add Customer
                    </button>
                </>
            ) : (
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl text-slate-500 text-xs font-bold">
                    <Lock className="w-3 h-3" />
                    Read Only View
                </div>
            )}
        </div>
      </div>

      {riskAnalysis && (
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 p-6 rounded-2xl shadow-sm animate-fade-in relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-200 opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="flex items-start gap-4 relative z-10">
                 <div className="p-2 bg-orange-100 rounded-lg text-orange-600 mt-1">
                     <AlertCircle className="w-5 h-5" />
                 </div>
                 <div>
                     <h4 className="text-orange-900 font-bold mb-1">AI Risk Assessment</h4>
                     <p className="text-orange-800 text-sm leading-relaxed">{riskAnalysis}</p>
                 </div>
              </div>
          </div>
      )}

      <div className="space-y-4">
        {/* Search Bar Area */}
        <div className="bg-white p-2 rounded-2xl shadow-soft border border-slate-100 flex gap-2">
            <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
                type="text" 
                placeholder="Search customers by name, email..." 
                className="w-full pl-12 pr-4 py-3 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-slate-50 transition-colors font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            </div>
            <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`px-6 py-3 font-semibold rounded-xl transition-colors flex items-center gap-2 border ${
                    showFilters || activeFilterCount > 0 
                    ? 'bg-indigo-50 text-indigo-600 border-indigo-200' 
                    : 'bg-slate-50 text-slate-600 border-transparent hover:bg-slate-100'
                }`}
            >
            <Filter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
                <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-full ml-1">
                    {activeFilterCount}
                </span>
            )}
            </button>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
            <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 animate-slide-down">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                        <Filter className="w-4 h-4 text-indigo-500" />
                        Advanced Filters
                    </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Time Period Filter */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> Time Period (Joined)
                        </label>
                        <select 
                            value={timeFilter}
                            onChange={(e) => setTimeFilter(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer hover:bg-slate-50 transition-colors"
                        >
                            <option value="all">All Time</option>
                            <option value="last-30-days">Last 30 Days</option>
                            <option value="last-90-days">Last 90 Days</option>
                            <option value="this-year">This Year</option>
                        </select>
                    </div>

                    {/* Product Filter */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                            <Box className="w-3.5 h-3.5" /> Product Name
                        </label>
                        <select 
                            value={productFilter}
                            onChange={(e) => setProductFilter(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer hover:bg-slate-50 transition-colors"
                        >
                            <option value="all">All Products</option>
                            {uniqueProducts.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>

                    {/* Plan Name Filter */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                            <Tag className="w-3.5 h-3.5" /> Plan Name
                        </label>
                        <select 
                            value={planNameFilter}
                            onChange={(e) => setPlanNameFilter(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer hover:bg-slate-50 transition-colors"
                        >
                            <option value="all">All Plans</option>
                            {uniquePlans.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>

                    {/* Plan Type Filter */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5" /> Plan Type
                        </label>
                        <select 
                            value={planTypeFilter}
                            onChange={(e) => setPlanTypeFilter(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer hover:bg-slate-50 transition-colors"
                        >
                            <option value="all">Any Interval</option>
                            <option value="monthly">Monthly</option>
                            <option value="yearly">Yearly</option>
                        </select>
                    </div>
                </div>
            </div>
        )}

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 animate-fade-in">
                <span className="text-xs font-bold text-slate-400 uppercase mr-1">Active Filters:</span>
                
                {timeFilter !== 'all' && (
                    <button onClick={() => setTimeFilter('all')} className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-xs font-bold hover:bg-indigo-100 transition-colors group">
                        <span>Time: {timeFilter.replace(/-/g, ' ')}</span>
                        <X className="w-3 h-3 text-indigo-400 group-hover:text-indigo-600" />
                    </button>
                )}

                {productFilter !== 'all' && (
                    <button onClick={() => setProductFilter('all')} className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-xs font-bold hover:bg-indigo-100 transition-colors group">
                         <span>Product: {productFilter}</span>
                         <X className="w-3 h-3 text-indigo-400 group-hover:text-indigo-600" />
                    </button>
                )}

                {planNameFilter !== 'all' && (
                    <button onClick={() => setPlanNameFilter('all')} className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-xs font-bold hover:bg-indigo-100 transition-colors group">
                        <span>Plan: {planNameFilter}</span>
                        <X className="w-3 h-3 text-indigo-400 group-hover:text-indigo-600" />
                    </button>
                )}

                {planTypeFilter !== 'all' && (
                    <button onClick={() => setPlanTypeFilter('all')} className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-xs font-bold hover:bg-indigo-100 transition-colors group">
                        <span>Type: {planTypeFilter}</span>
                        <X className="w-3 h-3 text-indigo-400 group-hover:text-indigo-600" />
                    </button>
                )}

                <button onClick={clearFilters} className="text-xs text-slate-500 hover:text-rose-600 font-bold ml-2 transition-colors">
                    Clear All
                </button>
            </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Product / Plan</th>
              <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">MRR</th>
              <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredSubscribers.length === 0 ? (
                <tr>
                    <td colSpan={5} className="px-8 py-10 text-center text-slate-400 font-medium">
                        No subscribers match your filters.
                    </td>
                </tr>
            ) : filteredSubscribers.map((sub) => (
              <tr key={sub.id} className="hover:bg-indigo-50/30 transition-colors group">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-600 flex items-center justify-center text-xs font-bold shadow-sm border border-indigo-50">
                        {getInitials(sub.name)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">{sub.name}</p>
                      <p className="text-xs text-slate-400 font-medium">{sub.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                   <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-700">{sub.productName}</span>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs font-medium text-slate-500">{sub.planId}</span>
                            <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase">
                                {sub.interval}
                            </span>
                        </div>
                   </div>
                </td>
                <td className="px-6 py-5">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyles(sub.status)}`}>
                    {sub.status === SubscriptionStatus.ACTIVE && <CheckCircle className="w-3 h-3 mr-1.5" />}
                    {sub.status === SubscriptionStatus.PAST_DUE && <AlertCircle className="w-3 h-3 mr-1.5" />}
                    {sub.status === SubscriptionStatus.CANCELED && <XCircle className="w-3 h-3 mr-1.5" />}
                    {sub.status}
                  </span>
                </td>
                <td className="px-6 py-5 font-mono font-medium text-slate-600">
                  {formatCurrency(sub.mrr, sub.currency)}
                </td>
                <td className="px-8 py-5 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={() => openHistoryModal(sub)}
                        className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 rounded-lg transition-colors shadow-sm"
                        title="View History"
                    >
                        <Clock className="w-4 h-4" />
                    </button>
                    {isAdmin ? (
                        <>
                            {sub.status === SubscriptionStatus.PAST_DUE && (
                            <button 
                                onClick={() => handleGenerateEmail(sub)}
                                className="p-2 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shadow-sm"
                                title="Generate Dunning Email"
                            >
                                <Mail className="w-4 h-4" />
                            </button>
                            )}
                            <button 
                                onClick={() => openEditModal(sub)}
                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 rounded-lg transition-colors shadow-sm"
                                title="Edit Subscriber"
                            >
                            <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                                onClick={() => handleDelete(sub.id)}
                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 rounded-lg transition-colors shadow-sm"
                                title="Delete Subscriber"
                            >
                            <Trash2 className="w-4 h-4" />
                            </button>
                        </>
                    ) : (
                        <span className="text-xs text-slate-400 italic">Read Only</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Manual Entry / Edit Modal */}
      {isModalOpen && isAdmin && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center z-[60] p-4 transition-all">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl flex flex-col animate-scale-in overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                            <User className="w-5 h-5" />
                        </div>
                        {isEditMode ? 'Edit Customer' : 'Add New Customer'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[70vh] space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                            <input required type="text" className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all" 
                                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="John Doe" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                            <input required type="email" className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all" 
                                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="john@example.com" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Product Name</label>
                            <input required type="text" className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all" 
                                value={formData.productName} onChange={e => setFormData({...formData, productName: e.target.value})} placeholder="e.g. SubPulse Core" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Plan Name</label>
                            <input required type="text" className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all" 
                                value={formData.planId} onChange={e => setFormData({...formData, planId: e.target.value})} placeholder="e.g. Pro Plan" />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Interval</label>
                            <select className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none"
                                value={formData.interval} onChange={e => setFormData({...formData, interval: e.target.value as 'monthly' | 'yearly'})}>
                                <option value="monthly">Monthly</option>
                                <option value="yearly">Yearly</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                            <select className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none"
                                value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as SubscriptionStatus})}>
                                <option value={SubscriptionStatus.ACTIVE}>Active</option>
                                <option value={SubscriptionStatus.PAST_DUE}>Past Due</option>
                                <option value={SubscriptionStatus.TRIAL}>Trial</option>
                                <option value={SubscriptionStatus.CANCELED}>Canceled</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Join Date</label>
                            <input type="date" className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none"
                                value={formData.joinDate} onChange={e => setFormData({...formData, joinDate: e.target.value})} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Currency</label>
                            <div className="flex bg-white rounded-lg border border-slate-200 p-1">
                                <button type="button" onClick={() => setFormData({...formData, currency: 'USD'})} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${formData.currency === 'USD' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>USD</button>
                                <button type="button" onClick={() => setFormData({...formData, currency: 'INR'})} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${formData.currency === 'INR' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>INR</button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">MRR Amount</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                                    {formData.currency === 'USD' ? '$' : '₹'}
                                </span>
                                <input required type="number" className="w-full pl-8 pr-3 py-3 rounded-xl bg-white border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all" 
                                    value={formData.mrr} onChange={e => setFormData({...formData, mrr: Number(e.target.value)})} placeholder="0.00" />
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                        <button type="submit" className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-transform active:scale-95 flex items-center gap-2">
                            <Save className="w-4 h-4" /> {isEditMode ? 'Update' : 'Save'} Customer
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Subscription History Modal */}
      {historySubscriber && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center z-[60] p-4 transition-all">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg flex flex-col animate-scale-in overflow-hidden max-h-[80vh]">
             <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                        <Clock className="w-5 h-5" />
                    </div>
                    Subscription History
                </h3>
                <button onClick={() => setHistorySubscriber(null)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                    <X className="w-6 h-6" />
                </button>
             </div>
             <div className="p-6 overflow-y-auto">
                 <div className="mb-6">
                     <h4 className="font-bold text-slate-800">{historySubscriber.name}</h4>
                     <p className="text-sm text-slate-500">{historySubscriber.email}</p>
                 </div>
                 
                 <div className="relative pl-4 border-l-2 border-slate-100 space-y-8">
                    {(historySubscriber.history || []).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((event, idx) => (
                        <div key={event.id || idx} className="relative">
                            <div className="absolute -left-[21px] top-1 p-1 bg-white border border-slate-100 rounded-full shadow-sm">
                                {getHistoryIcon(event.type)}
                            </div>
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-sm transition-all">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-xs font-bold text-slate-500 uppercase">{event.type.replace('_', ' ')}</span>
                                    <span className="text-xs text-slate-400 font-mono">{event.date}</span>
                                </div>
                                <p className="text-sm font-medium text-slate-800">{event.description}</p>
                                {event.amount && (
                                    <p className="mt-2 text-sm font-bold text-slate-600">
                                        Amount: {formatCurrency(event.amount, historySubscriber.currency)}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                    {(!historySubscriber.history || historySubscriber.history.length === 0) && (
                         <div className="text-center text-slate-400 italic py-4">No history available for this subscriber.</div>
                    )}
                 </div>
             </div>
          </div>
        </div>
      )}

      {/* Email Drawer */}
      {selectedSubscriber && isAdmin && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center z-[60] p-4 transition-all">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col animate-scale-in">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                    <Mail className="w-5 h-5" />
                 </div>
                 <div>
                    <h3 className="text-lg font-bold text-slate-900">Draft Dunning Email</h3>
                    <p className="text-xs text-slate-500">To: {selectedSubscriber.email}</p>
                 </div>
              </div>
              <button onClick={() => setSelectedSubscriber(null)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-8 overflow-y-auto">
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 mb-6 flex gap-3">
                <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <p className="text-sm text-indigo-800 font-medium">
                    Gemini AI has generated this draft based on the user's <strong>{selectedSubscriber.planId}</strong> subscription and outstanding debt of <strong>{formatCurrency(selectedSubscriber.mrr, selectedSubscriber.currency)}</strong>.
                </p>
              </div>
              
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Message Body</label>
                <div className="relative">
                    <textarea 
                    className="w-full h-64 p-6 bg-slate-50 border-2 border-slate-100 rounded-xl text-sm text-slate-700 font-medium leading-relaxed focus:ring-4 focus:ring-indigo-100 focus:border-indigo-300 transition-all resize-none focus:outline-none focus:bg-white"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    disabled={isGenerating}
                    />
                    {isGenerating && (
                        <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center rounded-xl">
                            <div className="flex items-center gap-2 text-indigo-600 font-bold">
                                <Sparkles className="w-5 h-5 animate-spin" />
                                Generating...
                            </div>
                        </div>
                    )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedSubscriber(null)}
                className="px-6 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors"
              >
                Discard
              </button>
              <button 
                className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
                onClick={() => {
                    alert("Email sent via Integration API!");
                    setSelectedSubscriber(null);
                }}
              >
                <Mail className="w-4 h-4" />
                Send Email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscribers;
