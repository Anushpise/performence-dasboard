import React, { useEffect, useState } from 'react';
import {
  FileBarChart,
  Download,
  Calendar,
  Clock,
  CheckCircle,
  Plus,
  Mail,
  Printer,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import api from '../services/api';

export const ReportsPage: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    title: '',
    clientId: '',
    frequency: 'WEEKLY',
    email: '',
  });

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const [sumRes, schedRes, clientRes] = await Promise.all([
        api.get('/reports/summary', { params: { clientId: selectedClient } }),
        api.get('/reports/schedules'),
        api.get('/clients'),
      ]);
      setSummary(sumRes.data);
      setSchedules(schedRes.data.schedules || []);
      setClients(clientRes.data.clients || []);
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [selectedClient]);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const res = await api.get('/reports/download-pdf', {
        params: { clientId: selectedClient },
        responseType: 'blob',
      });

      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `NexOpps-Audit-Report-${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      console.error('Failed to download PDF:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/reports/schedules', {
        title: scheduleForm.title,
        clientId: scheduleForm.clientId || null,
        frequency: scheduleForm.frequency,
        recipients: [scheduleForm.email],
      });
      setIsScheduleModalOpen(false);
      fetchReports();
    } catch (err) {
      console.error('Failed to create report schedule:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Client Reporting & Automated PDF Audits
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            White-labeled executive audits, CPL & ROAS summaries, and scheduled delivery engine.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsScheduleModalOpen(true)}
            className="px-3.5 py-1.5 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg shadow-subtle transition-colors flex items-center space-x-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>Schedule Automated PDF</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-glow transition-colors disabled:opacity-50"
          >
            <Download className={`w-3.5 h-3.5 ${isDownloading ? 'animate-bounce' : ''}`} />
            <span>{isDownloading ? 'Generating PDF...' : 'Download Branded PDF'}</span>
          </button>
        </div>
      </div>

      {/* Filter / Scope Toolbar */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3.5 shadow-subtle flex items-center justify-between">
        <div className="flex items-center space-x-3 text-xs">
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            Client Filter:
          </span>
          <select
            value={selectedClient}
            onChange={(e) => setSelectedClient(e.target.value)}
            className="px-2.5 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
          >
            <option value="ALL">All Consolidated Clients</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs text-gray-500">
          Showing: {summary?.period || 'Monthly Audit'}
        </span>
      </div>

      {/* Executive Report Card Preview */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-subtle space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-800 gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded">
              Official Executive Performance Audit
            </span>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mt-2">
              {summary?.clientName}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Prepared by: {summary?.agencyName} • Generated on {new Date().toLocaleDateString()}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownloadPDF}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center space-x-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Export Ready</span>
            </button>
          </div>
        </div>

        {/* 4x2 Metric Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-bold text-gray-500 uppercase">Total Ad Spend</span>
            <p className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
              ${summary?.adSpend?.toLocaleString() || 0}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-bold text-gray-500 uppercase">Leads Generated</span>
            <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
              {summary?.totalLeads || 0}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-bold text-gray-500 uppercase">Cost Per Lead (CPL)</span>
            <p className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
              ${summary?.cpl?.toFixed(2) || '0.00'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-bold text-gray-500 uppercase">Conversion Rate</span>
            <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              {summary?.conversionRate?.toFixed(1) || '0.0'}%
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-bold text-gray-500 uppercase">Qualified Leads</span>
            <p className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">
              {summary?.qualifiedLeads || 0}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-bold text-gray-500 uppercase">Closed Conversions</span>
            <p className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
              {summary?.conversions || 0}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-bold text-gray-500 uppercase">Revenue Attributed</span>
            <p className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
              ${summary?.revenue?.toLocaleString() || 0}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-bold text-gray-500 uppercase">ROAS Multiple</span>
            <p className="text-xl font-extrabold text-emerald-500 mt-1">
              {summary?.roas?.toFixed(2) || '0.00'}x
            </p>
          </div>
        </div>

        {/* Campaign Breakdown Table in Report */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
            Campaign Performance Table
          </h3>
          <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-800 text-[10px] uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Campaign Name</th>
                  <th className="py-2.5 px-4 font-semibold">Channel</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Spend</th>
                  <th className="py-2.5 px-4 font-semibold text-center">Leads</th>
                  <th className="py-2.5 px-4 font-semibold text-center">CPL ($)</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Conversions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {(summary?.campaigns || []).map((camp: any, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="py-2.5 px-4 font-medium text-gray-900 dark:text-white">
                      {camp.name}
                    </td>
                    <td className="py-2.5 px-4 text-gray-500">{camp.platform}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-gray-900 dark:text-white">
                      ${camp.spent.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-center font-semibold text-blue-600 dark:text-blue-400">
                      {camp.leads}
                    </td>
                    <td className="py-2.5 px-4 text-center font-bold">
                      ${camp.cpl.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {camp.conversions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Scheduled Reports List */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
          Scheduled Automated Report Dispatch
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          Automated cron sending branded PDFs to clients every Monday morning.
        </p>

        <div className="space-y-3">
          {schedules.map((s) => (
            <div
              key={s.id}
              className="p-3 rounded-lg border border-gray-200 dark:border-gray-800 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold text-gray-900 dark:text-white">{s.title}</p>
                <p className="text-gray-500 dark:text-gray-400">
                  Frequency: {s.frequency} • Recipients: {s.recipients?.join(', ')}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                ACTIVE
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Schedule Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">
              Schedule Automated PDF Report
            </h2>

            <form onSubmit={handleCreateSchedule} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Report Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Weekly Executive Performance Audit"
                  value={scheduleForm.title}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Target Client</label>
                <select
                  value={scheduleForm.clientId}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, clientId: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                >
                  <option value="">Consolidated (All Clients)</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Frequency</label>
                <select
                  value={scheduleForm.frequency}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, frequency: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                >
                  <option value="WEEKLY">Weekly (Mondays 8:00 AM)</option>
                  <option value="MONTHLY">Monthly (1st of each month)</option>
                  <option value="DAILY">Daily Morning Digest</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Recipient Email</label>
                <input
                  type="email"
                  required
                  placeholder="client@company.com"
                  value={scheduleForm.email}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, email: e.target.value })}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-glow"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
