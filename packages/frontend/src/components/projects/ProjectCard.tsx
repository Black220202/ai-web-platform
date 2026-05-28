'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn, getStatusColor, getStatusLabel } from '@/lib/utils';
import { FolderKanban, GitBranch, ExternalLink, Clock, BarChart3 } from 'lucide-react';

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    status: string;
    currentIteration: number;
    currentQualityScore?: number;
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const statusColor = getStatusColor(project.status);

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass rounded-xl p-5 transition-all duration-200 hover:shadow-lg hover:shadow-primary-500/5 cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-500/20 to-primary-500/20 flex items-center justify-center">
            <FolderKanban size={20} className="text-accent-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary group-hover:text-primary-400 transition-colors">
              {project.name}
            </h3>
            <p className="text-xs text-text-muted">Iteration {project.currentIteration}</p>
          </div>
        </div>
        <div className={cn('w-2 h-2 rounded-full', statusColor)} />
      </div>

      <div className="flex items-center gap-4 text-xs text-text-muted mb-4">
        <span className="px-2 py-0.5 rounded bg-glass capitalize">{getStatusLabel(project.status)}</span>
        {project.currentQualityScore && (
          <span className="flex items-center gap-1">
            <BarChart3 size={12} />
            Score: {project.currentQualityScore.toFixed(0)}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-1 text-xs text-text-muted hover:text-primary-400 transition-colors">
            <GitBranch size={12} />
            Repo
          </button>
          <button className="flex items-center gap-1 text-xs text-text-muted hover:text-primary-400 transition-colors">
            <ExternalLink size={12} />
            Preview
          </button>
        </div>
        <button className="text-xs text-primary-400 hover:text-primary-300 transition-colors font-medium">
          View Details
        </button>
      </div>
    </motion.div>
  );
}
