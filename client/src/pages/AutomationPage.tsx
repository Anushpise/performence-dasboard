import React, { useEffect, useState } from 'react';
import {
  Zap,
  Plus,
  Play,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MessageSquare,
  Mail,
  UserCheck,
  ShieldCheck,
  X,
  Phone,
} from 'lucide-react';
import api from '../services/api';
import { AutomationRule, FollowUp } from '../types';

export const AutomationPage: React.FC = () => {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [missedCount, setMissedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddRuleOpen, setIsAddRuleOpen] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    description: '',
    triggerType: 'LEAD_CREATED',
    source: 'META_ADS',
    sendWhatsApp: true,
    sendEmail: true,
    createFollowUp: true,
    followUpMinutes: 15,
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [rulesRes, followRes] = await Promise.all([
        api.get('/automation/rules'),
        api.get('/automation/follow-ups'),
      ]);
      setRules(rulesRes.data.rules || []);
      setFollowUps(followRes.data.followUps || []);
      setMissedCount(followRes.data.missedAlertsCount || 0);
    } catch (err) {
      console.error('Failed to load automation data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleRule = async (id: string) => {
    try {
      await api.put(`/automation/rules/${id}/toggle`);
      setRules((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r))
      );
    } catch (err) {
      console.error('Failed to toggle rule:', err);
    }
  };

  const handleCompleteFollowUp = async (id: string) => {
    try {
      await api.put(`/follow-ups/${id}`, { status: 'COMPLETED' });
      fetchData();
    } catch (err) {
      console.error('Failed to complete follow up:', err);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/automation/rules', {
        name: newRule.name,
        description: newRule.description,
        triggerType: newRule.triggerType,
        conditions: { source: newRule.source, quality: 'ALL' },
        actions: {
          sendWhatsApp: newRule.sendWhatsApp,
          sendEmail: newRule.sendEmail,
          createFollowUp: newRule.createFollowUp,
          followUpMinutes: Number(newRule.followUpMinutes),
        },
      });
      setIsAddRuleOpen(false);
      fetchData();
    } catch (err) {
      console.error('Failed to create rule:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Lead Automation & Follow-up Rules
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Round-robin assignment, instant WhatsApp notifications, and SLA missed lead alert triggers.
          </p>
        </div>

        <button
          onClick={() => setIsAddRuleOpen(true)}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-glow transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Workflow Rule</span>
        </button>
      </div>

      {/* Missed SLA Alert Banner */}
      {missedCount > 0 && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-rose-900 dark:text-rose-200">
                {missedCount} Inbound Follow-up SLAs Missed!
              </p>
              <p className="text-[11px] text-rose-700 dark:text-rose-400">
                Automated escalation triggered: Reps exceeded the 15-minute lead outreach threshold.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Active Workflow Rules Section */}
      <div>
        <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500" />
          <span>Active Automation Rules & Trigger Engines</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                      {rule.triggerType.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Toggle button */}
                  <button
                    onClick={() => handleToggleRule(rule.id)}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                      rule.isActive
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                    }`}
                  >
                    {rule.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>

                <h3 className="text-sm font-bold text-gray-900 dark:text-white mt-2">
                  {rule.name}
                </h3>
                {rule.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {rule.description}
                  </p>
                )}

                {/* Actions visual indicators */}
                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300 border border-green-200 dark:border-green-800">
                    <MessageSquare className="w-3 h-3 text-green-600" /> WhatsApp Template
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    <UserCheck className="w-3 h-3 text-blue-600" /> Auto Round-Robin
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                    <Clock className="w-3 h-3 text-purple-600" /> 15-Min SLA Call
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-[11px] text-gray-500">
                <span>Executed: {rule.executionCount} times</span>
                <span>
                  Last Run: {rule.lastExecutedAt ? new Date(rule.lastExecutedAt).toLocaleTimeString() : 'Never'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SLA Follow-ups Queue */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-gray-900 dark:text-white">
              Scheduled Outreach & Lead SLA Follow-up Queue
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Assigned sales calls, WhatsApp follow-ups, and overdue reminders
            </p>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            {followUps.length} Scheduled Tasks
          </span>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-800/60">
          {followUps.map((f) => {
            const isMissed = f.status === 'MISSED';
            const isCompleted = f.status === 'COMPLETED';

            return (
              <div
                key={f.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-start space-x-3">
                  <div
                    className={`p-2 rounded-lg mt-0.5 ${
                      isMissed
                        ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                        : isCompleted
                        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'
                        : 'bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'
                    }`}
                  >
                    {f.type === 'CALL' ? <Phone className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-bold text-gray-900 dark:text-white">{f.title}</p>
                      <span
                        className={`px-2 py-0.2 rounded-full text-[10px] font-bold ${
                          isMissed
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : isCompleted
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {f.status}
                      </span>
                    </div>

                    <p className="text-gray-500 dark:text-gray-400 mt-0.5">
                      Lead: <span className="font-semibold text-gray-700 dark:text-gray-300">{f.lead?.firstName} {f.lead?.lastName}</span> ({f.lead?.client?.name}) • Assigned: {f.assignedTo?.firstName} {f.assignedTo?.lastName}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Target SLA: {new Date(f.scheduledAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 sm:self-center">
                  {!isCompleted && (
                    <button
                      onClick={() => handleCompleteFollowUp(f.id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center space-x-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Contacted</span>
                    </button>
                  )}
                  {f.lead?.phone && (
                    <a
                      href={`https://wa.me/${f.lead.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg flex items-center space-x-1 font-semibold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}

          {followUps.length === 0 && (
            <div className="py-8 text-center text-gray-400 text-xs">
              All follow-up tasks completed! Inbound queue is clear.
            </div>
          )}
        </div>
      </div>

      {/* New Rule Modal */}
      {isAddRuleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Create Automated Lead Rule
              </h2>
              <button
                onClick={() => setIsAddRuleOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRule} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Rule Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Instant Google Ads SLA Call & Intro WhatsApp"
                  value={newRule.name}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Explains what this rule automates"
                  value={newRule.description}
                  onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Trigger Event</label>
                  <select
                    value={newRule.triggerType}
                    onChange={(e) => setNewRule({ ...newRule, triggerType: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  >
                    <option value="LEAD_CREATED">New Inbound Lead Created</option>
                    <option value="QUALITY_SCORE_HOT">Lead Scored HOT</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Lead Source Condition</label>
                  <select
                    value={newRule.source}
                    onChange={(e) => setNewRule({ ...newRule, source: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  >
                    <option value="META_ADS">Meta Lead Ads</option>
                    <option value="GOOGLE_ADS">Google Ads</option>
                    <option value="ALL">All Sources</option>
                  </select>
                </div>
              </div>

              {/* Automated Actions Checkboxes */}
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg space-y-2">
                <span className="font-bold text-gray-900 dark:text-white block mb-1">
                  Actions to Execute:
                </span>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newRule.sendWhatsApp}
                    onChange={(e) => setNewRule({ ...newRule, sendWhatsApp: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Send Instant WhatsApp Business Cloud Greeting</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newRule.sendEmail}
                    onChange={(e) => setNewRule({ ...newRule, sendEmail: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Send Pitch Deck / Brochure Email</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newRule.createFollowUp}
                    onChange={(e) => setNewRule({ ...newRule, createFollowUp: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Create Mandatory Follow-up Call SLA</span>
                </label>
              </div>

              <div className="pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddRuleOpen(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-glow"
                >
                  Deploy Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
