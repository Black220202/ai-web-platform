'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  total?: number;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  trend?: string;
  trendUp?: boolean;
}

export function StatCard({ title, value, total, icon: Icon, color, bgColor, trend, trendUp }: StatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass rounded-xl p-5 transition-all duration-200 hover:shadow-lg hover:shadow-primary-500/5"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-text-muted">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-text-primary">{value}</span>
            {total !== undefined && (
              <span className="text-sm text-text-muted">/ {total}</span>
            )}
          </div>
          {trend && (
            <div className="flex items-center gap-1">
              {trendUp ? (
                <TrendingUp size={14} className="text-status-success" />
              ) : (
                <TrendingDown size={14} className="text-status-error" />
              )}
              <span className={cn('text-xs', trendUp ? 'text-status-success' : 'text-status-error')}>
                {trend} this week
              </span>
            </div>
          )}
        </div>
        <div className={cn('p-3 rounded-lg', bgColor)}>
          <Icon size={20} className={color} />
        </div>
      </div>
    </motion.div>
  );
}
