'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { AgentCard } from '@/components/agents/AgentCard';
import { Bot, Users, Activity, AlertCircle } from 'lucide-react';

export default function AgentsPage() {
  const { state } = useApp();

  const stats = [
    { label: 'Total Agents', value: state.metrics.totalAgents, icon: Users, color: 'text-primary-400' },
    { label: 'Active Now', value: state.metrics.activeAgents, icon: Activity, color: 'text-status-success' },
    { label: 'Idle', value: state.metrics.totalAgents - state.metrics.activeAgents, icon: Bot, color: 'text-text-muted' },
    { label: 'Errors', value: 0, icon: AlertCircle, color: 'text-status-error' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold gradient-text">AI Agents</h1>
        <p className="text-text-muted text-sm mt-1">Monitor and manage your AI development team</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="glass rounded-xl p-4">
            <div className="flex items-center gap-2 text-text-muted text-sm mb-2">
              <stat.icon size={14} className={stat.color} />
              {stat.label}
            </div>
            <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.agents.map((agent, i) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <AgentCard agent={agent} />
          </motion.div>
        ))}
      </div>

      {state.agents.length === 0 && (
        <div className="glass rounded-xl p-12 text-center">
          <Bot size={48} className="mx-auto text-text-muted mb-4" />
          <h3 className="text-lg font-semibold text-text-primary mb-2">No Agents Connected</h3>
          <p className="text-text-muted text-sm">
            Agents will appear here when they connect to the platform
          </p>
        </div>
      )}
    </div>
  );
}
