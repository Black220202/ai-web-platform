'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { NewProjectModal } from '@/components/projects/NewProjectModal';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { Plus, FolderKanban, Filter } from 'lucide-react';

export default function ProjectsPage() {
  const { state } = useApp();
  const [showNewProject, setShowNewProject] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  const filteredProjects = state.projects.filter((p) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Projects</h1>
          <p className="text-text-muted text-sm mt-1">Manage your AI-generated projects</p>
        </div>
        <button
          onClick={() => setShowNewProject(true)}
          className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary-600 to-secondary-600 text-white text-sm font-medium hover:from-primary-500 hover:to-secondary-500 transition-all duration-200 flex items-center gap-2"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      <div className="flex items-center gap-2">
        {['all', 'planning', 'developing', 'testing', 'completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
              filter === f
                ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                : 'bg-glass text-text-muted border border-border hover:border-primary-500/20'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProjects.map((project, i) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <ProjectCard project={project} />
          </motion.div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="glass rounded-xl p-12 text-center">
          <FolderKanban size={48} className="mx-auto text-text-muted mb-4" />
          <h3 className="text-lg font-semibold text-text-primary mb-2">No Projects Yet</h3>
          <p className="text-text-muted text-sm mb-4">
            Create your first project to get started with autonomous development
          </p>
          <button
            onClick={() => setShowNewProject(true)}
            className="px-4 py-2 rounded-lg bg-primary-500/20 text-primary-400 text-sm font-medium hover:bg-primary-500/30 transition-all"
          >
            Create Project
          </button>
        </div>
      )}

      {showNewProject && (
        <NewProjectModal onClose={() => setShowNewProject(false)} />
      )}
    </div>
  );
}
