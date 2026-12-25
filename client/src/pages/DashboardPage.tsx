import React, { useEffect, useState } from 'react';
import {
  Users,
  DollarSign,
  Target,
  Award,
  TrendingUp,
  Clock,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  PieChart as PieIcon,
  RefreshCw,
  Zap,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../services/api';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/dashboard/stats');
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [user]);

  if (isLoading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-gray-500 font-medium">Loading agency performance metrics...</p>
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              Performance Marketing Dashboard
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
              {user?.role === 'CLIENT' ? 'Client Portal' : 'Agency OS'}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Real-time multi-channel lead attribution, spend telemetry & automated pipeline status.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchDashboard}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors shadow-subtle"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync Live</span>
          </button>

          <Link
            to="/reports"
            className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-glow"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Export Executive PDF</span>
          </Link>
        </div>
      </div>

      {/* Missed SLA Follow-up Alert Banner if any */}
      {metrics.missedFollowUps > 0 && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-rose-50 to-amber-50 dark:from-rose-950/40 dark:to-amber-950/30 border border-rose-200 dark:border-rose-900/60 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-rose-900 dark:text-rose-200">
                Missed SLA Alert: {metrics.missedFollowUps} Overdue Follow-up Calls
              </p>
              <p className="text-[11px] text-rose-700 dark:text-rose-400">
                Leads waiting beyond the required 15-minute contact window. Immediate outreach required.
              </p>
            </div>
          </div>
          <Link
            to="/automation"
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition-colors whitespace-nowrap shadow-sm"
          >
            Resolve Overdue Calls
          </Link>
        </div>
      )}

      {/* Core KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Inbound Leads"
          value={metrics.totalLeads?.toLocaleString() || 0}
          change="+18.4%"
          isPositive={true}
          subtitle="vs last 30 days"
          icon={Users}
          iconColor="text-blue-600 dark:text-blue-400"
        />

        <StatCard
          title="Total Ad Spend"
          value={`$${metrics.adSpend?.toLocaleString() || 0}`}
          change="+11.2%"
          isPositive={true}
          subtitle="Meta & Google Ads"
          icon={DollarSign}
          iconColor="text-emerald-600 dark:text-emerald-400"
        />

        <StatCard
          title="Average Cost Per Lead (CPL)"
          value={`$${metrics.cpl?.toFixed(2) || '0.00'}`}
          change="-6.5%"
          isPositive={true}
          subtitle="Target: $20.00"
          icon={Target}
          iconColor="text-amber-600 dark:text-amber-400"
        />

        <StatCard
          title="Conversions & Wins"
          value={metrics.conversions?.toLocaleString() || 0}
          change="+24.1%"
          isPositive={true}
          subtitle={`${metrics.conversionRate?.toFixed(1)}% Conv. Rate`}
          icon={Award}
          iconColor="text-purple-600 dark:text-purple-400"
        />
      </div>

      {/* Secondary KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <div>
          <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase">
            Closed Revenue
          </span>
          <p className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">
            ${metrics.revenue?.toLocaleString() || 0}
          </p>
        </div>
        <div>
          <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase">
            ROAS Multiplier
          </span>
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {metrics.roas?.toFixed(2)}x
          </p>
        </div>
        <div>
          <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase">
            Qualified Pipeline
          </span>
          <p className="text-lg font-bold text-blue-600 dark:text-blue-400 mt-0.5">
            {metrics.qualifiedLeads} Leads
          </p>
        </div>
        <div>
          <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase">
            Pending Follow-ups
          </span>
          <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {metrics.pendingFollowUps} Calls
          </p>
        </div>
      </div>

      {/* Primary Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Leads & Spend Trend (2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                Daily Inbound Lead Velocity vs Ad Spend
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                14-Day rolling attribution from Meta Ads & Google Ads
              </p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                Leads Captured
              </span>
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Ad Spend ($)
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.trends || []}>
                <defs>
                  <linearGradient id="leadsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis yAxisId="left" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#374151',
                    borderRadius: '0.5rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="leads"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#leadsGradient)"
                  name="Leads"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="spend"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#spendGradient)"
                  name="Spend ($)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Source Breakdown (1 col) */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-1">
              Lead Source Distribution
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
              Channel share across all active campaigns
            </p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.leadsBySource || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="count"
                    nameKey="source"
                  >
                    {(data?.leadsBySource || []).map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      borderColor: '#374151',
                      borderRadius: '0.5rem',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-2 space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
            {(data?.leadsBySource || []).map((item: any, idx: number) => (
              <div key={item.source} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {item.source}
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {item.count} leads
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lead Funnel & Sales Rep Leaderboard Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Conversion Funnel */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                Lead Conversion Pipeline Funnel
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Inbound to Contacted, Qualified, and Won Converted deals
              </p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              {metrics.conversionRate}% Full Funnel
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={data?.leadFunnel || []}
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" stroke="#9CA3AF" fontSize={11} />
                <YAxis dataKey="stage" type="category" stroke="#9CA3AF" fontSize={11} width={130} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#374151',
                    borderRadius: '0.5rem',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales Team Performance Leaderboard */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                Sales Team Performance & Response Tracking
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Lead closing ratios, revenue generated & response tracking
              </p>
            </div>
            <Link
              to="/team"
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center"
            >
              Manage Team <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                <tr>
                  <th className="pb-2 font-semibold">Representative</th>
                  <th className="pb-2 font-semibold text-center">Assigned</th>
                  <th className="pb-2 font-semibold text-center">Converted</th>
                  <th className="pb-2 font-semibold text-center">Win Rate</th>
                  <th className="pb-2 font-semibold text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60">
                {(data?.salesRepStats || []).map((rep: any) => (
                  <tr key={rep.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="py-2.5 font-medium text-gray-900 dark:text-white flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 flex items-center justify-center font-bold text-[10px]">
                        {rep.name[0]}
                      </div>
                      <span className="truncate max-w-[120px]">{rep.name}</span>
                    </td>
                    <td className="py-2.5 text-center text-gray-600 dark:text-gray-300 font-medium">
                      {rep.leadsAssigned}
                    </td>
                    <td className="py-2.5 text-center text-emerald-600 dark:text-emerald-400 font-bold">
                      {rep.conversions}
                    </td>
                    <td className="py-2.5 text-center font-semibold">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[11px]">
                        {rep.conversionRate}%
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-bold text-gray-900 dark:text-white">
                      ${rep.revenueGenerated.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Campaign Performance Table */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-subtle">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-gray-900 dark:text-white">
              Campaign Performance & Ad Spend Telemetry
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Live Meta Marketing & Google Ads metrics, budget utilization & real CPL
            </p>
          </div>
          <Link
            to="/campaigns"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center"
          >
            View All Campaigns <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="pb-2.5 font-semibold">Campaign Name</th>
                <th className="pb-2.5 font-semibold">Platform</th>
                <th className="pb-2.5 font-semibold">Client</th>
                <th className="pb-2.5 font-semibold text-right">Spend</th>
                <th className="pb-2.5 font-semibold text-center">Leads</th>
                <th className="pb-2.5 font-semibold text-center">CPL ($)</th>
                <th className="pb-2.5 font-semibold text-center">Conversions</th>
                <th className="pb-2.5 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60">
              {(data?.campaignPerformance || []).map((camp: any) => (
                <tr key={camp.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <td className="py-3 font-semibold text-gray-900 dark:text-white max-w-[240px] truncate">
                    {camp.name}
                  </td>
                  <td className="py-3">
                    <Badge type="platform" value={camp.platform} />
                  </td>
                  <td className="py-3 text-gray-600 dark:text-gray-300 font-medium">
                    {camp.clientName}
                  </td>
                  <td className="py-3 text-right font-bold text-gray-900 dark:text-white">
                    ${camp.spent.toLocaleString()}
                  </td>
                  <td className="py-3 text-center font-semibold text-blue-600 dark:text-blue-400">
                    {camp.leads}
                  </td>
                  <td className="py-3 text-center font-bold text-gray-800 dark:text-gray-200">
                    ${camp.cpl.toFixed(2)}
                  </td>
                  <td className="py-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                    {camp.conversions}
                  </td>
                  <td className="py-3 text-right">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {camp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
