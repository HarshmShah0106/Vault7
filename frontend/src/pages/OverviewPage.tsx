import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { VaultQuorumVisualizer } from '@/features/dashboard/VaultQuorumVisualizer';
import { useExplanationMode } from '@/hooks/useExplanationMode';
import { useBackendHealth, useBackendInfo } from '@/hooks/useSystemStatus';

export function OverviewPage() {
  const { mode } = useExplanationMode();
  const { data: health, isError: healthError } = useBackendHealth();
  const { data: info } = useBackendInfo();

  const demoK = info?.default_threshold.k ?? 5;
  const demoN = info?.default_threshold.n ?? 7;

  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 3]);
  const [showMath, setShowMath] = useState(false);

  const toggleHolder = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const participatingCount = selectedIds.filter((id) => id >= 1 && id <= demoN).length;
  const toleratedUnavailable = demoN - demoK;

  const recentActivity = [
    {
      id: 'act-1',
      label: 'Demonstration Quorum',
      detail: `${demoK}-of-${demoN} threshold active (synthetic demo state)`,
      time: 'Active',
    },
    {
      id: 'act-2',
      label: 'Backend Service',
      detail:
        health?.status === 'ok'
          ? `${health.service} v${health.version} online (DB: ${health.database})`
          : healthError
            ? 'API offline — start FastAPI on port 8000'
            : 'Checking API connectivity...',
      time: health?.status === 'ok' ? 'Connected' : 'Pending',
    },
  ];

  return (
    <div className="space-y-12">
      {/* Welcome Section (No surrounding bordered container) */}
      <section className="space-y-5 pt-2">
        <div className="space-y-3">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Security through shared trust.
          </h2>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            Vault7 demonstrates how a master secret can be split across independent key
            holders using Shamir&apos;s Secret Sharing—so no single party holds the key,
            and any authorized quorum can recover access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/shamir-visualizer">
            <Button size="lg">
              Explore Threshold Cryptography
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/vault">
            <Button size="lg" variant="outline">
              Open Vault
            </Button>
          </Link>
        </div>
      </section>

      {/* Primary Vault Visualization */}
      <section aria-label="Threshold Vault Visualization" className="space-y-6">
        <GlassSurface variant="elevated" className="p-6 sm:p-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <VaultQuorumVisualizer
                k={demoK}
                n={demoN}
                selectedIds={selectedIds}
                onToggleHolder={toggleHolder}
              />
            </div>

            <div className="space-y-5 lg:col-span-6">
              <div className="space-y-2">
                <div className="text-xs font-medium uppercase tracking-wider text-primary">
                  {demoK}-of-{demoN} Demonstration
                </div>
                <h3 className="text-xl font-semibold tracking-tight text-foreground">
                  {participatingCount >= demoK
                    ? 'Threshold quorum reached'
                    : `${demoK - participatingCount} more share${
                        demoK - participatingCount === 1 ? '' : 's'
                      } required`}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {mode === 'beginner'
                    ? 'Five independent shares are required to reconstruct the secret. Four shares leave the secret mathematically undetermined.'
                    : `A degree ${demoK - 1} polynomial f(x) over GF(p) requires k = ${demoK} distinct evaluations (x_i, f(x_i)) to uniquely interpolate f(0). Fewer than ${demoK} shares leak zero bits of information.`}
                </p>
              </div>

              {/* Progressive Disclosure */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowMath((prev) => !prev)}
                  aria-expanded={showMath}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  {showMath ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  Understand the mathematics
                </button>

                {showMath && (
                  <div className="mt-3 space-y-2 rounded-xl border border-border/60 bg-background/40 p-4 text-xs leading-relaxed text-muted-foreground">
                    <div className="font-mono text-foreground">
                      f(x) = S + a_1*x + a_2*x^2 + ... + a_{demoK - 1}*x^{demoK - 1} (mod p)
                    </div>
                    <p>
                      {mode === 'beginner'
                        ? `Because the curve has degree ${demoK - 1}, you need ${demoK} points to lock in its exact shape and read the secret at x = 0.`
                        : `With ${demoK - 1} shares, every candidate secret S' in GF(p) yields a unique interpolating polynomial of degree <= ${demoK - 1}, preserving information-theoretic secrecy.`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </GlassSurface>

        {/* Consolidated Metrics Strip */}
        <GlassSurface variant="clear" className="px-6 py-4">
          <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-border/60">
            <div className="sm:pr-6">
              <dt className="text-xs text-muted-foreground">Total holders</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-foreground">
                {demoN}
              </dd>
            </div>
            <div className="sm:px-6">
              <dt className="text-xs text-muted-foreground">Required shares</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-primary">
                {demoK}
              </dd>
            </div>
            <div className="sm:px-6">
              <dt className="text-xs text-muted-foreground">Participating</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-foreground">
                {participatingCount}
              </dd>
            </div>
            <div className="sm:pl-6">
              <dt className="text-xs text-muted-foreground">Tolerated offline</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-success">
                {toleratedUnavailable}
              </dd>
            </div>
          </dl>
        </GlassSurface>
      </section>

      {/* Compact Secondary Activity */}
      <section aria-label="Recent System Activity" className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Recent activity</h3>
        <div className="divide-y divide-border/50 rounded-2xl border border-border/50 bg-card/30 px-5">
          {recentActivity.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-1 py-3.5 text-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3">
                <span className="font-medium text-foreground">{item.label}</span>
                <span className="text-xs text-muted-foreground">{item.detail}</span>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {item.time}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
