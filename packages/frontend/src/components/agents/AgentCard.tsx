'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn, getStatusColor, getStatusLabel } from '@/lib/utils';
import { Bot, Cpu, Clock, CheckCircle2, XCircle } from 'lucide-react';

interface AgentCardProps {
  agent: {
    id: string;
    name: string;
    role: string;
    status: string;
    currentTask?: string;
  };
}

export function AgentCard({ agent }: AgentCardProps) {
  const statusColor = getStatusColor(agent.status);

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass rounded-xl p-5 transition-all duration-200 hover:shadow-lg hover:shadow-primary-500/5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500/20 to-secondary-500/20 flex items-center justify-center">
              <Bot size={20} className="text-primary-400" />
            </div>
            <div className={cn('absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-surface', statusColor)} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">{agent.name}</h3>
            <p className="text-xs text-text-muted capitalize">{agent.role.replace(/_/g, ' ')}</p>
          </div>
        </div>
        <div className={cn('px-2 py-1 rounded text-xs font-medium', {
          'bg-status-success/10 text-status-success': agent.status === 'working' || agent.status === 'thinking',
          'bg-status-idle/10 text-text-muted': agent.status === 'idle',
          'bg-status-error/10 text-status-error': agent.status === 'error',
        })}>
          {getStatusLabel(agent.status)}
        </div>
      </div>

      <div className="space-y-2">
        {agent.currentTask && (
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Clock size={12} />
            <span className="truncate">{agent.currentTask}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <Cpu size={12} />
          <span>{agent.role}</span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <CheckCircle2 size={12} className="text-status-success" />
          <span>Ready</span>
        </div>
        <button className="text-xs text-primary-400 hover:text-primary-300 transition-colors">
          View Details
        </button>
      </div>
    </motion.div>
  );
}
