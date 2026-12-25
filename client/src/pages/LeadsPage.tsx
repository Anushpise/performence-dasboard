import React, { useEffect, useState } from 'react';
import {
  Users2,
  Plus,
  Search,
  Filter,
  Kanban,
  Table as TableIcon,
  Phone,
  Mail,
  Building,
  Calendar,
  MessageSquare,
  Clock,
  CheckCircle,
  X,
  ExternalLink,
  UserPlus,
  Send,
  Zap,
} from 'lucide-react';
import api from '../services/api';
import { Lead, LeadQuality, LeadSource, LeadStatus } from '../types';
import { Badge } from '../components/Badge';
import { useAuth } from '../contexts/AuthContext';

export const LeadsPage: React.FC = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [salesReps, setSalesReps] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Views
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [qualityFilter, setQualityFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');

  // Modals & Drawers
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({
    clientId: '',
    campaignId: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    source: 'META_ADS',
    quality: 'HOT',
    dealValue: '5000',
    notes: '',
  });

  // Drawer Follow-up & Activity state
  const [newNote, setNewNote] = useState('');
  const [followUpTitle, setFollowUpTitle] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const params: any = {};
      if (search) params.search = search;
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (qualityFilter !== 'ALL') params.quality = qualityFilter;
      if (sourceFilter !== 'ALL') params.source = sourceFilter;

      const res = await api.get('/leads', { params });
      setLeads(res.data.leads || []);
    } catch (err) {
      console.error('Failed to fetch leads:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [cRes, campRes, teamRes] = await Promise.all([
        api.get('/clients'),
        api.get('/campaigns'),
        api.get('/team'),
      ]);
      setClients(cRes.data.clients || []);
      setCampaigns(campRes.data.campaigns || []);
      setSalesReps(teamRes.data.team || []);
      if (cRes.data.clients?.length > 0) {
        setNewLeadForm((prev) => ({ ...prev, clientId: cRes.data.clients[0].id }));
      }
    } catch (err) {
      console.error('Failed to load metadata:', err);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchMetadata();
  }, [search, statusFilter, qualityFilter, sourceFilter]);

  const loadLeadDetails = async (id: string) => {
    try {
      const res = await api.get(`/leads/${id}`);
      setSelectedLead(res.data.lead);
    } catch (err) {
      console.error('Failed to load lead details:', err);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/leads', newLeadForm);
      setIsCreateModalOpen(false);
      setNewLeadForm({
        clientId: clients[0]?.id || '',
        campaignId: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        company: '',
        source: 'META_ADS',
        quality: 'HOT',
        dealValue: '5000',
        notes: '',
      });
      fetchLeads();
    } catch (err) {
      console.error('Failed to create lead:', err);
    }
  };

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    try {
      await api.put(`/leads/${leadId}`, { status: newStatus });
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
      );
      if (selectedLead?.id === leadId) {
        loadLeadDetails(leadId);
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleAssignRep = async (leadId: string, userId: string) => {
    try {
      await api.post(`/leads/${leadId}/assign`, { userId });
      fetchLeads();
      if (selectedLead?.id === leadId) {
        loadLeadDetails(leadId);
      }
    } catch (err) {
      console.error('Failed to assign lead:', err);
    }
  };

  const handleAddNote = async () => {
    if (!newNote || !selectedLead) return;
    try {
      await api.post(`/leads/${selectedLead.id}/activities`, {
        type: 'NOTE',
        title: 'Sales Note',
        description: newNote,
      });
      setNewNote('');
      loadLeadDetails(selectedLead.id);
    } catch (err) {
      console.error('Failed to add note:', err);
    }
  };

  const handleScheduleFollowUp = async () => {
    if (!followUpTitle || !followUpDate || !selectedLead) return;
    try {
      await api.post(`/leads/${selectedLead.id}/follow-ups`, {
        title: followUpTitle,
        scheduledAt: followUpDate,
        type: 'CALL',
      });
      setFollowUpTitle('');
      setFollowUpDate('');
      loadLeadDetails(selectedLead.id);
    } catch (err) {
      console.error('Failed to schedule follow up:', err);
    }
  };

  // Kanban Columns
  const kanbanColumns: { id: LeadStatus; label: string; color: string }[] = [
    { id: 'NEW', label: 'Inbound / New', color: 'border-blue-500' },
    { id: 'CONTACTED', label: 'Contacted', color: 'border-amber-500' },
    { id: 'QUALIFIED', label: 'Qualified Pipeline', color: 'border-purple-500' },
    { id: 'IN_PROGRESS', label: 'Proposal / Demo', color: 'border-indigo-500' },
    { id: 'CONVERTED', label: 'Won / Converted', color: 'border-emerald-500' },
    { id: 'LOST', label: 'Closed Lost', color: 'border-rose-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Lead Management & Attribution
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Real-time pipeline from Meta Ads, Google Ads, forms and APIs with automated SLA follow-ups.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* View mode toggle */}
          <div className="bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg flex items-center border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center space-x-1.5 transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Pipeline</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center space-x-1.5 transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-glow transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Capture New Lead</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3.5 shadow-subtle flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search leads by name, email, company, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="CONVERTED">Converted</option>
            <option value="LOST">Lost</option>
          </select>

          {/* Quality Filter */}
          <select
            value={qualityFilter}
            onChange={(e) => setQualityFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
          >
            <option value="ALL">All Qualities</option>
            <option value="HOT">Hot Leads 🔥</option>
            <option value="WARM">Warm Leads</option>
            <option value="COLD">Cold Leads</option>
          </select>

          {/* Source Filter */}
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
          >
            <option value="ALL">All Sources</option>
            <option value="META_ADS">Meta Ads</option>
            <option value="GOOGLE_ADS">Google Ads</option>
            <option value="WEBSITE">Website Forms</option>
            <option value="API_WEBHOOK">API Webhooks</option>
          </select>
        </div>
      </div>

      {/* Kanban Pipeline View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 overflow-x-auto pb-4">
          {kanbanColumns.map((col) => {
            const colLeads = leads.filter((l) => l.status === col.id);
            const totalDealValue = colLeads.reduce((sum, l) => sum + (l.dealValue || 0), 0);

            return (
              <div
                key={col.id}
                className="bg-gray-50/70 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl p-3 flex flex-col min-w-[240px]"
              >
                {/* Column Header */}
                <div className={`border-t-2 ${col.color} pt-2 pb-2 mb-2 flex items-center justify-between`}>
                  <div>
                    <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                      {col.label}
                    </h3>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                      ${totalDealValue.toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300">
                    {colLeads.length}
                  </span>
                </div>

                {/* Cards List */}
                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[68vh] pr-0.5">
                  {colLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => loadLeadDetails(lead.id)}
                      className="bg-white dark:bg-gray-800/90 border border-gray-200/90 dark:border-gray-700/80 rounded-lg p-3 shadow-subtle hover:shadow-premium hover:border-blue-500 cursor-pointer transition-all"
                    >
                      <div className="flex items-start justify-between gap-1 mb-1.5">
                        <Badge type="quality" value={lead.quality} />
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          ${lead.dealValue?.toLocaleString()}
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate">
                        {lead.firstName} {lead.lastName}
                      </h4>
                      {lead.company && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                          {lead.company}
                        </p>
                      )}

                      <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between text-[10px]">
                        <Badge type="source" value={lead.source} />
                        <span className="text-gray-500 dark:text-gray-400 truncate max-w-[80px]">
                          {lead.assignedTo?.firstName || 'Unassigned'}
                        </span>
                      </div>
                    </div>
                  ))}

                  {colLeads.length === 0 && (
                    <div className="h-24 border border-dashed border-gray-200 dark:border-gray-800 rounded-lg flex items-center justify-center text-[11px] text-gray-400">
                      No leads
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-subtle">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-800/60 text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Lead Contact</th>
                  <th className="py-3 px-4 font-semibold">Source & Campaign</th>
                  <th className="py-3 px-4 font-semibold text-center">Quality</th>
                  <th className="py-3 px-4 font-semibold text-center">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Deal Value</th>
                  <th className="py-3 px-4 font-semibold">Assigned Rep</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60">
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => loadLeadDetails(lead.id)}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40 cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {lead.firstName} {lead.lastName}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {lead.email} {lead.phone ? `| ${lead.phone}` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-1.5">
                        <Badge type="source" value={lead.source} />
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 truncate max-w-[180px]">
                        {lead.campaign?.name || 'Direct / Organic'}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge type="quality" value={lead.quality} />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge type="status" value={lead.status} />
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-gray-900 dark:text-white">
                      ${lead.dealValue?.toLocaleString() || 0}
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300 font-medium">
                      {lead.assignedTo?.firstName
                        ? `${lead.assignedTo.firstName} ${lead.assignedTo.lastName}`
                        : 'Unassigned'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          loadLeadDetails(lead.id);
                        }}
                        className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                      >
                        Inspect & Act
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lead Detail Slide-over Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedLead(null)}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col">
              {/* Drawer Header */}
              <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex items-start justify-between bg-gray-50/50 dark:bg-gray-800/30">
                <div>
                  <div className="flex items-center space-x-2">
                    <Badge type="quality" value={selectedLead.quality} />
                    <Badge type="source" value={selectedLead.source} />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white mt-2">
                    {selectedLead.firstName} {selectedLead.lastName}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {selectedLead.company || 'Private Buyer'} • {selectedLead.client?.name}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
                {/* Instant Actions (Call, WhatsApp, Email) */}
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={`https://wa.me/${selectedLead.phone?.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-lg bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800/60 text-green-700 dark:text-green-300 flex flex-col items-center justify-center font-semibold hover:bg-green-100 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 mb-1 text-green-600" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`tel:${selectedLead.phone}`}
                    className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 flex flex-col items-center justify-center font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <Phone className="w-4 h-4 mb-1 text-blue-600" />
                    <span>Call Inbound</span>
                  </a>

                  <a
                    href={`mailto:${selectedLead.email}`}
                    className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-purple-700 dark:text-purple-300 flex flex-col items-center justify-center font-semibold hover:bg-purple-100 transition-colors"
                  >
                    <Mail className="w-4 h-4 mb-1 text-purple-600" />
                    <span>Email Rep</span>
                  </a>
                </div>

                {/* Status & Assignment Selectors */}
                <div className="bg-gray-50 dark:bg-gray-800/40 p-3 rounded-lg border border-gray-200 dark:border-gray-700/60 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">
                      Pipeline Stage
                    </label>
                    <select
                      value={selectedLead.status}
                      onChange={(e) => handleStatusChange(selectedLead.id, e.target.value as LeadStatus)}
                      className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-semibold text-gray-900 dark:text-white"
                    >
                      <option value="NEW">New Inbound</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="QUALIFIED">Qualified</option>
                      <option value="IN_PROGRESS">In Progress / Proposal</option>
                      <option value="CONVERTED">Won Converted</option>
                      <option value="LOST">Lost</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">
                      Assigned Sales Representative
                    </label>
                    <select
                      value={selectedLead.assignedUserId || ''}
                      onChange={(e) => handleAssignRep(selectedLead.id, e.target.value)}
                      className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-semibold text-gray-900 dark:text-white"
                    >
                      <option value="">Unassigned</option>
                      {salesReps.map((rep) => (
                        <option key={rep.id} value={rep.id}>
                          {rep.firstName} {rep.lastName} ({rep.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Schedule Follow-up Box */}
                <div className="bg-gray-50 dark:bg-gray-800/40 p-3 rounded-lg border border-gray-200 dark:border-gray-700/60 space-y-2">
                  <span className="font-bold text-gray-900 dark:text-white flex items-center space-x-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    <span>Set Follow-up Task / SLA</span>
                  </span>
                  <input
                    type="text"
                    placeholder="Task: e.g. Call to discuss contract pricing"
                    value={followUpTitle}
                    onChange={(e) => setFollowUpTitle(e.target.value)}
                    className="w-full p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="datetime-local"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="flex-1 p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs"
                    />
                    <button
                      onClick={handleScheduleFollowUp}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded text-xs"
                    >
                      Set Task
                    </button>
                  </div>
                </div>

                {/* Add Quick Note */}
                <div className="space-y-2">
                  <span className="font-bold text-gray-900 dark:text-white">Add Activity Note</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Log call feedback, customer requirements..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="flex-1 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                    />
                    <button
                      onClick={handleAddNote}
                      className="px-3 py-2 bg-gray-900 dark:bg-gray-800 text-white rounded-lg text-xs font-semibold hover:bg-gray-800"
                    >
                      Post Note
                    </button>
                  </div>
                </div>

                {/* Activity Timeline */}
                <div className="space-y-3">
                  <span className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[11px]">
                    Activity & Audit History
                  </span>
                  <div className="space-y-2">
                    {selectedLead.activities?.map((act) => (
                      <div
                        key={act.id}
                        className="p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 text-xs"
                      >
                        <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
                          <span className="font-semibold text-blue-600 dark:text-blue-400">
                            {act.type}
                          </span>
                          <span>{new Date(act.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="font-semibold text-gray-900 dark:text-white">{act.title}</p>
                        {act.description && (
                          <p className="text-gray-500 dark:text-gray-400 mt-0.5">{act.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Lead Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Capture Inbound Lead
              </h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Client Target *</label>
                  <select
                    value={newLeadForm.clientId}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, clientId: e.target.value })}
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
                  <label className="block font-semibold mb-1">Inbound Channel</label>
                  <select
                    value={newLeadForm.source}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, source: e.target.value as any })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  >
                    <option value="META_ADS">Meta Lead Ads</option>
                    <option value="GOOGLE_ADS">Google Ads Search</option>
                    <option value="WEBSITE">Website Form</option>
                    <option value="API_WEBHOOK">API Webhook</option>
                    <option value="MANUAL">Manual Outbound</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.firstName}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, firstName: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Last Name</label>
                  <input
                    type="text"
                    value={newLeadForm.lastName}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, lastName: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newLeadForm.email}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Lead Quality Score</label>
                  <select
                    value={newLeadForm.quality}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, quality: e.target.value as any })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  >
                    <option value="HOT">HOT (Immediate SLA)</option>
                    <option value="WARM">WARM</option>
                    <option value="COLD">COLD</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Estimated Deal Value ($)</label>
                  <input
                    type="number"
                    value={newLeadForm.dealValue}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, dealValue: e.target.value })}
                    className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                  />
                </div>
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
                  Save & Trigger Automation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
