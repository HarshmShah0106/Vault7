import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  LayoutGrid,
  List,
  Lock,
  RotateCcw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { SecurityNote } from '@/components/education/SecurityNote';
import { useExplanationMode } from '@/hooks/useExplanationMode';
import type { SimulatedHolder } from '@/types/threshold';

interface ThresholdSimulatorPanelProps {
  vaultName: string;
  k: number;
  n: number;
}

const DEMO_ROLES = [
  'Security Officer',
  'Lead Architect',
  'Compliance Auditor',
  'Operations Director',
  'Cryptography Lead',
  'Incident Commander',
  'Governance Trustee',
];

const PAGE_SIZE = 20;

export function ThresholdSimulatorPanel({
  vaultName,
  k,
  n,
}: ThresholdSimulatorPanelProps) {
  const { mode } = useExplanationMode();
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 3]);
  const [compactView, setCompactView] = useState(false);
  const [page, setPage] = useState(1);

  const holders: SimulatedHolder[] = useMemo(
    () =>
      Array.from({ length: n }, (_, index) => {
        const id = index + 1;
        return {
          id,
          label: `Holder #${id}`,
          role: DEMO_ROLES[index % DEMO_ROLES.length],
          shareIndex: id,
        };
      }),
    [n],
  );

  // Filter out any selected IDs that exceed current n
  const activeSelectedIds = useMemo(
    () => selectedIds.filter((id) => id >= 1 && id <= n),
    [selectedIds, n],
  );

  const participatingCount = activeSelectedIds.length;
  const remainingNeeded = Math.max(0, k - participatingCount);
  const isUnlocked = participatingCount >= k;

  const totalPages = Math.max(1, Math.ceil(holders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleHolders = holders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const toggleHolder = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectThresholdCount = () => {
    setSelectedIds(Array.from({ length: k }, (_, i) => i + 1));
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" />
              <CardTitle>Interactive Threshold Simulator</CardTitle>
              <Badge variant="outline">Simulation Only</Badge>
            </div>
            <CardDescription>
              Simulating quorum participation for{' '}
              <span className="font-medium text-foreground">{vaultName}</span> ({k}-of-{n})
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={selectThresholdCount}
            >
              Select {k} Shares
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={clearSelection}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setCompactView((prev) => !prev)}
              aria-label={compactView ? 'Switch to card grid' : 'Switch to compact view'}
            >
              {compactView ? (
                <LayoutGrid className="h-4 w-4" />
              ) : (
                <List className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {compactView ? 'Grid View' : 'Compact View'}
              </span>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Status Banner */}
        <div
          role="status"
          aria-live="polite"
          className={`rounded-lg border p-4 transition-colors ${
            isUnlocked
              ? 'border-success/40 bg-success/10'
              : 'border-warning/40 bg-warning/10'
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              {isUnlocked ? (
                <Unlock className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              ) : (
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              )}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {isUnlocked
                      ? 'Threshold Satisfied (Simulated Unlock Ready)'
                      : 'Vault Locked — Insufficient Shares'}
                  </span>
                  <Badge variant={isUnlocked ? 'success' : 'warning'}>
                    {isUnlocked ? 'UNLOCKED (SIMULATED)' : 'LOCKED'}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {isUnlocked
                    ? mode === 'beginner'
                      ? `${participatingCount} key holders are participating, which meets the ${k}-of-${n} requirement. In a real Shamir vault, these shares would be mathematically sufficient to reconstruct the master secret.`
                      : `Quorum achieved (${participatingCount} >= ${k}). With ${k} distinct points on a degree ${k - 1} polynomial, Lagrange interpolation uniquely determines f(0).`
                    : mode === 'beginner'
                      ? `Only ${participatingCount} of ${k} required holders are selected. ${remainingNeeded} more share${remainingNeeded === 1 ? '' : 's'} needed. Fewer than ${k} shares reveal zero information about the secret.`
                      : `Threshold unsatisfied (${participatingCount} < ${k}). Under-determined system: infinitely many degree <= ${k - 1} polynomials pass through ${participatingCount} points, yielding information-theoretic secrecy.`}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-4 font-mono text-xs">
              <div>
                <div className="text-muted-foreground">Participating</div>
                <div className="text-base font-semibold text-foreground">
                  {participatingCount} / {k}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Remaining</div>
                <div className="text-base font-semibold text-foreground">
                  {remainingNeeded}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <Progress
              value={Math.min(participatingCount, k)}
              max={k}
              variant={isUnlocked ? 'success' : 'warning'}
              label="Threshold participation progress"
            />
          </div>
        </div>

        {/* Holder Cards */}
        <div
          className={
            compactView
              ? 'grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7'
              : 'grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
          }
        >
          {visibleHolders.map((holder) => {
            const selected = activeSelectedIds.includes(holder.id);
            return (
              <button
                key={holder.id}
                type="button"
                onClick={() => toggleHolder(holder.id)}
                aria-pressed={selected}
                className={`flex flex-col justify-between rounded-md border p-3 text-left transition-colors ${
                  selected
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold">
                    {holder.label}
                  </span>
                  {selected ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0 text-muted-foreground/50" />
                  )}
                </div>
                {!compactView && (
                  <div className="mt-2 space-y-1">
                    <div className="truncate text-xs text-muted-foreground">
                      {holder.role}
                    </div>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      Share x = {holder.shareIndex} (demo)
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Pagination for large n */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
            <span>
              Showing holders {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, holders.length)} of {holders.length}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
              >
                Previous
              </Button>
              <span className="px-2 font-mono">
                Page {safePage} / {totalPages}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        <SecurityNote title="No Real Key Material Generated" tone="warning">
          This simulator does not generate, reconstruct, or store any master secret or
          cryptographic share. Actual finite-field share generation and Lagrange
          reconstruction will be introduced in later tasks.
        </SecurityNote>
      </CardContent>
    </Card>
  );
}
