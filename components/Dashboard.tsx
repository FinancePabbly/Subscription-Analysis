
import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, Users, UserMinus, Sparkles, IndianRupee, Calendar, TrendingUp, Loader2, Edit3, Plus, X, ArrowLeft, ArrowRight, GripHorizontal, Check, ArrowUp, ArrowDown, BarChart3, Wallet } from 'lucide-react';
import StatCard from './StatCard';
import { generateBusinessInsights } from '../services/geminiService';
import { RevenueData, Subscriber, SubscriptionStatus, WidgetDef } from '../types';
import { db } from '../services/db';

const EXCHANGE_RATE_INR = 83.5; 

// --- Widget Definitions ---
const WIDGET_REGISTRY: Record<string, WidgetDef> = {
    ai_insights: { id: 'ai_insights', type: 'insight', colSpan: 3, label: 'AI Business Insights' },
    stat_mrr: { id: 'stat_mrr', type: 'stat', colSpan: 1, label: 'MRR Statistic' },
    stat_active: { id: 'stat_active', type: 'stat', colSpan: 1, label: 'Active Subscribers' },
    stat_churn: { id: 'stat_churn', type: 'stat', colSpan: 1, label: 'Churn Rate' },
    stat_arpu: { id: 'stat_arpu', type: 'stat', colSpan: 1, label: 'ARPU (Avg Revenue/User)' },
    stat_ltv: { id: 'stat_ltv', type: 'stat', colSpan: 1, label: 'Lifetime Value (Est.)' },
    chart_revenue: { id: 'chart_revenue', type: 'chart', colSpan: 3, label: 'Revenue Growth Chart' },
};

const Dashboard: React.FC = () => {
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  const [insight, setInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState<boolean>(false);
  const [loadingData, setLoadingData] = useState(true);
  
  // Customization State
  const [activeWidgets, setActiveWidgets] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [showWidgetDrawer, setShowWidgetDrawer] = useState(false);
  
  // Database State
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  useEffect(() => {
    const fetchData = async () => {
        try {
            const [subs, settings] = await Promise.all([
                db.getSubscribers(),
                db.getSettings()
            ]);
            setSubscribers(subs);
            if (settings && settings.dashboardLayout) {
                setActiveWidgets(settings.dashboardLayout);
            } else {
                // Fallback default
                setActiveWidgets(['ai_insights', 'stat_mrr', 'stat_active', 'stat_churn', 'chart_revenue']);
            }
        } catch (e) {
            console.error("Failed to fetch dashboard data", e);
        } finally {
            setLoadingData(false);
        }
    };
    fetchData();
  }, []);

  // Dynamic Metrics Calculations
  const metrics = useMemo(() => {
      const activeSubs = subscribers.filter(s => s.status === SubscriptionStatus.ACTIVE || s.status === SubscriptionStatus.PAST_DUE);
      const activeCount = activeSubs.length;
      
      let totalMrrUSD = 0;
      activeSubs.forEach(sub => {
          let amount = sub.mrr;
          if (sub.currency === 'INR') amount = sub.mrr / EXCHANGE_RATE_INR;
          if (sub.interval === 'yearly') amount = amount / 12;
          totalMrrUSD += amount;
      });

      const churnedSubs = subscribers.filter(s => s.status === SubscriptionStatus.CANCELED);
      const churnRate = subscribers.length > 0 ? (churnedSubs.length / subscribers.length) * 100 : 0;

      // ARPU
      const arpuUSD = activeCount > 0 ? totalMrrUSD / activeCount : 0;
      
      // Simple LTV Estimation: ARPU / Churn Rate (if churn is 0, assume 5% for calculation safety)
      const safeChurn = churnRate === 0 ? 0.05 : churnRate / 100;
      const ltvUSD = safeChurn > 0 ? arpuUSD / safeChurn : 0;

      return {
          mrrUSD: totalMrrUSD,
          activeCount,
          churnRate: parseFloat(churnRate.toFixed(1)),
          arpuUSD,
          ltvUSD
      };
  }, [subscribers]);

  const currentDisplayMrr = currency === 'INR' ? metrics.mrrUSD * EXCHANGE_RATE_INR : metrics.mrrUSD;

  // Formatting Helper
  const formatMoney = (amount: number) => {
      return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
        style: 'currency',
        currency: currency,
        maximumFractionDigits: 0
      }).format(amount);
  };

  // Chart Data Generation
  const chartData = useMemo(() => {
      const baseMRR = metrics.mrrUSD;
      const data = [];
      for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setMonth(date.getMonth() - i);
          const month = date.toLocaleString('default', { month: 'short' });
          const variance = 1 - (i * 0.05); 
          const mrr = Math.max(0, Math.round(baseMRR * variance * (currency === 'INR' ? EXCHANGE_RATE_INR : 1)));
          data.push({ date: month, revenue: mrr, churn: 0 });
      }
      return data;
  }, [metrics.mrrUSD, currency]);

  // AI Insights
  const fetchInsights = async () => {
    if (!subscribers.length) return;
    setLoadingInsight(true);
    const result = await generateBusinessInsights(chartData, currentDisplayMrr, metrics.churnRate, currency);
    setInsight(result);
    setLoadingInsight(false);
  };

  useEffect(() => {
    if (subscribers.length > 0 && activeWidgets.includes('ai_insights')) {
        fetchInsights();
    }
  }, [currency, subscribers.length, activeWidgets]);

  // --- Customization Handlers ---
  const saveLayout = async () => {
      await db.saveSettings({ dashboardLayout: activeWidgets });
      setIsEditing(false);
      setShowWidgetDrawer(false);
  };

  const moveWidget = (index: number, direction: 'left' | 'right') => {
      const newLayout = [...activeWidgets];
      const targetIndex = direction === 'left' ? index - 1 : index + 1;
      if (targetIndex >= 0 && targetIndex < newLayout.length) {
          [newLayout[index], newLayout[targetIndex]] = [newLayout[targetIndex], newLayout[index]];
          setActiveWidgets(newLayout);
      }
  };

  const toggleWidget = (widgetId: string) => {
      if (activeWidgets.includes(widgetId)) {
          setActiveWidgets(activeWidgets.filter(id => id !== widgetId));
      } else {
          setActiveWidgets([...activeWidgets, widgetId]);
      }
  };

  const removeWidget = (widgetId: string) => {
       setActiveWidgets(activeWidgets.filter(id => id !== widgetId));
  };


  // --- Component Renderers ---

  const renderInsightWidget = () => (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 text-white shadow-xl shadow-indigo-200 h-full flex flex-col justify-center">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-purple-400 opacity-20 rounded-full blur-2xl"></div>
        
        <div className="relative z-10 p-8 md:p-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex-1">
                  <div className="flex items-center gap-2 mb-4">
                      <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                          <Sparkles className="w-5 h-5 text-yellow-300" />
                      </div>
                      <h2 className="text-lg font-bold tracking-wide uppercase opacity-90">Gemini AI Intelligence</h2>
                  </div>
                  <p className="text-lg md:text-xl leading-relaxed font-medium text-indigo-50 opacity-95 max-w-3xl">
                    {insight || "Analyzing your live database to provide actionable strategic insights..."}
                  </p>
              </div>
              <button 
                onClick={fetchInsights}
                disabled={loadingInsight || isEditing}
                className="shrink-0 px-6 py-3 bg-white text-indigo-700 font-bold rounded-xl shadow-lg hover:bg-indigo-50 transition-colors disabled:opacity-70 flex items-center gap-2"
              >
                {loadingInsight ? <Sparkles className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
                {loadingInsight ? 'Processing...' : 'Refresh Insights'}
              </button>
          </div>
        </div>
      </div>
  );

  const renderStatWidget = (id: string) => {
      let props = { label: '', value: '', trend: 0, icon: DollarSign, trendLabel: 'vs last month' };
      
      switch(id) {
          case 'stat_mrr':
              props = { label: 'Monthly Recurring Revenue', value: formatMoney(currency === 'INR' ? metrics.mrrUSD * EXCHANGE_RATE_INR : metrics.mrrUSD), trend: 12.5, icon: currency === 'INR' ? IndianRupee : DollarSign, trendLabel: 'vs last month' };
              break;
          case 'stat_active':
              props = { label: 'Active Subscribers', value: metrics.activeCount.toString(), trend: 8.2, icon: Users, trendLabel: 'vs last month' };
              break;
          case 'stat_churn':
              props = { label: 'Churn Rate', value: `${metrics.churnRate}%`, trend: -1.1, icon: UserMinus, trendLabel: 'current rate' };
              break;
          case 'stat_arpu':
              props = { label: 'Avg Revenue / User', value: formatMoney(currency === 'INR' ? metrics.arpuUSD * EXCHANGE_RATE_INR : metrics.arpuUSD), trend: 4.3, icon: Wallet, trendLabel: 'vs last month' };
              break;
          case 'stat_ltv':
               props = { label: 'Est. Lifetime Value', value: formatMoney(currency === 'INR' ? metrics.ltvUSD * EXCHANGE_RATE_INR : metrics.ltvUSD), trend: 2.1, icon: BarChart3, trendLabel: 'rolling avg' };
               break;
      }

      return <StatCard {...props} />;
  };

  const renderChartWidget = () => {
      const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
          return (
            <div className="bg-slate-900 text-white p-4 rounded-xl shadow-xl border border-slate-800">
              <p className="text-sm font-medium mb-2 opacity-70">{label} Revenue</p>
              <p className="text-lg font-bold text-indigo-300">
                {new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
                  style: 'currency',
                  currency: currency,
                }).format(payload[0].value)}
              </p>
            </div>
          );
        }
        return null;
      };

      return (
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-soft h-full">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h3 className="text-xl font-bold text-slate-900">Revenue Growth</h3>
                    <p className="text-sm text-slate-500">6-month trend analysis</p>
                </div>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full">Monthly</span>
                </div>
            </div>
            
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} dy={10} />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} 
                    tickFormatter={(value) => currency === 'INR' ? `₹${(value/1000).toFixed(0)}k` : `$${value}`} 
                    dx={-10}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#6366f1', strokeWidth: 2, strokeDasharray: '5 5' }} />
                  <Area type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={4} fillOpacity={1} fill="url(#colorRevenue)" activeDot={{ r: 8, strokeWidth: 0, fill: '#4338ca' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
        </div>
      );
  };

  if (loadingData) {
      return <div className="h-96 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
  }

  return (
    <div className="space-y-8 animate-fade-in pb-20 relative">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <div className="flex items-center mt-2 text-slate-500 text-sm font-medium">
             <Calendar className="w-4 h-4 mr-2" />
             <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-white p-1.5 rounded-xl shadow-sm border border-slate-200">
           {/* Edit Toggle */}
           <button
             onClick={() => isEditing ? saveLayout() : setIsEditing(true)}
             className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${
                 isEditing 
                 ? 'bg-indigo-600 text-white shadow-md' 
                 : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
             }`}
           >
              {isEditing ? <Check className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              {isEditing ? 'Done' : 'Customize'}
           </button>
           <div className="w-px h-6 bg-slate-200 mx-1"></div>
           <div className="flex relative bg-slate-100 rounded-lg p-1">
              <button 
                onClick={() => setCurrency('USD')}
                className={`relative z-10 px-4 py-1.5 rounded-md text-sm font-bold transition-all duration-200 ${
                    currency === 'USD' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                USD
              </button>
              <button 
                onClick={() => setCurrency('INR')}
                className={`relative z-10 px-4 py-1.5 rounded-md text-sm font-bold transition-all duration-200 ${
                    currency === 'INR' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                INR
              </button>
           </div>
        </div>
      </div>

      {/* Widget Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activeWidgets.map((widgetId, index) => {
              const def = WIDGET_REGISTRY[widgetId];
              if (!def) return null;

              // Grid Span Classes
              let colSpanClass = 'md:col-span-1';
              if (def.colSpan === 2) colSpanClass = 'md:col-span-2';
              if (def.colSpan === 3) colSpanClass = 'md:col-span-3';

              return (
                  <div key={widgetId} className={`${colSpanClass} relative group animate-fade-in`}>
                      {/* Content */}
                      <div className={`h-full transition-all duration-300 ${isEditing ? 'scale-[0.98] opacity-90 ring-2 ring-dashed ring-indigo-300 rounded-3xl pointer-events-none select-none' : ''}`}>
                          {def.type === 'insight' && renderInsightWidget()}
                          {def.type === 'stat' && renderStatWidget(widgetId)}
                          {def.type === 'chart' && renderChartWidget()}
                      </div>

                      {/* Edit Controls Overlay */}
                      {isEditing && (
                          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/5 rounded-3xl backdrop-blur-[1px]">
                             <div className="flex items-center gap-2 bg-white p-2 rounded-full shadow-lg border border-slate-100 mb-2">
                                 <button 
                                    onClick={() => moveWidget(index, 'left')} 
                                    disabled={index === 0}
                                    className="p-2 hover:bg-slate-100 rounded-full disabled:opacity-30 text-slate-600"
                                 >
                                     <ArrowLeft className="w-5 h-5" />
                                 </button>
                                 <GripHorizontal className="w-5 h-5 text-slate-400 cursor-move" />
                                 <button 
                                    onClick={() => moveWidget(index, 'right')} 
                                    disabled={index === activeWidgets.length - 1}
                                    className="p-2 hover:bg-slate-100 rounded-full disabled:opacity-30 text-slate-600"
                                 >
                                     <ArrowRight className="w-5 h-5" />
                                 </button>
                             </div>
                             <button 
                                onClick={() => removeWidget(widgetId)}
                                className="px-4 py-1 bg-rose-100 text-rose-600 rounded-full text-xs font-bold hover:bg-rose-200 transition-colors shadow-sm border border-rose-200"
                             >
                                 Remove Widget
                             </button>
                          </div>
                      )}
                  </div>
              );
          })}
      </div>

      {/* Add Widget Button (Only in Edit Mode) */}
      {isEditing && (
          <div className="flex justify-center mt-8 animate-fade-in-up">
              <button 
                onClick={() => setShowWidgetDrawer(true)}
                className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-full font-bold shadow-lg hover:bg-slate-900 transition-transform hover:scale-105"
              >
                  <Plus className="w-5 h-5" /> Add Widget
              </button>
          </div>
      )}

      {/* Widget Library Drawer */}
      {showWidgetDrawer && (
          <div className="fixed inset-0 z-[60] flex justify-end bg-slate-900/20 backdrop-blur-sm" onClick={() => setShowWidgetDrawer(false)}>
              <div className="w-96 bg-white h-full shadow-2xl p-6 flex flex-col animate-slide-left" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-slate-800">Widget Library</h3>
                      <button onClick={() => setShowWidgetDrawer(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-500"><X className="w-5 h-5" /></button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-3">
                      {Object.values(WIDGET_REGISTRY).map((widget) => {
                          const isActive = activeWidgets.includes(widget.id);
                          return (
                              <div key={widget.id} className="p-4 border border-slate-200 rounded-xl flex items-center justify-between hover:border-indigo-200 hover:bg-slate-50 transition-colors group">
                                  <div className="flex items-center gap-3">
                                      <div className={`p-2 rounded-lg ${isActive ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'}`}>
                                         {widget.type === 'stat' && <BarChart3 className="w-4 h-4" />}
                                         {widget.type === 'insight' && <Sparkles className="w-4 h-4" />}
                                         {widget.type === 'chart' && <TrendingUp className="w-4 h-4" />}
                                      </div>
                                      <div>
                                          <p className="font-bold text-slate-700 text-sm">{widget.label}</p>
                                          <p className="text-xs text-slate-400 capitalize">{widget.type}</p>
                                      </div>
                                  </div>
                                  <button 
                                    onClick={() => toggleWidget(widget.id)}
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                        isActive 
                                        ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' 
                                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                    }`}
                                  >
                                      {isActive ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                                  </button>
                              </div>
                          );
                      })}
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                      <button onClick={() => setShowWidgetDrawer(false)} className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl">Done</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
