import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Users,
  X,
  Lock,
} from 'lucide-react';
import api from '../services/api';
import { Client } from '../types';

export const ClientsPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    companyName: '',
    email: '',
    phone: '',
    website: '',
    industry: '',
    currency: 'USD',
    createPortalUser: true,
    clientUserPassword: 'Password@123',
  });

  const fetchClients = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/clients');
      setClients(res.data.clients || []);
    } catch (err) {
      console.error('Failed to fetch clients:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/clients', newClient);
      setIsAddModalOpen(false);
      setNewClient({
        name: '',
        companyName: '',
        email: '',
        phone: '',
        website: '',
        industry: '',
        currency: 'USD',
        createPortalUser: true,
        clientUserPassword: 'Password@123',
      });
      fetchClients();
    } catch (err) {
      console.error('Failed to create client:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Client Management & Portals
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Manage agency clients, provision white-labeled portals, and track portfolio ad spend.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-glow transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard New Client</span>
        </button>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {clients.map((c) => (
          <div
            key={c.id}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle hover:shadow-premium transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded">
                    {c.industry || 'Performance Marketing'}
                  </span>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mt-2">
                    {c.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{c.companyName}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {c.status}
                </span>
              </div>

              {/* Client Metrics Strip */}
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 grid grid-cols-3 gap-2 text-center">
                <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                  <span className="text-[10px] text-gray-500 uppercase block font-semibold">Campaigns</span>
                  <span className="text-xs font-bold text-gray-900 dark:text-white">
                    {c.campaignsCount || 0}
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                  <span className="text-[10px] text-gray-500 uppercase block font-semibold">Leads</span>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    {c.leadsCount || 0}
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                  <span className="text-[10px] text-gray-500 uppercase block font-semibold">Spend</span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    ${(c.totalSpent || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                <p className="truncate">📧 {c.email}</p>
                {c.phone && <p>📞 {c.phone}</p>}
                {c.website && <p className="truncate text-blue-500">🌐 {c.website}</p>}
              </div>
            </div>

            {/* Portal access status footer */}
            <div className="mt-5 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                White-label Portal
              </span>
              <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                Active Access
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Onboard Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Onboard New Client & Provision Portal
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Brand / Account Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lumina Apparel"
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Legal Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lumina Retail Holdings Inc."
                  value={newClient.companyName}
                  onChange={(e) => setNewClient({ ...newClient, companyName: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Client Contact Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="client@lumina.com"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+1 555-0199"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Industry</label>
                  <input
                    type="text"
                    placeholder="D2C, SaaS, Healthcare..."
                    value={newClient.industry}
                    onChange={(e) => setNewClient({ ...newClient, industry: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Website URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newClient.website}
                    onChange={(e) => setNewClient({ ...newClient, website: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Client Portal Provisioning */}
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="portalUser"
                    checked={newClient.createPortalUser}
                    onChange={(e) => setNewClient({ ...newClient, createPortalUser: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <label htmlFor="portalUser" className="font-semibold text-blue-900 dark:text-blue-200">
                    Automatically create Dedicated Client Portal Login
                  </label>
                </div>
                {newClient.createPortalUser && (
                  <div>
                    <label className="block text-[11px] text-gray-500 mb-1">Initial Client Password</label>
                    <input
                      type="text"
                      value={newClient.clientUserPassword}
                      onChange={(e) => setNewClient({ ...newClient, clientUserPassword: e.target.value })}
                      className="w-full p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono"
                    />
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-glow"
                >
                  Save & Provision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
