'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Rocket, Play, RefreshCw, GitBranch } from 'lucide-react';

interface QuickActionsProps {
  onNewProject: () => void;
}

const actions = [
  { label: 'New Project', icon: Plus, color: 'text-primary-400', bg: 'bg-primary-500/10', onClick: 'newProject' },
  { label: 'Deploy All', icon: Rocket, color: 'text-secondary-400', bg: 'bg-secondary-500/10' },
  { label: 'Run Tests', icon: Play, color: 'text-status-success', bg: 'bg-status-success/10' },
  { label: 'Sync Repos', icon: GitBranch, color: 'text-accent-400', bg: 'bg-accent-500/10' },
  { label: 'Optimize', icon: RefreshCw, color: 'text-status-warning', bg: 'bg-status-warning/10' },
];

export function QuickActions({ onNewProject }: QuickActionsProps) {
  return (
    <div className="glass rounded-xl p-5">
      <h3 className="text-sm font-semibold text-text-primary mb-4">Quick Actions</h3>
      <div className="space-y-2">
        {actions.map((action) => (
          <motion.button
            key={action.label}
            whileHover={{ x: 4 }}
            onClick={action.onClick === 'newProject' ? onNewProject : undefined}
            className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-glass transition-colors group"
          >
            <div className={cn('p-2 rounded-lg', action.bg)}>
              <action.icon size={16} className={action.color} />
            </div>
            <span className="text-sm font-medium text-text-secondary group-hover:text-text-primary transition-colors">
              {action.label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
