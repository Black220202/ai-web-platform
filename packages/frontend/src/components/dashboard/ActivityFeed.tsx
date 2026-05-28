'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { cn, formatDate } from '@/lib/utils';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, Terminal } from 'lucide-react';

const typeConfig = {
  info: { icon: Info, color: 'text-status-info', bg: 'bg-status-info/10' },
  success: { icon: CheckCircle2, color: 'text-status-success', bg: 'bg-status-success/10' },
  error: { icon: AlertCircle, color: 'text-status-error', bg: 'bg-status-error/10' },
  warning: { icon: AlertTriangle, color: 'text-status-warning', bg: 'bg-status-warning/10' },
};

export function ActivityFeed() {
  const { state } = useApp();

  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-accent-500" />
          <h3 className="text-sm font-semibold text-text-primary">Activity Log</h3>
        </div>
        <span className="text-xs text-text-muted">{state.logs.length} events</span>
      </div>
      <div className="space-y-1 max-h-[300px] overflow-y-auto scrollbar-thin">
        {state.logs.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-text-muted text-sm">No activity yet</p>
          </div>
        ) : (
          state.logs.map((log, i) => {
            const config = typeConfig[log.type as keyof typeof typeConfig] || typeConfig.info;
            const Icon = config.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className="flex items-start gap-3 p-2 rounded-lg hover:bg-glass transition-colors group"
              >
                <div className={cn('p-1 rounded', config.bg)}>
                  <Icon size={12} className={config.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary truncate">{log.message}</p>
                  <p className="text-xs text-text-muted mt-0.5">{formatDate(log.timestamp)}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
