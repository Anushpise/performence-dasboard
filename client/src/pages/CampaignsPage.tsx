import React, { useEffect, useState } from 'react';
import {
  Megaphone,
  Plus,
  RefreshCw,
  TrendingUp,
  Target,
  DollarSign,
  MousePointer,
  Eye,
  CheckCircle,
  X,
} from 'lucide-react';
import api from '../services/api';
import { Campaign } from '../types';
import { Badge } from '../components/Badge';

export const CampaignsPage: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [form, setForm] = useState({
    clientId: '',
    name: '',
    platform: 'META',
    budget: '5000',
    cplTarget: '20',
  });

  const fetchCampaigns = async () => {
    setIsLoading(true);
    try {
      const [campRes, clientRes] = await Promise.all([
        api.get('/campaigns'),
        api.get('/clients'),
      ]);
      setCampaigns(campRes.data.campaigns || []);
      setClients(clientRes.data.clients || []);
      if (clientRes.data.clients?.length > 0) {
        setForm((prev) => ({ ...prev, clientId: clientRes.data.clients[0].id }));
      }
    } catch (err) {
      console.error('Failed to fetch campaigns:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleSyncCampaign = async (campaignId: string) => {
    setSyncingId(campaignId);
    try {
      await api.post(`/campaigns/${campaignId}/sync`);
      fetchCampaigns();
    } catch (err) {
      console.error('Failed to sync campaign:', err);
    } finally {
      setSyncingId(null);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/campaigns', form);
      setIsCreateModalOpen(false);
      setForm({
        clientId: clients[0]?.id || '',
        name: '',
        platform: 'META',
        budget: '5000',
        cplTarget: '20',
      });
      fetchCampaigns();
    } catch (err) {
      console.error('Failed to create campaign:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Campaign Performance & Ad Spend
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Synchronized telemetry from Meta Marketing API and Google Ads API.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-glow transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Launch Campaign</span>
        </button>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {campaigns.map((camp) => {
          const budgetPercent = camp.budget > 0 ? Math.min(100, Math.round((camp.spent / camp.budget) * 100)) : 0;
          const cpl = camp.cpl || (camp.leadCount && camp.leadCount > 0 ? camp.spent / camp.leadCount : 0);
          const isSyncing = syncingId === camp.id;

          return (
            <div
              key={camp.id}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle hover:shadow-premium transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge type="platform" value={camp.platform} />
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mt-2">
                      {camp.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Client: {camp.client?.name}
                    </p>
                  </div>
                  <button
                    onClick={() => handleSyncCampaign(camp.id)}
                    disabled={isSyncing}
                    title="Simulate Real-time API Sync"
                    className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs flex items-center space-x-1"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-500' : ''}`} />
                    <span className="hidden sm:inline">Sync API</span>
                  </button>
                </div>

                {/* Budget Utilization Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className="text-gray-500">Budget Spent</span>
                    <span className="text-gray-900 dark:text-white">
                      ${camp.spent.toLocaleString()} / ${camp.budget.toLocaleString()} ({budgetPercent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        budgetPercent > 90 ? 'bg-amber-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${budgetPercent}%` }}
                    />
                  </div>
                </div>

                {/* KPI 4-block */}
                <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                    <span className="text-[10px] text-gray-500 uppercase block font-semibold">Leads</span>
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                      {camp.leadCount || 0}
                    </span>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                    <span className="text-[10px] text-gray-500 uppercase block font-semibold">Actual CPL</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                      ${cpl.toFixed(2)}
                    </span>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                    <span className="text-[10px] text-gray-500 uppercase block font-semibold">Clicks</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                      {camp.clicks.toLocaleString()}
                    </span>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                    <span className="text-[10px] text-gray-500 uppercase block font-semibold">CTR</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {camp.ctr}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Status footer */}
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
                <span className="text-[11px] text-gray-500">
                  Target CPL: ${camp.cplTarget?.toFixed(2) || '20.00'}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {camp.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Launch Campaign Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Launch & Track Campaign
              </h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Target Client *</label>
                <select
                  value={form.clientId}
                  onChange={(e) => setForm({ ...form, clientId: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  required
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Campaign Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q4 Meta Video UGC Blitz"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Channel Platform</label>
                  <select
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  >
                    <option value="META">Meta Ads (Facebook & IG)</option>
                    <option value="GOOGLE">Google Ads (Search & P-Max)</option>
                    <option value="WEBSITE_FORM">Website Form</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Budget ($)</label>
                  <input
                    type="number"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Target CPL ($)</label>
                <input
                  type="number"
                  value={form.cplTarget}
                  onChange={(e) => setForm({ ...form, cplTarget: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-glow"
                >
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
