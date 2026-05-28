'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { AgentNetwork } from '@/components/dashboard/AgentNetwork';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { NewProjectModal } from '@/components/projects/NewProjectModal';
import {
  Bot,
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  Activity,
  TrendingUp,
} from 'lucide-react';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { state } = useApp();
  const [showNewProject, setShowNewProject] = useState(false);

  const stats = [
    {
      title: 'Active Agents',
      value: state.metrics.activeAgents,
      total: state.metrics.totalAgents,
      icon: Bot,
      color: 'text-primary-400',
      bgColor: 'bg-primary-500/10',
      trend: '+2',
      trendUp: true,
    },
    {
      title: 'Active Projects',
      value: state.metrics.activeProjects,
      icon: FolderKanban,
      color: 'text-secondary-400',
      bgColor: 'bg-secondary-500/10',
      trend: '+1',
      trendUp: true,
    },
    {
      title: 'Tasks Completed',
      value: state.metrics.tasksCompleted,
      icon: CheckCircle2,
      color: 'text-status-success',
      bgColor: 'bg-status-success/10',
      trend: '+12',
      trendUp: true,
    },
    {
      title: 'Pending Tasks',
      value: state.metrics.tasksPending,
      icon: Activity,
      color: 'text-status-warning',
      bgColor: 'bg-status-warning/10',
      trend: '-3',
      trendUp: false,
    },
  ];

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Dashboard</h1>
          <p className="text-text-muted text-sm mt-1">
            Monitor your autonomous development platform
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-glass text-xs">
          <Activity size={14} className="text-accent-500" />
          <span className="text-text-muted">System Uptime: {Math.floor(state.metrics.systemUptime / 3600)}h</span>
        </div>
      </div>

      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AgentNetwork />
        </div>
        <div>
          <QuickActions onNewProject={() => setShowNewProject(true)} />
        </div>
      </motion.div>

      <motion.div variants={item}>
        <ActivityFeed />
      </motion.div>

      {showNewProject && (
        <NewProjectModal onClose={() => setShowNewProject(false)} />
      )}
    </motion.div>
  );
}
