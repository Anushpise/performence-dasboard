import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { Lock, Mail, Sparkles, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('owner@apexgrowth.io');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to sign in. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const demoAccounts = [
    { role: 'Agency Owner', email: 'owner@apexgrowth.io', desc: 'Full agency ownership & settings' },
    { role: 'Agency Manager', email: 'manager@apexgrowth.io', desc: 'Campaigns, clients & automation' },
    { role: 'Sales Executive', email: 'sales@apexgrowth.io', desc: 'Lead pipeline & follow-up closer' },
    { role: 'Client Portal', email: 'client@starlight.io', desc: 'White-labeled client view' },
    { role: 'Marketing Exec', email: 'marketing@apexgrowth.io', desc: 'Campaign creator & reporting' },
    { role: 'Super Admin', email: 'admin@nexopps.io', desc: 'Multi-tenant master admin' },
  ];

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password@123');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-[#0B0F19] to-black text-gray-100 flex items-center justify-center p-4 selection:bg-blue-600">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-gray-900/80 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Left Col: Brand Presentation */}
        <div className="p-8 sm:p-10 bg-gradient-to-br from-blue-950/60 to-indigo-950/40 border-b md:border-b-0 md:border-r border-gray-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-glow">
                N
              </div>
              <span className="font-extrabold text-white text-xl tracking-tight">
                NexOpps <span className="text-blue-400 font-semibold text-sm">AgencyOS</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight mb-3">
              The Performance Marketing & Lead OS
            </h1>
            <p className="text-sm text-gray-300 leading-relaxed mb-6">
              Solve the 3 major agency bottlenecks: Unified multi-channel Lead Tracking, Instant White-labeled Client Reporting, and Automated WhatsApp/Email follow-up workflows.
            </p>

            <div className="space-y-3">
              <div className="flex items-center space-x-2.5 text-xs text-gray-300">
                <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Zap className="w-3 h-3" />
                </div>
                <span>Meta Ads, Google Ads & Webhook Ingestion</span>
              </div>
              <div className="flex items-center space-x-2.5 text-xs text-gray-300">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-3 h-3" />
                </div>
                <span>Multi-tenant data isolation & White-label client portal</span>
              </div>
              <div className="flex items-center space-x-2.5 text-xs text-gray-300">
                <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Sparkles className="w-3 h-3" />
                </div>
                <span>Executive PDF generation & WhatsApp SLA alerts</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-800/80 text-[11px] text-gray-500 flex items-center justify-between">
            <span>Enterprise Multi-Tenant Edition</span>
            <span>PostgreSQL & Prisma Powered</span>
          </div>
        </div>

        {/* Right Col: Login Form & 1-Click Role Switcher */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white tracking-tight">Sign in to your account</h2>
            <p className="text-xs text-gray-400 mt-1">Select a demo role or enter your credentials</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@agency.com"
                  className="w-full pl-9 pr-3 py-2 bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-lg shadow-glow flex items-center justify-center space-x-2 transition-colors disabled:opacity-50"
            >
              <span>{isLoading ? 'Signing in...' : 'Sign In to Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick 1-Click Role Logins */}
          <div className="mt-6 pt-6 border-t border-gray-800">
            <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
              <span>Quick 1-Click Role Accounts</span>
              <span className="text-blue-400 font-normal">Click to fill</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((item) => (
                <button
                  key={item.email}
                  type="button"
                  onClick={() => handleQuickLogin(item.email)}
                  className={`p-2 rounded-lg text-left border transition-all text-xs ${
                    email === item.email
                      ? 'bg-blue-900/30 border-blue-500/80 text-blue-200'
                      : 'bg-gray-800/60 border-gray-750 hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  <p className="font-semibold truncate">{item.role}</p>
                  <p className="text-[10px] text-gray-500 truncate">{item.email}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
