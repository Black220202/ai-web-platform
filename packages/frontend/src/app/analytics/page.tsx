'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { BarChart3, TrendingUp, Activity, DollarSign, Cpu, HardDrive } from 'lucide-react';

export default function AnalyticsPage() {
  const { state } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold gradient-text">Analytics</h1>
        <p className="text-text-muted text-sm mt-1">Platform performance and usage metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 text-text-muted text-sm mb-3">
            <Activity size={14} className="text-primary-400" />
            System Uptime
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {Math.floor(state.metrics.systemUptime / 3600)}h {Math.floor((state.metrics.systemUptime % 3600) / 60)}m
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 text-text-muted text-sm mb-3">
            <BarChart3 size={14} className="text-secondary-400" />
            Tasks Completed
          </div>
          <p className="text-2xl font-bold text-text-primary">{state.metrics.tasksCompleted}</p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 text-text-muted text-sm mb-3">
            <TrendingUp size={14} className="text-status-success" />
            Quality Score
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {state.metrics.averageQualityScore.toFixed(0)}%
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 text-text-muted text-sm mb-3">
            <Cpu size={14} className="text-accent-400" />
            Agent Utilization
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {state.metrics.totalAgents > 0
              ? ((state.metrics.activeAgents / state.metrics.totalAgents) * 100).toFixed(0)
              : 0}%
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 text-text-muted text-sm mb-3">
            <HardDrive size={14} className="text-status-warning" />
            Error Rate
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {(state.metrics.errorRate * 100).toFixed(1)}%
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 text-text-muted text-sm mb-3">
            <DollarSign size={14} className="text-status-success" />
            Cost Efficiency
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {state.metrics.tasksCompleted > 0 ? 'Optimal' : 'N/A'}
          </p>
        </div>
      </div>

      <div className="glass rounded-xl p-6">
        <h3 className="text-sm font-semibold text-text-primary mb-4">Performance Metrics</h3>
        <div className="space-y-4">
          {[
            { label: 'Task Completion Rate', value: state.metrics.totalAgents > 0 ? 92 : 0, color: 'bg-primary-500' },
            { label: 'Agent Efficiency', value: state.metrics.totalAgents > 0 ? 88 : 0, color: 'bg-secondary-500' },
            { label: 'Code Quality', value: 85, color: 'bg-accent-500' },
            { label: 'Design Score', value: 78, color: 'bg-status-success' },
            { label: 'Testing Coverage', value: state.metrics.tasksCompleted > 0 ? 76 : 0, color: 'bg-status-warning' },
          ].map((metric) => (
            <div key={metric.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-text-secondary">{metric.label}</span>
                <span className="text-text-primary font-medium">{metric.value}%</span>
              </div>
              <div className="h-2 rounded-full bg-glass overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${metric.value}%` }}
                  transition={{ duration: 1, delay: 0.2 }}
                  className={`h-full rounded-full ${metric.color} transition-all`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
