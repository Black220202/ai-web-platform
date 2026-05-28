'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Key, Bell, Palette, Shield, Database, Webhook, Sliders } from 'lucide-react';

const settingsSections = [
  {
    id: 'api',
    label: 'API Keys',
    icon: Key,
    description: 'Manage OpenAI, Claude, and other API keys',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: Bell,
    description: 'Configure notification preferences',
  },
  {
    id: 'appearance',
    label: 'Appearance',
    icon: Palette,
    description: 'Customize theme and display options',
  },
  {
    id: 'security',
    label: 'Security',
    icon: Shield,
    description: 'Security settings and access control',
  },
  {
    id: 'database',
    label: 'Database',
    icon: Database,
    description: 'Database connection and configuration',
  },
  {
    id: 'webhooks',
    label: 'Webhooks',
    icon: Webhook,
    description: 'Configure webhook integrations',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    icon: Sliders,
    description: 'Advanced platform settings',
  },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('api');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold gradient-text">Settings</h1>
        <p className="text-text-muted text-sm mt-1">Configure your platform preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="glass rounded-xl p-4 space-y-1">
          {settingsSections.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                  isActive
                    ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                    : 'text-text-muted hover:text-text-primary hover:bg-glass'
                }`}
              >
                <Icon size={16} />
                <span className="text-sm font-medium">{section.label}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-3 glass rounded-xl p-6">
          {activeSection === 'api' && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-text-primary">API Keys</h3>
              <p className="text-sm text-text-muted">Configure your API keys for AI providers</p>

              {['OpenAI', 'Anthropic Claude', 'Azure OpenAI', 'Ollama'].map((provider) => (
                <div key={provider} className="flex items-center justify-between p-4 rounded-lg bg-glass">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{provider}</p>
                    <p className="text-xs text-text-muted mt-0.5">API key not configured</p>
                  </div>
                  <button className="px-3 py-1.5 rounded-lg bg-primary-500/20 text-primary-400 text-xs font-medium hover:bg-primary-500/30 transition-all">
                    Configure
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeSection !== 'api' && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Settings size={48} className="mx-auto text-text-muted mb-4" />
                <h3 className="text-lg font-semibold text-text-primary mb-2">Coming Soon</h3>
                <p className="text-text-muted text-sm">
                  This settings section is under development
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
