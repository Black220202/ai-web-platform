import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDuration(ms: number): string {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor(ms / (1000 * 60 * 60));
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    idle: 'bg-status-idle',
    thinking: 'bg-status-info',
    working: 'bg-status-working',
    completed: 'bg-status-success',
    failed: 'bg-status-error',
    error: 'bg-status-error',
    pending: 'bg-status-warning',
    'in_progress': 'bg-status-working',
    approved: 'bg-status-success',
    blocked: 'bg-status-error',
    planning: 'bg-status-info',
    designing: 'bg-secondary-500',
    developing: 'bg-primary-500',
    testing: 'bg-accent-500',
    deploying: 'bg-status-warning',
  };
  return colors[status] || 'bg-status-idle';
}

export function getStatusLabel(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
}
