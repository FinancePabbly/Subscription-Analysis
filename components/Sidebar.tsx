import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, CreditCard, Settings, Activity, Zap, TestTube, LogOut, Edit, X, Save, User as UserIcon, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const Sidebar: React.FC = () => {
  const { user, logout, updateProfile } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('viewer');

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'viewer'] },
    { to: '/subscribers', icon: Users, label: 'Subscribers', roles: ['admin', 'viewer'] },
    { to: '/plans', icon: CreditCard, label: 'Plans & Pricing', roles: ['admin', 'viewer'] },
    { to: '/integration', icon: Settings, label: 'Billing Integration', roles: ['admin'] },
    { to: '/diagnostics', icon: TestTube, label: 'Diagnostics', roles: ['admin'] },
  ];

  const getInitials = (name: string) => {
      if (!name) return '??';
      return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }

  const handleOpenProfile = () => {
      if (user) {
          setEditName(user.name);
          setEditCompany(user.company || '');
          setEditRole(user.role);
          setIsProfileOpen(true);
      }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      await updateProfile(editName, editCompany, editRole);
      setIsProfileOpen(false);
  }

  const filteredNavItems = navItems.filter(item => user && item.roles.includes(user.role));

  return (
    <>
        <aside className="w-72 bg-[#0F172A] border-r border-slate-800 min-h-screen flex flex-col fixed left-0 top-0 text-slate-300 z-50 shadow-xl">
        {/* Brand Header */}
        <div className="h-20 flex items-center px-8 border-b border-slate-800/50 bg-[#0F172A]">
            <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-violet-500 p-2 rounded-lg shadow-glow">
                <Activity className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
                <span className="text-lg font-bold text-white tracking-tight">SubPulse AI</span>
                <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Enterprise</span>
                    {user?.role === 'admin' && <span className="text-[9px] bg-indigo-900 text-indigo-300 px-1 rounded border border-indigo-800">ADMIN</span>}
                </div>
            </div>
            </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-8 px-4 space-y-2">
            <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Menu</p>
            {filteredNavItems.map((item) => (
            <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                `flex items-center px-4 py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                    isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20'
                    : 'hover:bg-slate-800/50 hover:text-white'
                }`
                }
            >
                {({ isActive }) => (
                <>
                    <item.icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                    <span className="font-medium">{item.label}</span>
                    {/* Active Indicator Accent */}
                    {isActive && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white/20 rounded-l-full"></div>
                    )}
                </>
                )}
            </NavLink>
            ))}
        </nav>

        {/* Bottom Status */}
        <div className="p-6 border-t border-slate-800/50 space-y-4">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-4 rounded-2xl border border-slate-700/50 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <Zap className="w-12 h-12 text-yellow-400" />
            </div>
            <div className="relative z-10">
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">System Status</p>
                <div className="flex items-center text-sm text-emerald-400 font-medium">
                    <span className="relative flex h-2.5 w-2.5 mr-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    Sync Active
                </div>
            </div>
            </div>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 cursor-pointer group" onClick={handleOpenProfile}>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 to-orange-400 flex items-center justify-center text-white text-xs font-bold relative">
                        {user ? getInitials(user.name) : 'JD'}
                        <div className="absolute -bottom-1 -right-1 bg-slate-800 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Edit className="w-3 h-3 text-white" />
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-white truncate max-w-[100px]">{user?.name || 'John Doe'}</span>
                        <span className="text-xs text-slate-500 truncate max-w-[100px] capitalize">{user?.role || 'Viewer'}</span>
                    </div>
                </div>
                <button 
                    onClick={logout}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors" 
                    title="Sign Out"
                >
                    <LogOut className="w-5 h-5" />
                </button>
            </div>
        </div>
        </aside>

        {/* Profile Modal */}
        {isProfileOpen && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                         <h3 className="font-bold text-slate-800 flex items-center gap-2">
                             <UserIcon className="w-5 h-5 text-indigo-600" />
                             Edit Profile
                         </h3>
                         <button onClick={() => setIsProfileOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                             <X className="w-5 h-5" />
                         </button>
                    </div>
                    <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                            <input 
                                type="text" 
                                required
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Company Name</label>
                            <input 
                                type="text" 
                                value={editCompany}
                                onChange={(e) => setEditCompany(e.target.value)}
                                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none"
                            />
                        </div>
                        
                        {/* Role Switcher for Demo */}
                        <div className="space-y-2 p-3 bg-indigo-50 rounded-xl border border-indigo-100">
                            <label className="text-xs font-bold text-indigo-600 uppercase flex items-center gap-1">
                                <Shield className="w-3 h-3" /> User Role (Demo)
                            </label>
                            <select 
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value as UserRole)}
                                className="w-full p-2 rounded-lg bg-white border border-indigo-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="admin">Admin (Full Access)</option>
                                <option value="viewer">Viewer (Read Only)</option>
                            </select>
                            <p className="text-[10px] text-indigo-400">
                                Switch roles to test permission-based access controls.
                            </p>
                        </div>

                        <div className="pt-2 flex justify-end gap-2">
                            <button type="button" onClick={() => setIsProfileOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
                            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2">
                                <Save className="w-4 h-4" /> Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </>
  );
};

export default Sidebar;