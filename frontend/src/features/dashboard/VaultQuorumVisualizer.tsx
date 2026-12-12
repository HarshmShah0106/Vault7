import { Lock, Unlock } from 'lucide-react';
import { motion } from 'framer-motion';

interface VaultQuorumVisualizerProps {
  k: number;
  n: number;
  selectedIds: number[];
  onToggleHolder?: (id: number) => void;
}

export function VaultQuorumVisualizer({
  k,
  n,
  selectedIds,
  onToggleHolder,
}: VaultQuorumVisualizerProps) {
  const activeIds = selectedIds.filter((id) => id >= 1 && id <= n);
  const participating = activeIds.length;
  const isSatisfied = participating >= k;

  const isCompactMode = n > 14;
  const displayCount = isCompactMode ? 12 : n;
  const cx = 200;
  const cy = 175;
  const radius = 122;

  const nodes = Array.from({ length: displayCount }, (_, index) => {
    const id = index + 1;
    const angle = (index / displayCount) * Math.PI * 2 - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    const active = isCompactMode
      ? index < Math.round((participating / n) * displayCount)
      : activeIds.includes(id);

    return { id, x, y, active };
  });

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-full max-w-[400px]">
        <svg
          viewBox="0 0 400 350"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Threshold vault diagram showing ${participating} of ${k} required shares active out of ${n} total holders`}
        >
          {/* Subtle outer orbit ring */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.09}
            strokeWidth={1}
            strokeDasharray="4 6"
          />

          {/* Inner status ring */}
          <circle
            cx={cx}
            cy={cy}
            r={54}
            fill="none"
            stroke={isSatisfied ? 'hsl(var(--success))' : 'hsl(var(--primary))'}
            strokeOpacity={isSatisfied ? 0.45 : 0.25}
            strokeWidth={1.5}
          />

          {/* Connection lines from holder nodes to central vault */}
          {nodes.map((node) => (
            <motion.line
              key={`line-${node.id}`}
              x1={node.x}
              y1={node.y}
              x2={cx}
              y2={cy}
              stroke={
                node.active
                  ? isSatisfied
                    ? 'hsl(var(--success))'
                    : 'hsl(var(--primary))'
                  : 'currentColor'
              }
              strokeOpacity={node.active ? 0.65 : 0.1}
              strokeWidth={node.active ? 1.75 : 1}
              initial={false}
              animate={{
                strokeOpacity: node.active ? 0.65 : 0.1,
                strokeWidth: node.active ? 1.75 : 1,
              }}
              transition={{ duration: 0.22 }}
            />
          ))}

          {/* Holder nodes */}
          {nodes.map((node) => {
            const interactive = Boolean(onToggleHolder) && !isCompactMode;
            return (
              <g
                key={`node-${node.id}`}
                onClick={() => interactive && onToggleHolder?.(node.id)}
                onKeyDown={(e) => {
                  if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onToggleHolder?.(node.id);
                  }
                }}
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-pressed={interactive ? node.active : undefined}
                aria-label={
                  interactive
                    ? `Holder ${node.id} (${node.active ? 'participating' : 'idle'})`
                    : undefined
                }
                className={interactive ? 'cursor-pointer focus:outline-none' : undefined}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={18}
                  fill={
                    node.active
                      ? isSatisfied
                        ? 'hsl(var(--success) / 0.18)'
                        : 'hsl(var(--primary) / 0.18)'
                      : 'hsl(var(--muted) / 0.7)'
                  }
                  stroke={
                    node.active
                      ? isSatisfied
                        ? 'hsl(var(--success))'
                        : 'hsl(var(--primary))'
                      : 'hsl(var(--border))'
                  }
                  strokeWidth={node.active ? 1.5 : 1}
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  className="fill-foreground font-mono text-[11px] font-medium"
                >
                  {isCompactMode ? `G${node.id}` : `#${node.id}`}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Central Vault Core */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-border/60 bg-card/80 shadow-lg backdrop-blur-md"
        >
          {isSatisfied ? (
            <Unlock className="h-6 w-6 text-success" />
          ) : (
            <Lock className="h-6 w-6 text-warning" />
          )}
          <span className="mt-1 font-mono text-xs font-semibold text-foreground">
            {participating}/{k}
          </span>
        </div>
      </div>

      {/* State & Quick Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              isSatisfied ? 'bg-success' : 'bg-warning'
            }`}
          />
          <strong className="font-medium text-foreground">
            {isSatisfied ? 'Threshold Satisfied (Demo)' : 'Vault Locked (Demo)'}
          </strong>
        </span>
        {isCompactMode ? (
          <span>Grouped view ({n} total holders)</span>
        ) : (
          onToggleHolder && <span>Click any holder node to toggle participation</span>
        )}
      </div>
    </div>
  );
}
