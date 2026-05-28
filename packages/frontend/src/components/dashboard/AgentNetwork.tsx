'use client';

import React, { useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { getStatusColor } from '@/lib/utils';

export function AgentNetwork() {
  const { state } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    const agents = state.agents;
    const points: { x: number; y: number; vx: number; vy: number }[] = [];

    agents.forEach((_, i) => {
      const cols = Math.ceil(Math.sqrt(agents.length));
      const row = Math.floor(i / cols);
      const col = i % cols;
      points.push({
        x: 50 + col * ((canvas.offsetWidth - 100) / Math.max(cols - 1, 1)),
        y: 50 + row * ((canvas.offsetHeight - 100) / Math.max(Math.ceil(agents.length / cols) - 1, 1)),
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      });
    });

    let animationId: number;

    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      points.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 20 || p.x > canvas.offsetWidth - 20) p.vx *= -1;
        if (p.y < 20 || p.y > canvas.offsetHeight - 20) p.vy *= -1;

        p.vx += (Math.random() - 0.5) * 0.1;
        p.vy += (Math.random() - 0.5) * 0.1;
        p.vx = Math.max(-1, Math.min(1, p.vx));
        p.vy = Math.max(-1, Math.min(1, p.vy));
      });

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99, 102, 241, ${Math.max(0, 1 - dist / 150) * 0.3})`;
            ctx.lineWidth = 1;
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }

      agents.forEach((agent, i) => {
        const p = points[i];
        if (!p) return;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);

        const isActive = agent.status === 'working' || agent.status === 'thinking';
        ctx.fillStyle = isActive ? '#22c55e' : '#64748b';
        ctx.fill();

        if (isActive) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.3)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(agent.name, p.x, p.y + 20);
      });

      animationId = requestAnimationFrame(animate);
    }

    animate();
    return () => cancelAnimationFrame(animationId);
  }, [state.agents]);

  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-text-primary">Agent Network</h3>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-status-success" />
            <span className="text-xs text-text-muted">Active</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-status-idle" />
            <span className="text-xs text-text-muted">Idle</span>
          </div>
        </div>
      </div>
      <div className="relative h-[250px] rounded-lg bg-background/50 overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
      {state.agents.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-text-muted text-sm">No agents connected</p>
        </div>
      )}
    </div>
  );
}
