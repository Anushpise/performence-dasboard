import React, { useState } from 'react';
import {
  Menu,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  ShieldAlert,
  Bell,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Badge } from './Badge';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout, switchDemoRole, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  const roles = [
    { key: 'AGENCY_OWNER', label: 'Agency Owner', email: 'owner@apexgrowth.io', desc: 'Full agency ownership & settings' },
    { key: 'AGENCY_MANAGER', label: 'Agency Manager', email: 'manager@apexgrowth.io', desc: 'Client oversight & campaign rules' },
    { key: 'MARKETING_EXEC', label: 'Marketing Exec', email: 'marketing@apexgrowth.io', desc: 'Campaign creator & reporting' },
    { key: 'SALES_EXEC', label: 'Sales Exec', email: 'sales@apexgrowth.io', desc: 'Lead pipeline & follow-up closer' },
    { key: 'CLIENT', label: 'Client (Starlight)', email: 'client@starlight.io', desc: 'Dedicated client portal & ROI' },
    { key: 'SUPER_ADMIN', label: 'Super Admin', email: 'admin@nexopps.io', desc: 'Platform-wide oversight' },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0E1322]/95 backdrop-blur border-b border-gray-200 dark:border-gray-800/80 px-4 sm:px-6 flex items-center justify-between">
      {/* Left side: Mobile burger & Page Title hint */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center space-x-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/60">
            AgencyOS v1.0
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500">|</span>
          <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">
            Performance Marketing & Automation
          </span>
        </div>
      </div>

      {/* Right side controls */}
      <div className="flex items-center space-x-3">
        {/* 1-Click Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            disabled={isLoading}
            className="flex items-center space-x-2 px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-100 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700/80 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span className="hidden md:inline text-gray-500 dark:text-gray-400">Viewing as:</span>
            <span className="font-semibold text-blue-600 dark:text-blue-400">
              {user?.role?.replace('_', ' ') || 'Demo Role'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>

          {isRoleDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsRoleDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-premium z-50 p-2">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Switch Active Role (RBAC Demo)
                </div>
                <div className="mt-1 space-y-1">
                  {roles.map((r) => {
                    const isCurrent = user?.role === r.key;
                    return (
                      <button
                        key={r.key}
                        onClick={async () => {
                          setIsRoleDropdownOpen(false);
                          await switchDemoRole(r.key);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-start space-x-2 transition-colors ${
                          isCurrent
                            ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-800/60 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <UserCheck
                          className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                            isCurrent ? 'text-blue-600' : 'text-gray-400'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">{r.label}</span>
                            {isCurrent && (
                              <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-bold">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                            {r.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
        </button>

        {/* User Info / Logout Button */}
        <div className="flex items-center space-x-2 pl-2 border-l border-gray-200 dark:border-gray-800">
          <button
            onClick={logout}
            title="Sign out"
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
