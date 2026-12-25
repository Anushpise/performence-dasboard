import React, { useEffect, useState } from 'react';
import {
  Cpu,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Send,
  Zap,
  Globe,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  Terminal,
} from 'lucide-react';
import api from '../services/api';
import { Integration } from '../types';

export const IntegrationsPage: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);

  // Lead Simulator State
  const [simForm, setSimForm] = useState({
    clientId: '',
    source: 'META_ADS',
    quality: 'HOT',
    firstName: 'Marcus',
    lastName: 'Vance',
    email: 'marcus.vance@inboundleads.co',
    phone: '+1 (415) 880-9912',
    company: 'Apex Growth Partner',
  });
  const [isSimulating, setIsSimulating] = useState(false);
  const [simMessage, setSimMessage] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [intRes, clientRes] = await Promise.all([
        api.get('/integrations'),
        api.get('/clients'),
      ]);
      setIntegrations(intRes.data.integrations || []);
      setClients(clientRes.data.clients || []);
      if (clientRes.data.clients?.length > 0) {
        setSimForm((prev) => ({ ...prev, clientId: clientRes.data.clients[0].id }));
      }
    } catch (err) {
      console.error('Failed to load integrations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTestIntegration = async (id: string) => {
    setTestingId(id);
    setTestResult(null);
    try {
      const res = await api.post(`/integrations/${id}/test`);
      setTestResult(res.data.message);
      fetchData();
    } catch (err) {
      setTestResult('Ping test failed. Check server logs.');
    } finally {
      setTestingId(null);
    }
  };

  const handleSimulateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulating(true);
    setSimMessage('');
    try {
      const res = await api.post('/webhooks/simulate-lead', simForm);
      setSimMessage(res.data.message || 'Lead ingested successfully!');
    } catch (err) {
      setSimMessage('Simulation failed.');
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Integrations & API Telemetry Hub
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Manage Meta Marketing API, Google Ads API, WhatsApp Business Cloud, and Inbound Webhooks.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          APIs Operational (Mock / Live Sandboxed)
        </span>
      </div>

      {testResult && (
        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-300 flex items-center justify-between">
          <span>{testResult}</span>
          <button onClick={() => setTestResult(null)} className="font-bold ml-2">
            ×
          </button>
        </div>
      )}

      {/* Connected Integrations Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {integrations.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle hover:shadow-premium transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                      {item.name}
                    </h3>
                    <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                      Account ID: {item.accountId || 'Sandbox Linked'}
                    </p>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  CONNECTED
                </span>
              </div>

              {/* Secure Credentials Masking Notice */}
              <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800/40 rounded-lg border border-gray-100 dark:border-gray-800 space-y-1 text-xs">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-500 font-semibold">Access Token:</span>
                  <span className="font-mono text-gray-700 dark:text-gray-300">••••••••••••991b</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-500 font-semibold">Webhook Secret:</span>
                  <span className="font-mono text-gray-700 dark:text-gray-300">whsec_••••••••</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-500 font-semibold">Security Level:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Never Exposed to Client UI</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
              <span className="text-gray-500 text-[11px]">
                Last Sync: {item.lastSyncAt ? new Date(item.lastSyncAt).toLocaleTimeString() : 'Active'}
              </span>
              <button
                onClick={() => handleTestIntegration(item.id)}
                disabled={testingId === item.id}
                className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingId === item.id ? 'animate-spin text-blue-500' : ''}`} />
                <span>Test Ping API</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Webhook Simulator */}
      <div className="bg-gradient-to-br from-gray-900 to-[#0F172A] border border-gray-800 rounded-2xl p-6 shadow-2xl text-white">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2 rounded-lg bg-blue-600/30 text-blue-400 border border-blue-500/40">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              Live Inbound Lead & Webhook Ingestion Simulator
            </h2>
            <p className="text-xs text-gray-400">
              Fire test payload to `/api/webhooks/simulate-lead`. Watch it create the lead in PostgreSQL, trigger the round-robin assignment, and dispatch notifications!
            </p>
          </div>
        </div>

        {simMessage && (
          <div className="my-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-xs text-emerald-300 flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{simMessage} Check your Leads page to inspect the new lead and automated follow-up!</span>
          </div>
        )}

        <form onSubmit={handleSimulateLead} className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-gray-300 font-semibold mb-1">Target Client</label>
            <select
              value={simForm.clientId}
              onChange={(e) => setSimForm({ ...simForm, clientId: e.target.value })}
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">Inbound Channel</label>
            <select
              value={simForm.source}
              onChange={(e) => setSimForm({ ...simForm, source: e.target.value })}
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            >
              <option value="META_ADS">Meta Lead Ads Form (Facebook/IG)</option>
              <option value="GOOGLE_ADS">Google Ads Lead Extension</option>
              <option value="WEBSITE">Website Contact Form</option>
              <option value="API_WEBHOOK">Custom Inbound Webhook</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">Lead Quality Score</label>
            <select
              value={simForm.quality}
              onChange={(e) => setSimForm({ ...simForm, quality: e.target.value })}
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            >
              <option value="HOT">HOT Lead (Triggers instant 15-min SLA call)</option>
              <option value="WARM">WARM Lead</option>
              <option value="COLD">COLD Lead</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">First & Last Name</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={simForm.firstName}
                onChange={(e) => setSimForm({ ...simForm, firstName: e.target.value })}
                className="w-1/2 p-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                placeholder="First"
              />
              <input
                type="text"
                value={simForm.lastName}
                onChange={(e) => setSimForm({ ...simForm, lastName: e.target.value })}
                className="w-1/2 p-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                placeholder="Last"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">Email Address</label>
            <input
              type="email"
              value={simForm.email}
              onChange={(e) => setSimForm({ ...simForm, email: e.target.value })}
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            />
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">Phone (for WhatsApp Auto-dispatch)</label>
            <input
              type="tel"
              value={simForm.phone}
              onChange={(e) => setSimForm({ ...simForm, phone: e.target.value })}
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            />
          </div>

          <div className="md:col-span-3 pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSimulating}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-glow flex items-center space-x-2 transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSimulating ? 'Firing Webhook & Automation...' : 'Fire Inbound Webhook Lead'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
