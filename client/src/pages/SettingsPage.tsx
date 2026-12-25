import React, { useEffect, useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Palette,
  Globe,
  Upload,
  Check,
  Save,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export const SettingsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [branding, setBranding] = useState({
    name: 'Apex Growth Media',
    slug: 'apex-growth',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
    primaryColor: '#2563EB',
    secondaryColor: '#0F172A',
    tagline: 'High-Impact Performance Marketing & Revenue Scaling',
    website: 'https://apexgrowth.agency',
    customDomain: 'growth.apexgrowth.agency',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const fetchBranding = async () => {
    try {
      const res = await api.get('/white-label');
      if (res.data.branding) {
        setBranding(res.data.branding);
      }
    } catch (err) {
      console.error('Failed to load branding:', err);
    }
  };

  useEffect(() => {
    fetchBranding();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage('');
    try {
      const res = await api.put('/white-label', branding);
      setSuccessMessage(res.data.message || 'Branding updated successfully!');
      await refreshUser();
    } catch (err) {
      console.error('Failed to update branding:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="pb-2 border-b border-gray-200 dark:border-gray-800">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          White-Label & Agency Settings
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Customize agency branding, client portal themes, logos, and custom domains.
        </p>
      </div>

      {successMessage && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center space-x-2">
          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Brand Identity */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-subtle space-y-4">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Palette className="w-4 h-4 text-blue-500" />
            <span>Brand Identity & Visual Theme</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold mb-1 text-gray-700 dark:text-gray-300">
                Agency Name
              </label>
              <input
                type="text"
                required
                value={branding.name}
                onChange={(e) => setBranding({ ...branding, name: e.target.value })}
                className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-gray-700 dark:text-gray-300">
                Agency Slug / Workspace Identifier
              </label>
              <input
                type="text"
                disabled
                value={branding.slug}
                className="w-full p-2 bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-400 font-mono"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-semibold mb-1 text-gray-700 dark:text-gray-300">
                Logo URL
              </label>
              <input
                type="url"
                value={branding.logoUrl || ''}
                onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })}
                className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-mono"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-gray-700 dark:text-gray-300">
                Primary Brand Color (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={branding.primaryColor}
                  onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                  className="w-9 h-9 p-0.5 rounded cursor-pointer border border-gray-300 dark:border-gray-700 bg-transparent"
                />
                <input
                  type="text"
                  value={branding.primaryColor}
                  onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                  className="flex-1 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-gray-700 dark:text-gray-300">
                Secondary Dark Surface (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={branding.secondaryColor}
                  onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                  className="w-9 h-9 p-0.5 rounded cursor-pointer border border-gray-300 dark:border-gray-700 bg-transparent"
                />
                <input
                  type="text"
                  value={branding.secondaryColor}
                  onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                  className="flex-1 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-mono"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block font-semibold mb-1 text-gray-700 dark:text-gray-300">
                Tagline / Executive Pitch
              </label>
              <input
                type="text"
                value={branding.tagline || ''}
                onChange={(e) => setBranding({ ...branding, tagline: e.target.value })}
                className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
              />
            </div>
          </div>
        </div>

        {/* Custom Domain & Client Portal URL */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-subtle space-y-4">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-500" />
            <span>Dedicated Custom Domain & Client Portal Routing</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold mb-1 text-gray-700 dark:text-gray-300">
                Custom Domain (CNAME target: cname.nexopps.io)
              </label>
              <input
                type="text"
                placeholder="portal.youragency.com"
                value={branding.customDomain || ''}
                onChange={(e) => setBranding({ ...branding, customDomain: e.target.value })}
                className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-mono"
              />
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-lg border border-blue-200 dark:border-blue-900/60 text-[11px] text-blue-800 dark:text-blue-300">
              When clients log in via your custom domain or portal link, all NexOpps branding is replaced with your agency logo, primary color, and company footer.
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs shadow-glow flex items-center space-x-2 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving Preferences...' : 'Save Branding Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
