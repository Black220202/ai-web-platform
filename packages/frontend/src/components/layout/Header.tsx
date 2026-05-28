'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { Wifi, WifiOff, Bell, Activity } from 'lucide-react';

export function Header() {
  const { state } = useApp();

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-surface/80 backdrop-blur-xl">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-accent-500" />
            <span className="text-sm font-medium text-text-secondary">
              AI Development Platform
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-glass text-xs">
            <div
              className={cn(
                'w-2 h-2 rounded-full',
                state.connected ? 'bg-status-success animate-pulse' : 'bg-status-error'
              )}
            />
            <span className="text-text-muted">
              {state.connected ? 'Connected' : 'Disconnected'}
            </span>
            {state.connected ? (
              <Wifi size={12} className="text-status-success" />
            ) : (
              <WifiOff size={12} className="text-status-error" />
            )}
          </div>

          <button className="relative p-2 rounded-lg hover:bg-glass transition-colors">
            <Bell size={18} className="text-text-muted" />
            {state.logs.filter((l) => l.type === 'error').length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-status-error rounded-full" />
            )}
          </button>

          <div className="flex items-center gap-2 pl-4 border-l border-border">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center text-xs font-bold">
              AI
            </div>
            <span className="text-sm font-medium">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}
