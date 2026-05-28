'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { X, Sparkles, Code2 } from 'lucide-react';

const techOptions = [
  'Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js',
  'Express', 'Prisma', 'Supabase', 'Framer Motion', 'WebSockets',
];

interface NewProjectModalProps {
  onClose: () => void;
}

export function NewProjectModal({ onClose }: NewProjectModalProps) {
  const { startProject } = useApp();
  const [name, setName] = useState('');
  const [requirements, setRequirements] = useState('');
  const [selectedTech, setSelectedTech] = useState<string[]>(['Next.js', 'React', 'TypeScript', 'Tailwind CSS']);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !requirements) return;
    startProject(name, requirements, selectedTech);
    onClose();
  };

  const toggleTech = (tech: string) => {
    setSelectedTech((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="glass-strong rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary-500/10">
                <Sparkles size={20} className="text-primary-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-text-primary">New Project</h2>
                <p className="text-xs text-text-muted">Describe your website idea</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-glass transition-colors text-text-muted hover:text-text-primary"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Project Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., My Awesome Website"
                className="w-full px-4 py-2.5 rounded-lg bg-background border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/20 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Project Requirements
              </label>
              <textarea
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Describe your website in detail... e.g., A modern SaaS landing page with a pricing table, testimonials, and a contact form. Dark theme with gradient accents."
                className="w-full px-4 py-2.5 rounded-lg bg-background border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/20 transition-all resize-none h-32"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                <div className="flex items-center gap-2">
                  <Code2 size={14} />
                  Tech Stack
                </div>
              </label>
              <div className="flex flex-wrap gap-2">
                {techOptions.map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleTech(tech)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      selectedTech.includes(tech)
                        ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                        : 'bg-glass text-text-muted border border-border hover:border-primary-500/20'
                    }`}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-gradient-to-r from-primary-600 to-secondary-600 text-white font-medium hover:from-primary-500 hover:to-secondary-500 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <Sparkles size={16} />
              Generate Website
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
