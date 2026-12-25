import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users2,
  Briefcase,
  Megaphone,
  Zap,
  FileBarChart,
  Cpu,
  UserCheck,
  Settings,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const role = user?.role || 'MARKETING_EXEC';
  const isClient = role === 'CLIENT';

  const navItems = [
    {
      label: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'MARKETING_EXEC', 'SALES_EXEC', 'CLIENT'],
    },
    {
      label: 'Lead Management',
      path: '/leads',
      icon: Users2,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'MARKETING_EXEC', 'SALES_EXEC', 'CLIENT'],
    },
    {
      label: 'Client Management',
      path: '/clients',
      icon: Briefcase,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER'],
    },
    {
      label: 'Campaign Performance',
      path: '/campaigns',
      icon: Megaphone,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'MARKETING_EXEC', 'CLIENT'],
    },
    {
      label: 'Lead Automation',
      path: '/automation',
      icon: Zap,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'SALES_EXEC'],
    },
    {
      label: 'Client Reporting & PDF',
      path: '/reports',
      icon: FileBarChart,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER', 'MARKETING_EXEC', 'CLIENT'],
    },
    {
      label: 'Integrations Hub',
      path: '/integrations',
      icon: Cpu,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER'],
    },
    {
      label: 'Team & Sales Reps',
      path: '/team',
      icon: UserCheck,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER', 'AGENCY_MANAGER'],
    },
    {
      label: 'White-Label & Settings',
      path: '/settings',
      icon: Settings,
      roles: ['SUPER_ADMIN', 'AGENCY_OWNER'],
    },
  ];

  const filteredNav = navItems.filter((item) => item.roles.includes(role));

  const agencyName = user?.agency?.name || 'Apex Growth Media';

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-[#0E1322] border-r border-gray-200 dark:border-gray-800/80 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-800/80">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-glow">
              N
            </div>
            <div>
              <span className="font-extrabold text-gray-900 dark:text-white tracking-tight text-base flex items-center gap-1.5">
                NexOpps <span className="text-xs px-1.5 py-0.5 font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 rounded">OS</span>
              </span>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium truncate max-w-[140px]">
                {isClient ? user?.client?.name : agencyName}
              </p>
            </div>
          </div>
        </div>

        {/* Tenant/Workspace indicator */}
        <div className="px-4 py-3 mx-3 my-3 rounded-lg bg-gray-50 dark:bg-gray-900/60 border border-gray-200/60 dark:border-gray-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500 dark:text-gray-400 font-medium">Workspace</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Multi-tenant
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">
            {isClient ? `Client: ${user?.client?.companyName || user?.client?.name}` : agencyName}
          </p>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {filteredNav.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => onClose()}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm font-semibold'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/60'
                }`
              }
            >
              <item.icon className="w-4 h-4 mr-3 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* White-label Agency Footer Info */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800/80">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-xs uppercase">
              {user?.firstName?.[0] || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {role.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
