import { useState } from 'react';
import { SectionNav } from '@/components/navigation/SectionNav';
import { CRYPTO_LAB_TABS } from '@/components/navigation/sectionTabs';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { VaultQuorumVisualizer } from '@/features/dashboard/VaultQuorumVisualizer';
import { ThresholdConfigurationPanel } from '@/features/threshold/ThresholdConfigurationPanel';
import { ThresholdSimulatorPanel } from '@/features/threshold/ThresholdSimulatorPanel';
import type { ThresholdConfig } from '@/types/threshold';
import {
  DEFAULT_THRESHOLD_CONFIG,
  MAX_HOLDERS_N,
  MIN_THRESHOLD_K,
} from '@/utils/combinations';

export function ThresholdSimulatorPage() {
  const [config, setConfig] = useState<ThresholdConfig>(DEFAULT_THRESHOLD_CONFIG);
  const [previewSelected, setPreviewSelected] = useState<number[]>([1, 2, 3]);

  const safeN = Math.min(
    MAX_HOLDERS_N,
    Math.max(MIN_THRESHOLD_K, config.n || MIN_THRESHOLD_K),
  );
  const safeK = Math.min(
    safeN,
    Math.max(MIN_THRESHOLD_K, config.k || MIN_THRESHOLD_K),
  );

  const togglePreviewHolder = (id: number) => {
    setPreviewSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-8">
      <SectionNav items={CRYPTO_LAB_TABS} ariaLabel="Cryptography Laboratory sections" />

      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Threshold Simulator
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Configure dynamic <span className="font-mono">(k, n)</span> bounds and test
          how quorum participation unlocks or locks a simulated vault.
        </p>
      </div>

      {/* Visual-First Focal Graph */}
      <GlassSurface variant="elevated" className="p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <VaultQuorumVisualizer
              k={safeK}
              n={safeN}
              selectedIds={previewSelected}
              onToggleHolder={togglePreviewHolder}
            />
          </div>
          <div className="lg:col-span-7">
            <ThresholdConfigurationPanel config={config} onChange={setConfig} />
          </div>
        </div>
      </GlassSurface>

      <ThresholdSimulatorPanel
        vaultName={config.vaultName.trim() || 'Vault7 Genesis Demo'}
        k={safeK}
        n={safeN}
      />
    </div>
  );
}
